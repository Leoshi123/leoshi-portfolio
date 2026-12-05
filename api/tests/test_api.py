from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app

TOKEN = "test-admin-token-1234"


def build_settings(tmp_path: Path, *, admin_token: str | None = TOKEN) -> Settings:
    return Settings(
        database_path=str(tmp_path / "portfolio.db"),
        admin_token=admin_token,
        cors_origins=("http://localhost:5173",),
    )


@pytest.fixture()
def client(tmp_path: Path) -> Iterator[TestClient]:
    app = create_app(build_settings(tmp_path))
    with TestClient(app) as test_client:
        yield test_client


def valid_payload() -> dict[str, object]:
    return {
        "title": "Test Project",
        "description": "A project created from the API test suite.",
        "repoUrl": "https://github.com/Leoshi123/test-project",
        "liveUrl": "https://example.com",
        "language": "TypeScript",
        "tags": ["test", "api"],
        "featured": False,
    }


def test_health(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_lists_seeded_projects(client: TestClient) -> None:
    response = client.get("/api/projects")
    assert response.status_code == 200

    projects = response.json()
    assert len(projects) >= 5
    sample = projects[0]
    assert {"id", "title", "description", "repoUrl", "language", "tags"} <= set(sample)


def test_rejects_publish_without_token(client: TestClient) -> None:
    response = client.post("/api/projects", json=valid_payload())
    assert response.status_code == 401


def test_rejects_publish_with_wrong_token(client: TestClient) -> None:
    response = client.post(
        "/api/projects",
        json=valid_payload(),
        headers={"X-Admin-Token": "not-the-token"},
    )
    assert response.status_code == 401


def test_publishes_project_with_token(client: TestClient) -> None:
    response = client.post(
        "/api/projects",
        json=valid_payload(),
        headers={"X-Admin-Token": TOKEN},
    )
    assert response.status_code == 201

    created = response.json()
    assert created["title"] == "Test Project"
    assert created["id"]
    assert created["createdAt"]

    listed = client.get("/api/projects").json()
    assert any(project["id"] == created["id"] for project in listed)


def test_rejects_invalid_repo_url(client: TestClient) -> None:
    payload = valid_payload()
    payload["repoUrl"] = "not-a-url"
    response = client.post(
        "/api/projects", json=payload, headers={"X-Admin-Token": TOKEN}
    )
    assert response.status_code == 422


def test_rejects_short_title(client: TestClient) -> None:
    payload = valid_payload()
    payload["title"] = "ab"
    response = client.post(
        "/api/projects", json=payload, headers={"X-Admin-Token": TOKEN}
    )
    assert response.status_code == 422


def test_rejects_unknown_fields(client: TestClient) -> None:
    payload = valid_payload()
    payload["id"] = "client-controlled-id"
    response = client.post(
        "/api/projects", json=payload, headers={"X-Admin-Token": TOKEN}
    )
    assert response.status_code == 422


def test_delete_flow(client: TestClient) -> None:
    created = client.post(
        "/api/projects",
        json=valid_payload(),
        headers={"X-Admin-Token": TOKEN},
    ).json()

    first = client.delete(
        f"/api/projects/{created['id']}", headers={"X-Admin-Token": TOKEN}
    )
    assert first.status_code == 204

    second = client.delete(
        f"/api/projects/{created['id']}", headers={"X-Admin-Token": TOKEN}
    )
    assert second.status_code == 404

    listed = client.get("/api/projects").json()
    assert all(project["id"] != created["id"] for project in listed)


def test_delete_requires_token(client: TestClient) -> None:
    response = client.delete("/api/projects/anything")
    assert response.status_code == 401


def test_publishing_disabled_when_token_missing(tmp_path: Path) -> None:
    app = create_app(build_settings(tmp_path, admin_token=None))
    with TestClient(app) as read_only_client:
        response = read_only_client.post("/api/projects", json=valid_payload())
    assert response.status_code == 503
