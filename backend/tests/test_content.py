import pytest

FEN = "8/8/8/8/8/8/8/K6k w - - 0 1"


def test_projects(client, admin):
    ids = [client.post("/api/projects", json={"title": t, "skills": ["/a.svg"]}, headers=admin).json()["project"]["id"] for t in ("A", "B")]
    changed = client.patch(f"/api/projects/{ids[0]}", json={"description": "neu"}, headers=admin).json()["project"]
    assert (changed["title"], changed["description"], changed["skills"]) == ("A", "neu", ["/a.svg"])
    client.put("/api/projects/reorder", json={"items": [{"id": ids[1], "index": 0}, {"id": ids[0], "index": 1}]}, headers=admin)
    assert [p["title"] for p in client.get("/api/projects/").json()["projects"]] == ["B", "A"]
    assert client.post("/api/projects", json={"title": " "}, headers=admin).status_code == 422
    assert client.delete(f"/api/projects/{ids[0]}", headers=admin).status_code == 200
    assert client.delete(f"/api/projects/{ids[0]}", headers=admin).status_code == 404


def test_drafts_and_unsafe_links(client, admin):
    client.post("/api/projects", json={"title": "Mein Projekt!", "status": "draft"}, headers=admin)
    again = client.post("/api/projects", json={"title": "Mein Projekt", "kind": "embed", "demo": "https://a.de"}, headers=admin).json()["project"]
    assert again["slug"] == "mein-projekt-2"
    assert [p["slug"] for p in client.get("/api/projects").json()["projects"]] == ["mein-projekt-2"]
    assert len(client.get("/api/projects", headers=admin).json()["projects"]) == 2
    assert client.post("/api/projects", json={"title": "X", "demo": "javascript:alert(1)"}, headers=admin).status_code == 422
    assert client.post("/api/projects", json={"title": "X", "slug": "../x"}, headers=admin).status_code == 422
    assert client.post("/api/projects", json={"title": "X", "slug": "mein-projekt"}, headers=admin).status_code == 409


def test_old_databases_get_the_new_columns():
    from db.database import LocalDatabase, prepare

    old = LocalDatabase(":memory:")
    old.script("CREATE TABLE projects (id TEXT PRIMARY KEY, title TEXT NOT NULL, section TEXT, position INTEGER); INSERT INTO projects VALUES ('1', 'Alt', 'main', 0);")
    prepare(old)
    prepare(old)
    row = old.query("SELECT title, slug, kind, status FROM projects")[0]
    assert row == {"title": "Alt", "slug": "", "kind": "link", "status": "live"}


def test_timeline(client, admin):
    url = "/api/storage/timeline"
    events = client.put(f"{url}/events", json={"events": [
        {"title": "Schule", "start": "2015-09-01", "end": "2023-06-01", "tags": ["CV", "Alt"]},
        {"title": "Job", "start": "2026-05-01", "tags": ["CV"]},
    ]}, headers=admin).json()["events"]
    # Saving one event leaves the other alone.
    client.put(f"{url}/events", json={"events": [{**events[0], "title": "Gymnasium"}]}, headers=admin)
    assert [e["title"] for e in client.get(f"{url}/events").json()["events"]] == ["Gymnasium", "Job"]
    assert [e["title"] for e in client.get(f"{url}/events?tags=Alt").json()["events"]] == ["Gymnasium"]

    client.post(f"{url}/tags", json={"tag": "Alt", "color": "#112233"}, headers=admin)
    client.post(f"{url}/tags/rename", json={"from_tag": "Alt", "to_tag": "Neu"}, headers=admin)
    assert client.get(f"{url}/tags").json()["tags"] == [{"tag": "CV", "count": 2, "color": None}, {"tag": "Neu", "count": 1, "color": "#112233"}]

    client.patch(f"{url}/events/{events[0]['id']}/soft-delete", headers=admin)
    assert len(client.get(f"{url}/events?include_deleted=true").json()["events"]) == 1  # visitors never see deleted ones
    assert len(client.get(f"{url}/events?include_deleted=true", headers=admin).json()["events"]) == 2
    client.patch(f"{url}/events/{events[0]['id']}/restore", headers=admin)
    assert len(client.get(f"{url}/events").json()["events"]) == 2


