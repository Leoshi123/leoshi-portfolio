from __future__ import annotations

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, field_validator
from pydantic.alias_generators import to_camel

MAX_TAGS = 6
MAX_TAG_LENGTH = 24


class ProjectLanguage(str, Enum):
    PYTHON = "Python"
    TYPESCRIPT = "TypeScript"
    JAVASCRIPT = "JavaScript"
    DART = "Dart"
    PHP = "PHP"
    HTML = "HTML"
    OTHER = "Other"


class ApiModel(BaseModel):
    """Base model that speaks camelCase on the wire and snake_case in Python."""

    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        extra="forbid",
        str_strip_whitespace=True,
    )


class ProjectDraft(ApiModel):
    title: str = Field(min_length=3, max_length=80)
    description: str = Field(min_length=20, max_length=600)
    repo_url: HttpUrl
    live_url: HttpUrl | None = None
    language: ProjectLanguage = ProjectLanguage.OTHER
    tags: list[str] = Field(default_factory=list, max_length=MAX_TAGS)
    featured: bool = False

    @field_validator("tags")
    @classmethod
    def _normalize_tags(cls, value: list[str]) -> list[str]:
        normalized: list[str] = []
        seen: set[str] = set()

        for tag in value:
            cleaned = tag.strip()
            if not cleaned:
                continue
            if len(cleaned) > MAX_TAG_LENGTH:
                raise ValueError(
                    f"Each tag must be {MAX_TAG_LENGTH} characters or fewer."
                )
            key = cleaned.lower()
            if key not in seen:
                seen.add(key)
                normalized.append(cleaned)

        return normalized


class Project(ProjectDraft):
    id: str = Field(min_length=1, max_length=64)
    created_at: datetime
