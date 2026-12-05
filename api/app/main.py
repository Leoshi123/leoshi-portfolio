from __future__ import annotations

import json
from contextlib import asynccontextmanager
from pathlib import Path
from typing import AsyncIterator

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from .config import Settings
from .repository import ProjectRepository, SQLiteProjectRepository
from .schemas import Project, ProjectDraft
from .security import require_admin_token


def _load_seed(seed_path: Path) -> list[Project]:
    if not seed_path.is_file():
        return []

    try:
        raw = json.loads(seed_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise RuntimeError(f"Seed file {seed_path} is not valid JSON: {error}") from error

    if not isinstance(raw, list):
        raise RuntimeError(f"Seed file {seed_path} must contain a JSON array.")

    return [Project.model_validate(item) for item in raw]


def create_app(settings: Settings | None = None) -> FastAPI:
    resolved = settings or Settings.from_env()
    repository: ProjectRepository = SQLiteProjectRepository(resolved.database_path)
    seed = _load_seed(resolved.seed_path)

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        repository.initialize(seed)
        app.state.settings = resolved
        app.state.repository = repository
        yield

    app = FastAPI(
        title="LeoshiFox Portfolio API",
        version="1.0.0",
        lifespan=lifespan,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(resolved.cors_origins),
        allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "X-Admin-Token"],
    )

    @app.get("/api/health", tags=["system"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/projects", response_model=list[Project], tags=["projects"])
    def list_projects() -> list[Project]:
        return repository.list_projects()

    @app.post(
        "/api/projects",
        response_model=Project,
        status_code=status.HTTP_201_CREATED,
        tags=["projects"],
        dependencies=[Depends(require_admin_token)],
    )
    def create_project(draft: ProjectDraft) -> Project:
        return repository.create_project(draft)

    @app.delete(
        "/api/projects/{project_id}",
        status_code=status.HTTP_204_NO_CONTENT,
        tags=["projects"],
        dependencies=[Depends(require_admin_token)],
    )
    def delete_project(project_id: str) -> None:
        if not repository.delete_project(project_id):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found.",
            )

    return app


app = create_app()