def test_puzzles_and_progress(client, admin):
    first = client.post("/api/chess/puzzles", json={"initialFen": FEN, "solutionUci": ["a1a2"]}, headers=admin).json()["item"]
    second = client.post("/api/chess/puzzles", json={"initialFen": FEN, "enabled": False}, headers=admin).json()["item"]
    assert (first["id"], second["id"]) == ("1", "2")
    assert first["solutionTree"] == [{"moveUci": "a1a2", "children": []}]
    assert len(client.get("/api/chess/puzzles").json()["items"]) == 1
    assert client.get("/api/chess/puzzles/2").status_code == 404
    assert client.post("/api/chess/puzzles", json={"initialFen": FEN, "solutionUci": ["zz"]}, headers=admin).status_code == 400
    for _ in range(2):
        done = client.post("/api/chess/puzzles/1/attempt", json={"solved": True}, headers=admin).json()
    assert done["progress"]["totalSolved"] == 1
    assert client.get("/api/chess/puzzles/progress/me", headers=admin).json()["solvedPuzzleIds"] == ["1"]
    assert client.post("/api/chess/puzzles/1/attempt", json={"solved": True}).json()["recorded"] is False


def test_survey_rename_keeps_one_copy(client, admin):
    client.post("/api/survey/schema", json={"filename": "alt", "data": {"q": 1}}, headers=admin)
    client.post("/api/survey/schema", json={"filename": "neu", "oldFilename": "alt", "data": {"q": 2}}, headers=admin)
    assert client.get("/api/survey/schemas", headers=admin).json() == {"files": ["neu.json"]}
    assert client.get("/api/survey/schema?filename=neu", headers=admin).json() == {"q": 2}


def test_a_failing_change_leaves_nothing_behind(db):
    with pytest.raises(Exception):
        db.run(("INSERT INTO tags (name) VALUES ('x')", []), ("INSERT INTO nowhere VALUES (1)", []))
    assert db.query("SELECT * FROM tags") == []


def test_migration_copies_everything_and_can_repeat(db):
    from scripts.migrate_from_drive import convert

    source = {
        "projects.json": [{"id": "p", "title": "P", "index": 3, "section": "other"}, {"title": "Q", "index": 1, "id": "q"}],
        "events": [{"id": "e", "title": "E", "start": "2020-01-01", "end": None, "tags": ["T"], "deletedAt": "2021"}],
        "users.json": [{"id": "u", "email": "A@B.de", "role": "friend", "password_hash": "h"}, {"email": "c@d.de", "role": "admin"}],
        "chess_puzzles.json": {"items": [{"id": "1", "title": {"en": "Mate", "de": "Matt"}, "initialFen": FEN}]},
        "chess_puzzle_progress.json": {"users": {"a@b.de": {"solvedPuzzleIds": ["1", "1", "lichess-x"], "lastSolvedDate": "2026-01-01"}}},
        "survey_schemas.json": {"s.json": {"q": []}},
    }
    for _ in range(2):
        for statements in convert(source, {"T": "#fff"}).values():
            db.run(*statements)
    assert [(p["id"], p["section"], p["position"]) for p in db.query("SELECT * FROM projects ORDER BY id")] == [("p", "other", 0), ("q", "main", 0)]
    assert db.query("SELECT end_date, deleted_at FROM events") == [{"end_date": "", "deleted_at": "2021"}]
    # An admin role in the old file is not trusted.
    assert [(u["email"], u["role"]) for u in db.query("SELECT * FROM users ORDER BY email")] == [("a@b.de", "friend"), ("c@d.de", "pending")]
    assert db.query("SELECT title FROM puzzles") == [{"title": "Mate"}]
    assert len(db.query("SELECT * FROM puzzle_solves")) == 2
    assert db.query("SELECT color FROM tags") == [{"color": "#fff"}]
