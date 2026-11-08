from functools import lru_cache
from pathlib import Path
from openai import OpenAI

from src.llm.config import get_settings
from src.llm.schemas import JobEmail, Status

PROMPT_PATH = Path(__file__).resolve().parents[2] / "prompts" / "job-email-v1.md"

settings = get_settings()

client = OpenAI(
        base_url=str(settings.llm_base_url),
        api_key=settings.llm_api_key,
    )

@lru_cache(maxsize=1)
def system_prompt() -> str:
    template = PROMPT_PATH.read_text(encoding="utf-8")
    return template.replace("{STATUS_VALUES}", ", ".join(s.value for s in Status))

def build_request(email: JobEmail) -> dict:
    return {
        "model": get_settings().llm_model,
        "temperature": 0,
        "messages": [
            {
                "role":"system",
                "content": system_prompt()
            },
            {
                "role": "user",
                "content": email.model_dump_json()
            },
        ]
    }
