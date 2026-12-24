import json
from pathlib import Path

import pytest

from ai import limits, provider, search
from routers import ai


SITE = Path(__file__).resolve().parents[2] / "frontend" / "src" / "content" / "site.json"


@pytest.fixture(autouse=True)
def site(db, client, admin):
    """The real public content, plus one deleted entry and one draft."""
    limits._visitors.clear()
    limits._day[:] = [0, 0]
    ai._answers.clear()
    search._index = None
    content = json.loads(SITE.read_text(encoding="utf-8"))
    secret = {"id": "x", "title": "Geheim", "start": "2022-01-01", "deletedAt": "2023-01-01"}
    for project in [*content["projects"], {"title": "Entwurf", "status": "draft"}]:
        assert client.post("/api/projects", json=project, headers=admin).status_code == 200
    assert client.put("/api/storage/timeline/events", json={"events": [*content["events"], secret]}, headers=admin).status_code == 200


def events(response):
    return [json.loads(line[6:]) for line in response.text.split("\n\n") if line]


@pytest.mark.parametrize("question, locale, expected", [
    ("Was studiert Alex?", "de", "/cv"), ("Wo arbeitet er?", "de", "/cv"), ("Welche Auszeichnungen hat er?", "de", "/cv"),
    ("Was ist LLM mit FHE?", "de", "/projects/llm-mit-fhe"), ("Wie funktioniert Verschlüsselung beim Sprachmodell?", "de", "/projects/llm-mit-fhe"),
    ("Ich will Schach analysieren", "de", "/chess/analysis"), ("Gibt es Puzzles?", "de", "/chess/puzzles"), ("Bingo als PDF", "de", "/chess/kjem/bingo-generator"),
    ("Orte in München finden", "de", "/projects/sidequest"), ("TicTacToe spielen", "de", "/projects/ultimate-tic-tac-toe"),
    ("Was baut Alex gerade?", "de", "/projects"), ("Why should I hire Alex?", "en", "/cv"), ("Which projects has he built?", "en", "/projects"),
    ("What does Alex study?", "en", "/cv"), ("Where does he work?", "en", "/cv"), ("Which awards has he won?", "en", "/cv"),
    ("encrypted language model", "en", "/projects/llm-mit-fhe"), ("places in Munich", "en", "/projects/sidequest"),
    ("Wie sehe ich das Terminal?", "de", "#terminal"), ("Welche Tastenkürzel gibt es?", "de", "#hotkeys"), ("How do I open the terminal?", "en", "#terminal"),
    ("Wie drehe ich das Schachbrett?", "de", "/home"), ("chess puzzles", "en", "/chess/puzzles"), ("bingo cards", "en", "/chess/kjem/bingo-generator"),
])
def test_search_finds_the_right_page(db, question, locale, expected):
    assert expected in [h["href"] for h in search.search(db, question, locale)][:3]


@pytest.mark.parametrize("question", ["Lieblingsessen Pizza?", "Telefonnummer der Eltern", "favourite football club"])
def test_search_admits_when_there_is_nothing(db, question):
    assert search.search(db, question, "de") == []


def test_private_things_stay_out(db):
    everything = json.dumps(search.documents(db), ensure_ascii=False)
    assert "Geheim" not in everything and "Entwurf" not in everything and "Foto-Film" not in everything
    assert "/umfrage" not in everything


def test_old_database_does_not_make_kiwin_forget(db):
    """The live database may still hold the texts from before the relaunch. The website then shows the file, so Kiwin reads it, too."""
    db.run(("UPDATE projects SET slug = ''", []))
    search._index = None
    facts = search.fact_sheet(db, "de")
    assert "Perseus" in facts and "Raspberry Pi 5" in facts and "Entwurf" not in facts
    assert "pgvector" in facts  # labels without a logo


def test_search_survives_odd_input(client):
    for q in ('"', "a* OR NEAR(", "ä ö ' -- ;", "()"):
        assert client.get("/api/search", params={"q": q}).status_code == 200


