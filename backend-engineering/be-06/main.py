from fastapi import FastAPI, Request, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from src.llm.config import get_settings
from src.llm.schemas import Classification
from src.llm.schemas import JobEmail
from src.llm.client import client, build_request

from openai import OpenAIError
app = FastAPI()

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
    if get_settings().llm_stub:
        return Classification(status=None, company=None, job_title=None, max_stage=1)
    try:
       request_payload = build_request(email)
       res = client.chat.completions.create(**request_payload)

       raw_content = res.choices[0].message.content
       return Classification.model_validate_json(raw_content)
    except OpenAIError as exc:
        raise HTTPException(status_code=503, detail="LLM Service Unavailable")


