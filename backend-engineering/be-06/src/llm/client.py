from functools import lru_cache
from pathlib import Path

from openai import OpenAI
from pydantic import ValidationError

from src.llm.config import get_settings
from src.llm.schemas import Classification, JobEmail, Status

PROMPT_PATH = Path(__file__).resolve().parents[2] / "prompts" / "job-email-v1.md"
PROMPT_VERSION = PROMPT_PATH.stem

settings = get_settings()

client = OpenAI(
    base_url=str(settings.llm_base_url),
    api_key=settings.llm_api_key,
    timeout=30.0,
    max_retries=0,  # retries are handled in main.call_model, not the SDK
)

@lru_cache(maxsize=1)
def system_prompt() -> str:
    template = PROMPT_PATH.read_text(encoding="utf-8")
    return template.replace("{STATUS_VALUES}", ", ".join(s.value for s in Status))

def extract_json(text: str) -> str | None:
    """Strip Markdown code fences or extract the outermost {...} block."""
    text = text.strip()

    if text.startswith("```"):
        lines = text.splitlines()
        if lines[0].startswith("```"):
            lines = lines[1:]
            if lines and lines[-1].startswith("```"):
                lines = lines[:-1]
            text = "\n".join(lines).strip()
        else:
            return None

    start = text.find("{")
    end = text.rfind("}")

    if start != -1 and end != -1:
        return text[start:end + 1]
    return None


def build_request(email: JobEmail) -> dict:
    return {
        "model": get_settings().llm_model,
        "temperature": 0,
        "messages": [
            {
                "role": "system",
                "content": system_prompt()
            },
            {
                "role": "user",
                "content": email.model_dump_json()
            },
        ]
    }

def repair_prompt(email: JobEmail, raw: str | None, error) -> dict:
    return {
        "model":get_settings().llm_model,
        "temperature": 0,
        "messages": [
            {
                "role": "system",
                "content": system_prompt()
            },
            {
                "role": "user",
                "content": email.model_dump_json()
            },
            {
                "role": "assistant",
                "content": raw
            },
            {
                "role": "user",
                "content": error
            }
        ]

    }

def parse_or_error(raw: str | None ) -> tuple[Classification | None, str | None]:
    if raw is None:
        return None, "model returned no content"

    body = extract_json(raw)

    if body is None:
        return None, "no JSON object found in the reply"

    try:
        return Classification.model_validate_json(body), None
    except ValidationError as exc:
        return None, str(exc)
