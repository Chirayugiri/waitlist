"""End-to-end API tests covering Revvault waitlist fields, duplicates, rate limits, and validation."""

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
os.environ["ADMIN_USERNAME"] = "dashboard-test"
os.environ["ADMIN_PASSWORD"] = "test-password-only"

from app.config import get_settings  # noqa: E402
from app.core.rate_limit import get_waitlist_rate_limiter  # noqa: E402
from app.database.session import Base, get_engine  # noqa: E402
from app.main import app  # noqa: E402


def _valid_payload(**overrides: object) -> dict[str, object]:
    base: dict[str, object] = {
        "full_name": "  Aarav   Mehta ",
        "email": "Aarav.Mehta@Example.com",
        "instagram_handle": "Aarav.Fits",
        "whatsapp_number": "+91 98765 43210",
        "waist_size_inches": 32,
        "desired_items": ["Tees", "shirts", "Tees"],
        "drop_consent": "Yes",
    }
    base.update(overrides)
    return base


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


def test_admin_waitlist_requires_credentials(client: TestClient) -> None:
    response = client.get("/api/admin/waitlist")
    assert response.status_code == 401
    assert response.headers["www-authenticate"] == "Basic"

    invalid = client.get(
        "/api/admin/waitlist",
        auth=("dashboard-test", "wrong-password"),
    )
    assert invalid.status_code == 401


def test_admin_waitlist_returns_signup_data(client: TestClient) -> None:
    signup = client.post("/api/waitlist", json=_valid_payload())
    assert signup.status_code == 201

    response = client.get("/api/admin/waitlist", auth=("dashboard-test", "test-password-only"))
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 1
    assert len(body["entries"]) == 1
    assert body["entries"][0]["email"] == "aarav.mehta@example.com"
    assert body["entries"][0]["waist_size_inches"] == 32


def test_register_waitlist_entry_and_normalize_fields(client: TestClient) -> None:
    response = client.post("/api/waitlist", json=_valid_payload())
    assert response.status_code == 201
    body = response.json()
    assert body["full_name"] == "Aarav Mehta"
    assert body["email"] == "aarav.mehta@example.com"
    assert body["instagram_handle"] == "@aarav.fits"
    assert body["whatsapp_number"] == "+91 98765 43210"
    assert body["waist_size_inches"] == 32
    assert body["desired_items"] == ["Tees", "Shirts"]
    assert body["drop_consent"] is True
    assert body["status"] == "pending"
    assert body["position"] == 1
    assert "id" in body
    assert "created_at" in body

    count_response = client.get("/api/waitlist/count")
    assert count_response.status_code == 200
    assert count_response.json() == {"count": 1}


def test_consent_no_is_stored_as_false(client: TestClient) -> None:
    response = client.post(
        "/api/waitlist",
        json=_valid_payload(email="quiet@example.com", drop_consent=False),
    )
    assert response.status_code == 201
    assert response.json()["drop_consent"] is False


def test_duplicate_email_case_insensitive_returns_409(client: TestClient) -> None:
    first = client.post("/api/waitlist", json=_valid_payload(email="devon@studio.io"))
    assert first.status_code == 201

    duplicate = client.post("/api/waitlist", json=_valid_payload(email="DEVON@studio.io"))
    assert duplicate.status_code == 409
    body = duplicate.json()
    assert body["error"]["code"] == "DUPLICATE_EMAIL"


def test_validation_errors_return_422(client: TestClient) -> None:
    cases = [
        _valid_payload(email="not-an-email"),
        _valid_payload(instagram_handle="bad handle!!"),
        _valid_payload(whatsapp_number="123"),
        _valid_payload(waist_size_inches=24),
        _valid_payload(waist_size_inches=27),
        _valid_payload(waist_size_inches=35),
        _valid_payload(waist_size_inches=38),
        _valid_payload(waist_size_inches=32.5),
        _valid_payload(desired_items=[]),
        _valid_payload(desired_items=["Hoodies"]),
    ]
    for index, payload in enumerate(cases):
        res = client.post(
            "/api/waitlist",
            json=payload,
            headers={"X-Forwarded-For": f"198.51.100.{index + 1}"},
        )
        assert res.status_code == 422, payload
        assert res.json()["error"]["code"] == "VALIDATION_ERROR"


def test_waist_size_options_are_accepted(client: TestClient) -> None:
    for index, size in enumerate((26, 28, 30, 32, 34, 36)):
        response = client.post(
            "/api/waitlist",
            json=_valid_payload(email=f"waist{size}@example.com", waist_size_inches=size),
            headers={"X-Forwarded-For": f"203.0.113.{index + 10}"},
        )
        assert response.status_code == 201
        assert response.json()["waist_size_inches"] == size


def test_honeypot_blocks_bot_submission(client: TestClient) -> None:
    response = client.post(
        "/api/waitlist",
        json=_valid_payload(website="https://spam-link.example"),
    )
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "SPAM_DETECTED"
    assert client.get("/api/waitlist/count").json() == {"count": 0}


def test_rate_limit_enforced(client: TestClient) -> None:
    headers = {"X-Forwarded-For": "203.0.113.42"}
    for idx in range(5):
        res = client.post(
            "/api/waitlist",
            json=_valid_payload(email=f"user{idx}@example.com"),
            headers=headers,
        )
        assert res.status_code == 201

    limited = client.post(
        "/api/waitlist",
        json=_valid_payload(email="user6@example.com"),
        headers=headers,
    )
    assert limited.status_code == 429
    assert limited.json()["error"]["code"] == "RATE_LIMITED"
    assert "Retry-After" in limited.headers
