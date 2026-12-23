import jwt
import pytest

from tests.conftest import ADMIN


def test_first_google_login_waits_for_approval(client, google, db):
    me = client.get("/api/auth/me", headers=google("Mia@Example.com")).json()
    assert me == {"email": "mia@example.com", "name": "Test", "role": "pending"}
    assert client.get("/api/survey/schemas", headers=google("mia@example.com")).status_code == 403


def test_admin_comes_from_the_environment_even_if_already_known(client, google, db):
    db.run(("INSERT INTO users (id, email) VALUES ('1', ?)", [ADMIN]))
    assert client.get("/api/auth/me", headers=google(ADMIN)).json()["role"] == "admin"
    assert db.query("SELECT role FROM users")[0]["role"] == "admin"


@pytest.mark.parametrize("token", ["broken", "unverified", "other-issuer"])
def test_bad_google_tokens_are_refused(client, google, token):
    assert client.get("/api/auth/me", headers=google(token)).status_code == 401


def test_password_logins_end_with_firebase(client, admin, google):
    assert client.post("/api/auth/admin", json={"password": "admin-pass"}).status_code == 410
    for path in ("global", "login", "register"):
        assert client.post(f"/api/users/{path}", json={"email": "a@b.de", "password": "x" * 9}).status_code == 410


def test_role_changes_apply_at_once(client, google):
    boss, mia = google(ADMIN), google("mia@example.com")
    client.get("/api/auth/me", headers=mia)
    for role, status in (("helper", 200), ("pending", 403), ("friend", 200)):
        assert client.patch("/api/users/mia@example.com", json={"role": role}, headers=boss).status_code == 200
        assert client.get("/api/survey/schemas", headers=mia).status_code == status
    assert client.post("/api/survey/schema", json={"filename": "a", "data": {}}, headers=mia).status_code == 403
    assert client.patch("/api/users/mia@example.com", json={"role": "boss"}, headers=boss).status_code == 422
    assert client.patch("/api/users/mia@example.com", json={"role": "admin"}, headers=mia).status_code == 403


def test_invited_people_have_their_role_at_the_first_login(client, google):
    boss = google(ADMIN)
    assert client.post("/api/users/invite", json={"email": "Ben@Example.com", "role": "helper"}, headers=boss).status_code == 200
    assert client.post("/api/users/invite", json={"email": "ben@example.com"}, headers=boss).status_code == 409
    assert client.get("/api/auth/me", headers=google("ben@example.com")).json()["role"] == "helper"


def test_admin_cannot_lock_themselves_out(client, google):
    boss = google(ADMIN)
    client.get("/api/auth/me", headers=boss)
    assert client.patch(f"/api/users/{ADMIN}", json={"role": "friend"}, headers=boss).status_code == 409
    assert client.delete(f"/api/users/{ADMIN}", headers=boss).status_code == 409


def test_old_logins_still_work_before_the_switch(client, admin, db):
    assert client.get("/api/auth/me", headers=admin).json()["role"] == "admin"
    assert client.post("/api/users/global", json={"password": "wrong"}).status_code == 401
    client.post("/api/users/register", json={"email": "mia@example.com", "password": "long-enough"})
    assert client.post("/api/users/login", json={"email": "mia@example.com", "password": "long-enough"}).status_code == 403
    client.patch("/api/users/mia@example.com", json={"role": "admin"}, headers=admin)
    token = client.post("/api/users/login", json={"email": "mia@example.com", "password": "long-enough"}).json()["access_token"]
    assert client.get("/api/users/list", headers={"Authorization": f"Bearer {token}"}).status_code == 403
    assert "password_hash" not in str(client.get("/api/users/list", headers=admin).json())


def test_token_signed_with_the_old_public_key_is_refused(client):
    forged = jwt.encode({"sub": "admin", "role": "admin"}, "your-secret-key-for-jwt", algorithm="HS256")
    assert client.get("/api/users/list", headers={"Authorization": f"Bearer {forged}"}).status_code == 401


def test_every_changing_route_needs_a_login(client):
    from main import app

    public = {"/api/auth/admin", "/api/users/register", "/api/users/login", "/api/users/global", "/api/ai/chat", "/api/ai/bingo", "/api/chess/puzzles/{puzzle_id}/attempt"}
    open_routes = []
    for route in app.routes:
        for method in getattr(route, "methods", set()) & {"POST", "PUT", "PATCH", "DELETE"}:
            if route.path not in public:
                url = route.path.replace("{", "").replace("}", "")
                if client.request(method, url, json={}).status_code != 401:
                    open_routes.append(f"{method} {route.path}")
    assert open_routes == []
