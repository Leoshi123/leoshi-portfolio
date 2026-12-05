from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_SEED_PATH = PROJECT_ROOT / "shared" / "seed-projects.json"

DEFAULT_CORS_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173"
MIN_ADMIN_TOKEN_LENGTH = 12


def _parse_origins(raw: str) -> tuple[str, ...]:
    origins = tuple(origin.strip() for origin in raw.split(",") if origin.strip())
    if not origins:
        raise ValueError("CORS_ORIGINS must contain at least one origin.")
    return origins


@dataclass(frozen=True)
class Settings:
    database_path: str = "data/portfolio.db"
    admin_token: str | None = None
    cors_origins: tuple[str, ...] = ("http://localhost:5173", "http://127.0.0.1:5173")
    seed_path: Path = DEFAULT_SEED_PATH

    @classmethod
    def from_env(cls) -> "Settings":
        raw_token = os.environ.get("ADMIN_TOKEN", "").strip()
        if raw_token and len(raw_token) < MIN_ADMIN_TOKEN_LENGTH:
            raise ValueError(
                f"ADMIN_TOKEN must be at least {MIN_ADMIN_TOKEN_LENGTH} characters long."
            )

        return cls(
            database_path=os.environ.get("DATABASE_PATH", "data/portfolio.db"),
            admin_token=raw_token or None,
            cors_origins=_parse_origins(
                os.environ.get("CORS_ORIGINS", DEFAULT_CORS_ORIGINS)
            ),
            seed_path=Path(
                os.environ.get("SEED_PATH", str(DEFAULT_SEED_PATH))
            ).expanduser(),
        )