def test_chat_streams_answer_and_sources(client, monkeypatch):
    seen = {}
    monkeypatch.setattr(provider, "configured", lambda: True)
    monkeypatch.setattr(provider, "stream", lambda messages: seen.update(m=messages) or iter(["Er studiert ", "Informatik."]))
    got = events(client.post("/api/ai/chat", json={"question": "Was studiert Alex?", "locale": "de"}))
    assert [e["type"] for e in got] == ["sources", "text", "text", "done"]
    assert got[0]["items"][0]["href"] == "/cv" and got[0]["items"][0]["title"] == "Lebenslauf"
    assert "M.Sc. Informatik" in seen["m"][0]["content"] and "German" in seen["m"][0]["content"]


def test_chat_still_helps_when_the_model_is_down(client, monkeypatch):
    def broken(messages):
        raise provider.ProviderError("down")
        yield

    monkeypatch.setattr(provider, "configured", lambda: True)
    monkeypatch.setattr(provider, "stream", broken)
    got = events(client.post("/api/ai/chat", json={"question": "Was ist Sidequest?"}))
    assert got[0]["items"][0]["href"] == "/projects/sidequest" and got[-1]["type"] == "unavailable"


def test_model_always_knows_the_whole_site(client, monkeypatch):
    seen = {}
    monkeypatch.setattr(provider, "configured", lambda: True)
    monkeypatch.setattr(provider, "stream", lambda messages: seen.update(m=messages) or iter(["Ja."]))
    client.post("/api/ai/chat", json={"question": "Kannst du ihn empfehlen?"})
    assert "Sidequest" in seen["m"][0]["content"] and "Werkstudent" in seen["m"][0]["content"]


def test_same_question_is_answered_from_memory(client, monkeypatch):
    monkeypatch.setattr(provider, "configured", lambda: True)
    monkeypatch.setattr(provider, "stream", lambda messages: iter(["Karte."]))
    client.post("/api/ai/chat", json={"question": "Was ist Sidequest?"})
    monkeypatch.setattr(provider, "stream", lambda messages: pytest.fail("the model must not be asked again"))
    got = events(client.post("/api/ai/chat", json={"question": " was ist  sidequest"}))
    assert [e.get("text") for e in got if e["type"] == "text"] == ["Karte."]


def test_answers_vanish_with_their_facts(client, admin, monkeypatch):
    monkeypatch.setattr(provider, "configured", lambda: True)
    monkeypatch.setattr(provider, "stream", lambda messages: iter(["Karte."]))
    client.post("/api/ai/chat", json={"question": "Was ist Sidequest?"})
    client.patch("/api/projects/sidequest", json={"status": "draft"}, headers=admin)
    search._index = None
    monkeypatch.setattr(provider, "stream", lambda messages: iter(["Weiß ich nicht."]))
    got = events(client.post("/api/ai/chat", json={"question": "Was ist Sidequest?"}))
    assert [e["text"] for e in got if e["type"] == "text"] == ["Weiß ich nicht."]


def test_bingo_ideas(client, monkeypatch):
    assert client.post("/api/ai/bingo", json={}).status_code == 503
    monkeypatch.setattr(provider, "configured", lambda: True)
    monkeypatch.setattr(provider, "stream", lambda messages: iter(["1. pfeifen kann\n- Schach mag\n", "schon in Rom war."]))
    got = client.post("/api/ai/bingo", json={"existing": ["Schach mag"], "count": 5}).json()
    assert got == {"items": ["pfeifen kann", "schon in Rom war"]}


def test_provider_tries_a_second_time(monkeypatch):
    calls = []

    def flaky(messages, max_tokens):
        calls.append(1)
        if len(calls) == 1:
            raise provider.ProviderError("HTTP 400")
        yield "Hallo"

    monkeypatch.setattr(provider, "RETRY_PAUSE", 0)
    monkeypatch.setattr(provider, "_stream", flaky)
    assert list(provider.stream([])) == ["Hallo"] and len(calls) == 2


def test_limits(client):
    assert client.post("/api/ai/chat", json={"question": "x" * 501}).status_code == 422
    codes = [client.post("/api/ai/chat", json={"question": "Hallo"}).status_code for _ in range(limits.PER_VISITOR[0] + 1)]
    assert codes[-2:] == [200, 429]
