import json
import logging
import random
import time
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from openai import (
    APIConnectionError,
    APITimeoutError,
    AuthenticationError,
    InternalServerError,
    RateLimitError,
)

from src.llm.client import (
    PROMPT_VERSION,
    build_request,
    client,
    parse_or_error,
    repair_prompt,
)
from src.llm.config import get_settings
from src.llm.schemas import Classification, JobEmail

app = FastAPI()
QUARANTINE = Path(__file__).resolve().parent / "logs" / "quarantine.jsonl"
RETRY_DELAYS = (1, 2, 4)  # seconds between attempts; only timeouts, 429 and 5xx are retried

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("llm")


def retry_wait(exc, attempt: int) -> float:
    response = getattr(exc, "response", None)
    header = response.headers.get("retry-after") if response is not None else None
    try:
        return float(header)  # Retry-After in seconds; HTTP-date form falls back to backoff
    except (TypeError, ValueError):
        return RETRY_DELAYS[attempt] + random.uniform(0, 0.5)


def call_model(request: dict, is_repair: bool):
    for attempt in range(len(RETRY_DELAYS) + 1):
        started = time.monotonic()
        try:
            res = client.chat.completions.create(**request)
            break
        except (APITimeoutError, RateLimitError, InternalServerError) as exc:
            if attempt == len(RETRY_DELAYS):
                raise
            time.sleep(retry_wait(exc, attempt))

    usage = res.usage
    log.info(json.dumps({
        "prompt_version": PROMPT_VERSION,
        "model": request["model"],
        "input_tokens": usage.prompt_tokens if usage else None,
        "output_tokens": usage.completion_tokens if usage else None,
        "duration_ms": round((time.monotonic() - started) * 1000),
        "repaired": is_repair,
    }))
    return res


@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    errors = [
        {
            "field": ".".join(str(p) for p in e["loc"][1:]) or "body",
            "message": e["msg"],
        }
        for e in exc.errors()
    ]
    return JSONResponse(
        status_code=400,
        content={"detail": "invalid request body", "errors": errors},
    )


@app.post("/classify", response_model=Classification)
def classify_email(email: JobEmail) -> Classification | None:
    settings = get_settings()
    if settings.llm_stub:  # default settings
        return Classification(status=None, company=None, job_title=None, max_stage=1)
    if not settings.llm_enabled:
        raise HTTPException(status_code=503, detail="LLM disabled by kill switch")

    try:
        res = call_model(build_request(email), is_repair=False)
        reply = res.choices[0].message.content

        classification, error = parse_or_error(reply)

        if classification:
            return classification

        repaired = repair_prompt(email, reply, error)
        res2 = call_model(repaired, is_repair=True)

        reply = res2.choices[0].message.content
        classification, error = parse_or_error(reply)

        if classification:
            return classification
    except APITimeoutError:  # subclass of APIConnectionError, so it must come first
        raise HTTPException(status_code=504, detail="API Timeout error")
    except APIConnectionError:
        raise HTTPException(status_code=503, detail="LLM provider unavailable")
    except AuthenticationError:  # bad key: never retried, fails with a readable message
        raise HTTPException(status_code=500, detail="LLM provider rejected the API key")

    quarantine(email, error, reply)
    raise HTTPException(
        status_code=422,
        detail="could not classify the email after one repair attempt",
    )


def quarantine(email, error, raw):
    QUARANTINE.parent.mkdir(exist_ok=True)
    with QUARANTINE.open("a", encoding="utf-8") as f:
        f.write(json.dumps({
            "input": email.model_dump(),
            "error": error,
            "raw": raw,
            "prompt_version": PROMPT_VERSION
        }) + "\n")
