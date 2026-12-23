import pytest
from fastapi.testclient import TestClient

from db.database import SCHEMA, LocalDatabase, get_db
from main import app
from services import auth_service

PROJECT = "portfolio-test"
ADMIN = "alex@example.com"


@pytest.fixture
def db():
    database = LocalDatabase(":memory:")
    database.script(SCHEMA.read_text(encoding="utf-8"))
    return database


@pytest.fixture
def client(db, monkeypatch):
    monkeypatch.setenv("SECRET_KEY", "test-key-that-is-long-enough-for-hs256")
    monkeypatch.setenv("ADMIN_PASSWORD", "admin-pass")
    monkeypatch.setenv("GLOBAL_PASSWORD", "global-pass")
    monkeypatch.setenv("ADMIN_EMAILS", ADMIN)
    for key in ("FIREBASE_PROJECT_ID", "AI_BASE_URL", "AI_API_KEY", "AI_MODEL"):
        monkeypatch.delenv(key, raising=False)
    app.dependency_overrides[get_db] = lambda: db
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture
def google(client, monkeypatch):
    """Firebase on. Tokens are plain emails; Google's signature check is replaced."""
    monkeypatch.setenv("FIREBASE_PROJECT_ID", PROJECT)
    claims = {"iss": f"https://securetoken.google.com/{PROJECT}", "email_verified": True, "name": "Test"}

    def verify(token, request, audience=None, clock_skew_in_seconds=0):
        assert audience == PROJECT
        if token == "broken":
            raise ValueError("bad signature")
        if token == "unverified":
            return {**claims, "email": ADMIN, "email_verified": False}
        if token == "other-issuer":
            return {**claims, "email": ADMIN, "iss": "https://securetoken.google.com/other"}
        return {**claims, "email": token}

    monkeypatch.setattr(auth_service.id_token, "verify_firebase_token", verify)
    return lambda who: {"Authorization": f"Bearer {who}"}


@pytest.fixture
def admin(client):
    token = client.post("/api/auth/admin", json={"password": "admin-pass"}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
