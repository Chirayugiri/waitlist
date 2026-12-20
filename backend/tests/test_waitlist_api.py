"""End-to-end API tests covering validation, duplicates, rate limits, and persistence."""

from __future__ import annotations

import os
import tempfile
from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

_TMP_DIR = tempfile.TemporaryDirectory()
_TEST_DB_PATH = Path(_TMP_DIR.name) / "test_waitlist.db"
os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_DB_PATH}"
os.environ["APP_ENV"] = "test"
os.environ["AUTO_CREATE_TABLES"] = "true"
os.environ["RATE_LIMIT_MAX_REQUESTS"] = "5"
os.environ["RATE_LIMIT_WINDOW_SECONDS"] = "60"
os.environ["CORS_ORIGINS"] = "http://localhost:5173"

from app.config import get_settings  # noqa: E402
from app.core.rate_limit import get_waitlist_rate_limiter  # noqa: E402
from app.database.session import Base, get_engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(autouse=True)
def reset_state() -> Generator[None, None, None]:
    """Reset database tables and rate limiter before every test."""
    get_settings.cache_clear()
    engine = get_engine()
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    get_waitlist_rate_limiter().reset()
    yield


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    with TestClient(app) as test_client:
        yield test_client


def test_health_endpoint(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["database"] == "connected"
    assert "timestamp" in body


def test_initial_count_is_zero(client: TestClient) -> None:
    response = client.get("/api/waitlist/count")
    assert response.status_code == 200
    assert response.json() == {"count": 0}


def test_register_waitlist_entry_and_increment_count(client: TestClient) -> None:
    payload = {
        "full_name": "  Maya   Lin ",
        "email": "Maya.Lin@Example.com",
        "phone_number": "+1 (415) 555-0192",
        "interest": "Engineering",
    }
    response = client.post("/api/waitlist", json=payload)
    assert response.status_code == 201
    body = response.json()
    assert body["full_name"] == "Maya Lin"
    assert body["email"] == "maya.lin@example.com"
    assert body["phone_number"] == "+1 (415) 555-0192"
    assert body["interest"] == "Engineering"
    assert body["status"] == "pending"
    assert body["position"] == 1
    assert "id" in body
    assert "created_at" in body

    count_response = client.get("/api/waitlist/count")
    assert count_response.status_code == 200
    assert count_response.json() == {"count": 1}


def test_duplicate_email_case_insensitive_returns_409(client: TestClient) -> None:
    first = client.post(
        "/api/waitlist",
        json={"full_name": "Devon Brooks", "email": "devon@studio.io"},
    )
    assert first.status_code == 201

    duplicate = client.post(
        "/api/waitlist",
        json={"full_name": "Devon B.", "email": "DEVON@studio.io"},
    )
    assert duplicate.status_code == 409
    body = duplicate.json()
    assert body["error"]["code"] == "DUPLICATE_EMAIL"
    assert "already on the waitlist" in body["error"]["message"].lower()


def test_invalid_email_and_phone_return_422(client: TestClient) -> None:
    bad_email = client.post(
        "/api/waitlist",
        json={"full_name": "Alex Rivera", "email": "not-an-email"},
    )
    assert bad_email.status_code == 422
    assert bad_email.json()["error"]["code"] == "VALIDATION_ERROR"

    bad_phone = client.post(
        "/api/waitlist",
        json={
            "full_name": "Alex Rivera",
            "email": "alex@studio.io",
            "phone_number": "abc",
        },
    )
    assert bad_phone.status_code == 422
    assert bad_phone.json()["error"]["code"] == "VALIDATION_ERROR"


def test_honeypot_blocks_bot_submission(client: TestClient) -> None:
    response = client.post(
        "/api/waitlist",
        json={
            "full_name": "Spam Bot",
            "email": "bot@spam.example",
            "website": "https://spam-link.example",
        },
    )
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "SPAM_DETECTED"
    assert client.get("/api/waitlist/count").json() == {"count": 0}


def test_rate_limit_enforced(client: TestClient) -> None:
    headers = {"X-Forwarded-For": "203.0.113.42"}
    for idx in range(5):
        res = client.post(
            "/api/waitlist",
            json={"full_name": f"User {idx}", "email": f"user{idx}@example.com"},
            headers=headers,
        )
        assert res.status_code == 201

    limited = client.post(
        "/api/waitlist",
        json={"full_name": "User 6", "email": "user6@example.com"},
        headers=headers,
    )
    assert limited.status_code == 429
    assert limited.json()["error"]["code"] == "RATE_LIMITED"
    assert "Retry-After" in limited.headers
