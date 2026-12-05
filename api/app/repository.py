from __future__ import annotations

import json
import sqlite3
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable, Protocol
from uuid import uuid4

from .schemas import Project, ProjectDraft

_SCHEMA = """
CREATE TABLE IF NOT EXISTS projects (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL,
    description TEXT NOT NULL,
    repo_url    TEXT NOT NULL,
    live_url    TEXT,
    language    TEXT NOT NULL,
    tags        TEXT NOT NULL,
    featured    INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL
);
"""

_INSERT = """
INSERT INTO projects
    (id, title, description, repo_url, live_url, language, tags, featured, created_at)
VALUES
    (?, ?, ?, ?, ?, ?, ?, ?, ?)
"""

_SELECT = """
SELECT id, title, description, repo_url, live_url, language, tags, featured, created_at
FROM projects
ORDER BY featured DESC, created_at DESC
"""


class ProjectRepository(Protocol):
    def list_projects(self) -> list[Project]: ...

    def create_project(self, draft: ProjectDraft) -> Project: ...

    def delete_project(self, project_id: str) -> bool: ...


class SQLiteProjectRepository:
    def __init__(self, database_path: str | Path) -> None:
        self._path = Path(database_path)
        self._path.parent.mkdir(parents=True, exist_ok=True)

    def _connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self._path)
        connection.row_factory = sqlite3.Row
        return connection

    def initialize(self, seed: Iterable[Project]) -> None:
        with closing(self._connect()) as connection, connection:
            connection.executescript(_SCHEMA)
            row = connection.execute(
                "SELECT COUNT(*) AS total FROM projects"
            ).fetchone()
            if row["total"] == 0:
                connection.executemany(
                    _INSERT,
                    [self._parameters(project) for project in seed],
                )

    def list_projects(self) -> list[Project]:
        with closing(self._connect()) as connection:
            rows = connection.execute(_SELECT).fetchall()
        return [self._to_project(row) for row in rows]

    def create_project(self, draft: ProjectDraft) -> Project:
        project = Project(
            id=uuid4().hex,
            created_at=datetime.now(timezone.utc),
            **draft.model_dump(mode="python"),
        )
        with closing(self._connect()) as connection, connection:
            connection.execute(_INSERT, self._parameters(project))
        return project

    def delete_project(self, project_id: str) -> bool:
        with closing(self._connect()) as connection, connection:
            cursor = connection.execute(
                "DELETE FROM projects WHERE id = ?", (project_id,)
            )
        return cursor.rowcount > 0

    @staticmethod
    def _parameters(project: Project) -> tuple[object, ...]:
        return (
            project.id,
            project.title,
            project.description,
            str(project.repo_url).rstrip("/"),
            str(project.live_url).rstrip("/") if project.live_url is not None else None,
            project.language.value,
            json.dumps(project.tags, ensure_ascii=False),
            int(project.featured),
            project.created_at.isoformat(),
        )

    @staticmethod
    def _to_project(row: sqlite3.Row) -> Project:
        return Project(
            id=row["id"],
            title=row["title"],
            description=row["description"],
            repoUrl=row["repo_url"],
            liveUrl=row["live_url"],
            language=row["language"],
            tags=json.loads(row["tags"]),
            featured=bool(row["featured"]),
            createdAt=row["created_at"],
        )
