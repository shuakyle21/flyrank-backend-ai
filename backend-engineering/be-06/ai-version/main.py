import json
import logging
import random
import time
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from openai import (
    APIConnectionError,
    APIStatusError,
    APITimeoutError,
    AuthenticationError,
)

from src.llm.client import build_request, client, parse_or_error, repair_request
from src.llm.config import get_settings
from src.llm.schemas import Classification, JobEmail

app = FastAPI(title="Job email classifier — AI rematch")
QUARANTINE = Path(__file__).resolve().parent / "logs" / "quarantine.jsonl"
RETRY_DELAYS = (1, 2, 4)  # seconds; timeouts, 429 and 5xx only
STUB = Classification(status="applied", company="Acme", job_title="Backend Engineer", max_stage=1)

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("llm.ai-version")


def retry_wait(exc: APIStatusError | APITimeoutError, attempt: int) -> float:
    headers = getattr(getattr(exc, "response", None), "headers", None) or {}
    value = headers.get("retry-after")
    if value:
        try:
            return max(0.0, float(value))
        except ValueError:
            try:
                retry_at = parsedate_to_datetime(value)
                if retry_at.tzinfo is None:
                    retry_at = retry_at.replace(tzinfo=UTC)
                return max(0.0, (retry_at - datetime.now(UTC)).total_seconds())
            except (TypeError, ValueError):
                pass
    return RETRY_DELAYS[attempt] + random.uniform(0, 0.5)


def _retryable(exc: Exception) -> bool:
    if isinstance(exc, APITimeoutError):
        return True
    return isinstance(exc, APIStatusError) and (exc.status_code == 429 or exc.status_code >= 500)


def call_model(request: dict, *, is_repair: bool, version: str):
    started = time.monotonic()
    for attempt in range(len(RETRY_DELAYS) + 1):
        try:
            response = client.chat.completions.create(**request)
            break
        except (APITimeoutError, APIStatusError) as exc:
            if not _retryable(exc) or attempt == len(RETRY_DELAYS):
                raise
            time.sleep(retry_wait(exc, attempt))
    usage = response.usage
    log.info(json.dumps({
        "prompt_version": version,
        "model": request["model"],
        "input_tokens": getattr(usage, "prompt_tokens", None),
        "output_tokens": getattr(usage, "completion_tokens", None),
        "duration_ms": round((time.monotonic() - started) * 1000),
        "repaired": is_repair,
        "attempts": attempt + 1,
    }))
    return response


@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    errors = [
        {"field": ".".join(str(part) for part in e["loc"][1:]) or "body", "message": e["msg"]}
        for e in exc.errors()
    ]
    return JSONResponse(
        status_code=400,
        content={"detail": "invalid request body", "errors": errors},
    )


@app.post("/classify", response_model=Classification)
def classify_email(email: JobEmail) -> Classification:
    settings = get_settings()
    if settings.llm_stub:
        return STUB
    if not settings.llm_enabled:
        raise HTTPException(503, "LLM disabled by kill switch")

    version = settings.prompt_version
    try:
        response = call_model(build_request(email, version), is_repair=False, version=version)
        raw = response.choices[0].message.content
        parsed, error = parse_or_error(raw)
        if parsed is not None:
            return parsed

        response = call_model(
            repair_request(email, raw, error, version), is_repair=True, version=version
        )
        raw = response.choices[0].message.content
        parsed, error = parse_or_error(raw)
        if parsed is not None:
            return parsed
    except APITimeoutError:
        raise HTTPException(504, "LLM provider timed out") from None
    except AuthenticationError:
        raise HTTPException(502, "LLM provider rejected the API key") from None
    except APIConnectionError:
        raise HTTPException(503, "LLM provider unavailable") from None
    except APIStatusError as exc:
        raise HTTPException(502, f"LLM provider returned HTTP {exc.status_code}") from None

    quarantine(email, error, raw, version)
    raise HTTPException(422, "could not classify the email after one repair attempt")


def quarantine(email: JobEmail, error: str | None, raw: str | None, version: str) -> None:
    QUARANTINE.parent.mkdir(parents=True, exist_ok=True)
    with QUARANTINE.open("a", encoding="utf-8") as stream:
        stream.write(json.dumps({
            "prompt_version": version,
            "input": email.model_dump(mode="json"),
            "error": error,
            "raw": raw,
        }, ensure_ascii=False) + "\n")
