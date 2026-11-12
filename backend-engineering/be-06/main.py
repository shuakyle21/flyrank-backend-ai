import json
from pathlib import Path

from fastapi import FastAPI, Request, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from openai import OpenAIError

from src.llm.client import build_request
from src.llm.client import client, repair_prompt
from src.llm.client import PROMPT_VERSION
from src.llm.config import get_settings
from src.llm.schemas import Classification
from src.llm.schemas import JobEmail
from src.llm.client import parse_or_error

app = FastAPI()
QUARANTINE = Path(__file__).resolve().parent / "logs" / "quarantine.jsonl"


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
    if get_settings().llm_stub:  # default settings
        return Classification(status=None, company=None, job_title=None, max_stage=1)

    try:
        res = client.chat.completions.create(**build_request(email))
        reply = res.choices[0].message.content

        classification, error = parse_or_error(reply)

        if classification:
            return classification

        repaired = repair_prompt(email, reply, error)
        res2 = client.chat.completions.create(**repaired)

        reply = res2.choices[0].message.content
        classification, error = parse_or_error(reply)

        if classification:
            return classification
    except OpenAIError:
        raise HTTPException(status_code=503, detail="LLM provider unavailable")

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
