import pytest
from fastapi.testclient import TestClient

from app.core.rate_limit import reset_rate_limits
from app.main import app
from app.services.auth_store import user_store

client = TestClient(app)


@pytest.fixture(autouse=True)
def clean_auth_state() -> None:
    user_store.clear()
    reset_rate_limits()


def test_register_and_duplicate_email_conflict() -> None:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Mugesh Kanna",
            "email": "Mugesh@Cogniva.AI",
            "password": "StrongPassword123",
        },
    )
    assert res.status_code == 201
    data = res.json()
    assert data["email"] == "mugesh@cogniva.ai"
    assert data["full_name"] == "Mugesh Kanna"
    assert "id" in data
    assert "password" not in data

    dup = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Another User",
            "email": "mugesh@cogniva.ai",
            "password": "StrongPassword123",
        },
    )
    assert dup.status_code == 409


def test_register_validation_rejects_weak_inputs() -> None:
    bad_email = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Mugesh",
            "email": "not-an-email",
            "password": "StrongPassword123",
        },
    )
    assert bad_email.status_code == 422

    weak_pw = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Mugesh",
            "email": "mugesh@example.com",
            "password": "short",
        },
    )
    assert weak_pw.status_code == 422


def test_login_and_me_protected_route() -> None:
    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Mugesh Kanna",
            "email": "mugesh@example.com",
            "password": "StrongPassword123",
        },
    )

    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": "mugesh@example.com",
            "password": "StrongPassword123",
        },
    )
    assert login_res.status_code == 200
    token_data = login_res.json()
    assert token_data["token_type"] == "bearer"
    assert token_data["expires_in"] > 0

    me_res = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token_data['access_token']}"},
    )
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "mugesh@example.com"


def test_login_wrong_password_and_invalid_token() -> None:
    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Mugesh Kanna",
            "email": "mugesh@example.com",
            "password": "StrongPassword123",
        },
    )

    wrong_pw = client.post(
        "/api/v1/auth/login",
        json={"email": "mugesh@example.com", "password": "WrongPassword!"},
    )
    assert wrong_pw.status_code == 401

    no_token = client.get("/api/v1/auth/me")
    assert no_token.status_code == 401

    bad_token = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert bad_token.status_code == 401


def test_auth_rate_limiting_returns_429() -> None:
    for _ in range(20):
        res = client.post(
            "/api/v1/auth/login",
            json={"email": "nobody@example.com", "password": "wrongpassword"},
        )
        assert res.status_code == 401

    throttled = client.post(
        "/api/v1/auth/login",
        json={"email": "nobody@example.com", "password": "wrongpassword"},
    )
    assert throttled.status_code == 429
    assert "Retry-After" in throttled.headers
