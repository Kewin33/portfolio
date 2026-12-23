import json

import pytest

from ai import limits, provider, search


@pytest.fixture(autouse=True)
def fresh(db):
    limits._visitors.clear()
    limits._day[:] = [0, 0]
    search._index = None
    for i, (title, start, end, tags) in enumerate([
        ("Master Informatics @ TUM", "2026-10-16", "2028-10-15", ["Education"]),
        ("Working Student for SwissLife", "2026-05-01", "", ["Work"]),
        ("WJEM 2022", "2022-04-20", "2022-04-24", ["Awards"]),
        ("Geheim", "2022-04-20", "2022-04-24", ["Awards"]),
    ]):
        db.run(("INSERT INTO events (id, title, start_date, end_date, tags, deleted_at) VALUES (?, ?, ?, ?, ?, ?)",
                [str(i), title, start, end, json.dumps(tags), "2023" if title == "Geheim" else None]))


def events(response):
    return [json.loads(line[6:]) for line in response.text.split("\n\n") if line]


@pytest.mark.parametrize("question, locale, expected", [
    ("Was studiert Alex?", "de", "/cv"), ("Wo arbeitet er?", "de", "/cv"), ("Welche Auszeichnungen hat er?", "de", "/cv"),
    ("Was ist LLM mit FHE?", "de", "/projects/llm-mit-fhe"), ("Wie funktioniert Verschlüsselung beim Sprachmodell?", "de", "/projects/llm-mit-fhe"),
    ("Ich will Schach analysieren", "de", "/chess/analysis"), ("Gibt es Puzzles?", "de", "/chess/puzzles"), ("Bingo als PDF", "de", "/chess/kjem/bingo-generator"),
    ("Orte in München finden", "de", "/projects/sidequest"), ("TicTacToe spielen", "de", "/projects/ultimate-tic-tac-toe"),
    ("What does Alex study?", "en", "/cv"), ("Where does he work?", "en", "/cv"), ("Which awards has he won?", "en", "/cv"),
    ("encrypted language model", "en", "/projects/llm-mit-fhe"), ("places in Munich", "en", "/projects/sidequest"),
    ("chess puzzles", "en", "/chess/puzzles"), ("bingo cards", "en", "/chess/kjem/bingo-generator"),
])
def test_search_finds_the_right_page(db, question, locale, expected):
    assert expected in [h["href"] for h in search.search(db, question, locale)][:3]


@pytest.mark.parametrize("question", ["Lieblingsessen Pizza?", "Telefonnummer der Eltern", "favourite football club"])
def test_search_admits_when_there_is_nothing(db, question):
    assert search.search(db, question, "de") == []


def test_private_things_stay_out(db):
    everything = json.dumps(search.documents(db), ensure_ascii=False)
    assert "Geheim" not in everything and "Slideshow-Maker" not in everything and "IMDL" not in everything
    assert "/umfrage" not in everything


def test_search_survives_odd_input(client):
    for q in ('"', "a* OR NEAR(", "ä ö ' -- ;", "()"):
        assert client.get("/api/search", params={"q": q}).status_code == 200


def test_chat_streams_answer_and_sources(client, monkeypatch):
    seen = {}
    monkeypatch.setattr(provider, "configured", lambda: True)
    monkeypatch.setattr(provider, "stream", lambda messages: seen.update(m=messages) or iter(["Er studiert ", "Informatik."]))
    got = events(client.post("/api/ai/chat", json={"question": "Was studiert Alex?", "locale": "de"}))
    assert [e["type"] for e in got] == ["sources", "text", "text", "done"]
    assert got[0]["items"][0] == {"href": "/cv", "title": "CV", "kind": "cv"}
    assert "Master Informatics" in seen["m"][0]["content"] and "German" in seen["m"][0]["content"]


def test_chat_still_helps_when_the_model_is_down(client, monkeypatch):
    def broken(messages):
        raise provider.ProviderError("down")
        yield

    monkeypatch.setattr(provider, "configured", lambda: True)
    monkeypatch.setattr(provider, "stream", broken)
    got = events(client.post("/api/ai/chat", json={"question": "Was ist Sidequest?"}))
    assert got[0]["items"][0]["href"] == "/projects/sidequest" and got[-1]["type"] == "unavailable"


def test_chat_says_at_once_when_the_site_has_no_answer(client, monkeypatch):
    monkeypatch.setattr(provider, "configured", lambda: True)
    monkeypatch.setattr(provider, "stream", lambda messages: pytest.fail("the model must not be asked"))
    got = events(client.post("/api/ai/chat", json={"question": "Lieblingsessen Pizza?"}))
    assert [e["type"] for e in got] == ["sources", "nothing"]


def test_limits(client):
    assert client.post("/api/ai/chat", json={"question": "x" * 501}).status_code == 422
    codes = [client.post("/api/ai/chat", json={"question": "Hallo"}).status_code for _ in range(limits.PER_VISITOR[0] + 1)]
    assert codes[-2:] == [200, 429]
