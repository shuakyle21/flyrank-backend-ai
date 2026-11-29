from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field, field_validator

# Bidi overrides and control characters let untrusted text disguise instructions.
_STRIP = {0x202A, 0x202B, 0x202D, 0x202E, 0x2066, 0x2067, 0x2068, 0x2069}


def _clean(value: str) -> str:
    return "".join(
        ch for ch in value
        if ch in "\n\t" or (ord(ch) >= 32 and ord(ch) != 127 and ord(ch) not in _STRIP)
    )


class Status(StrEnum):
    APPLIED = "applied"
    VIEWED_BY_EMPLOYER = "viewed by employer"
    IN_REVIEW = "in review"
    ASSESSMENT = "assessment"
    INTERVIEW_SCHEDULED = "interview scheduled"
    OFFER = "offer"
    REJECTED = "rejected"
    TALENT_POOL = "talent pool"


class RuleHints(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    company: str = Field(default="", max_length=120)
    job_title: str = Field(default="", max_length=120)


class JobEmail(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    subject: str = Field(min_length=1, max_length=200)
    raw_text: str = Field(min_length=1, max_length=4000)
    from_address: str = Field(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    known_from_rules: RuleHints = Field(default_factory=RuleHints)

    @field_validator("subject", "raw_text")
    @classmethod
    def drop_control_chars(cls, value: str) -> str:
        cleaned = _clean(value).strip()
        if not cleaned:
            raise ValueError("must contain visible text")
        return cleaned


class Classification(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Status | None
    company: str | None = Field(default=None, max_length=200)
    job_title: str | None = Field(default=None, max_length=200)
    max_stage: int = Field(ge=1, le=5)

    @field_validator("company", "job_title")
    @classmethod
    def blank_is_none(cls, value: str | None) -> str | None:
        return value if value and value.strip() else None
