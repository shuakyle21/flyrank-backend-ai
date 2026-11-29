import os
from pathlib import Path

from dotenv import load_dotenv
from pydantic import AnyHttpUrl, BaseModel, Field, ValidationError, field_validator

load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def _truthy(value: object) -> bool:
    return isinstance(value, str) and value.strip().lower() in {"1", "true", "yes", "on"}


class Settings(BaseModel):
    # Defaults are a self-hosted OpenAI-compatible server (Ollama).
    llm_base_url: AnyHttpUrl = AnyHttpUrl("http://localhost:11434/v1/")
    llm_api_key: str = "ollama"
    llm_model: str = "gemma3:1b"
    llm_stub: bool = False
    llm_enabled: bool = True
    prompt_version: str = "job-email-ai-v2"
    timeout_seconds: float = Field(default=30.0, gt=0, le=60)

    @field_validator("llm_stub", "llm_enabled", mode="before")
    @classmethod
    def parse_bool(cls, value: object) -> object:
        return _truthy(value) if isinstance(value, str) else value


def get_settings() -> Settings:
    try:
        return Settings(
            llm_base_url=os.environ.get("LLM_BASE_URL", "http://localhost:11434/v1/"),
            llm_api_key=os.environ.get("LLM_API_KEY", "ollama"),
            llm_model=os.environ.get("LLM_MODEL", "gemma3:1b"),
            llm_stub=os.environ.get("LLM_STUB", "0"),
            llm_enabled=os.environ.get("LLM_ENABLED", "1"),
            prompt_version=os.environ.get("LLM_PROMPT_VERSION", "job-email-ai-v2"),
            timeout_seconds=os.environ.get("LLM_TIMEOUT_SECONDS", "30"),
        )
    except ValidationError as exc:
        raise RuntimeError("Invalid AI-version config — see ai-version/.env.example") from exc
