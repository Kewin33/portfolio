"""Full-text search over everything public on the site.

The site is small, so the index lives in memory and is rebuilt every few minutes.
"""

import json
import re
import sqlite3
import threading
import time
from pathlib import Path
from typing import Any

from db.database import Database
from routers.projects import all_projects
from routers.storage import all_events

DATA = Path(__file__).resolve().parents[1] / "data"
CONTENT = DATA / "site_content.json"
FALLBACK = DATA / "site_fallback.json"
MAX_AGE = 300
STOP = set(
    "der die das ein eine und oder ist sind war hat haben was wer wie wo welche welcher welches gibt es er sie ich du mir mit von zu im in "
    "auf für über seine sein kann man the a an and or is are was has have what who how where which there he she i you me with from to in on "
    "for about his can does do did alex alexander chen macht "
    "brauche geht hier einen einer eines ihn ihm alle bin bist welchen kannst wird your word rules not good need this that at me tell by".split()
)
# Words people use for things the site names differently.
SYNONYMS = {
    "studiert": ["studium"], "uni": ["studium"], "study": ["university", "education"], "studies": ["education"], "university": ["education"],
    "arbeitet": ["arbeit", "job", "werkstudent"], "arbeit": ["werkstudent", "praktikum"], "job": ["arbeit", "work"], "work": ["working", "internship"], "jobs": ["work", "arbeit"],
    "preise": ["preis", "auszeichnung"], "auszeichnungen": ["preis"], "gewonnen": ["preis", "meister"], "won": ["awards", "prize", "champion"],
    "stipendien": ["stipendium", "deutschlandstipendium"], "noten": ["note", "abschlussnote"], "grades": ["grade", "graded"],
    "projekt": ["projekte"], "project": ["projects"], "baut": ["projekte"], "gebaut": ["projekte"], "building": ["projects"], "built": ["projects"], "build": ["projects"],
    "einstellen": ["lebenslauf", "arbeit"], "hire": ["cv", "work"], "ki": ["sprachmodell", "sprachmodelle", "pytorch"], "ai": ["model", "learning", "transformer"],
    "verschlüsselung": ["verschlüsselt", "verschlüsselten"], "encryption": ["encrypted"], "hackathons": ["hackathon", "hack"], "kontakt": ["mail"],
    "konsole": ["terminal"], "shortcut": ["hotkeys"], "taste": ["tastenkürzel"], "tasten": ["tastenkürzel"], "menü": ["navigation"], "menu": ["navigation"],
}

TAGS = {"Education": "Ausbildung, Studium", "Work": "Arbeit, Job", "Awards": "Auszeichnung, Preis", "Project": "Projekt", "Soft Skills": "Engagement"}

_lock = threading.Lock()
_index: sqlite3.Connection | None = None
_built = 0.0


def _projects_and_events(db: Database) -> tuple[list[dict], list[dict]]:
    """From the database. While it still lacks the new texts, the file steps in, exactly like on the website (lib/content.ts)."""
    projects, events = all_projects(db), all_events(db)
    fallback = json.loads(FALLBACK.read_text(encoding="utf-8"))
    if not projects or not all(p["slug"] for p in projects):
        projects = [p for p in fallback["projects"] if p["status"] == "live"]
    if not any(e["titleDe"] for e in events):
        events = fallback["events"]
    return projects, events


def documents(db: Database) -> list[dict[str, Any]]:
    docs = json.loads(CONTENT.read_text(encoding="utf-8"))
    projects, events = _projects_and_events(db)
    for locale, now in (("de", "heute"), ("en", "today")):
        german = locale == "de"
        for p in projects:
            # Missing German texts fall back to English, like on the website.
            title, summary, description, story, highlight = (
                (german and p[f"{name}_de"]) or p[name] for name in ("title", "summary", "description", "story", "highlight")
            )
            skills = ", ".join(Path(s).stem if s.startswith("/") else s for s in p["skills"])
            here, online = ("Hier direkt ausprobierbar.", "Online ausprobierbar.") if german else ("You can try it right here.", "You can try it online.")
            usable = here if p["kind"] != "link" else online if p["demo"] else ""
            body = " ".join(filter(None, [summary, usable, description, highlight and f"{highlight}.", story.replace("## ", ""), f"({p['period']}; {skills})"]))
            docs.append({"kind": "project", "locale": locale, "href": f"/projects/{p['slug']}", "title": title, "body": body})
        for e in events:
            title, place, description = ((german and e[f"{name}De"]) or e[name] for name in ("title", "place", "description"))
            tags = ", ".join(TAGS.get(t, t) if german else t for t in e["tags"] if t != "CV")
            docs.append({"kind": "cv", "locale": locale, "href": "/cv", "title": title, "body": " ".join(filter(None, [f"{e['start'][:7]} – {e['end'][:7] or now}.", place and f"{place}.", description, f"({tags})"]))})
    return docs


def fact_sheet(db: Database, locale: str) -> str:
    """Everything public in one text. The site is small enough for the model to read all of it."""
    with _lock:
        rows = _fresh_index(db).execute("SELECT kind, title, body FROM docs WHERE locale = ?", [locale]).fetchall()
    return "\n".join(f"[{r['kind']}] {r['title']}: {r['body']}" for r in rows)


def _fresh_index(db: Database) -> sqlite3.Connection:
    global _index, _built
    if _index is None or time.monotonic() - _built > MAX_AGE:
        index = sqlite3.connect(":memory:", check_same_thread=False)
        index.row_factory = sqlite3.Row
        index.execute("CREATE VIRTUAL TABLE docs USING fts5(kind UNINDEXED, locale UNINDEXED, href UNINDEXED, title, body, tokenize = 'unicode61 remove_diacritics 2')")
        index.executemany("INSERT INTO docs VALUES (:kind, :locale, :href, :title, :body)", documents(db))
        _index, _built = index, time.monotonic()
    return _index


def search(db: Database, text: str, locale: str, limit: int = 6) -> list[dict[str, Any]]:
    words = [w for w in re.findall(r"\w+", text.lower()) if w not in STOP and len(w) > 1][:12]
    # "analysieren" should also find "Analysebrett": long words match by their beginning.
    stems = [w[:6] for w in words if len(w) >= 9]
    terms = list(dict.fromkeys(words + stems + [s for w in words for s in SYNONYMS.get(w, [])]))
    if not terms:
        return []
    match = " OR ".join(f'"{t}"*' if len(t) > 2 else f'"{t}"' for t in terms)
    with _lock:
        rows = _fresh_index(db).execute(
            "SELECT kind, href, title, body, bm25(docs, 0, 0, 0, 6.0, 1.0) * iif(kind = 'cv', 0.5, 1) AS score FROM docs WHERE docs MATCH ? AND locale = ? ORDER BY score LIMIT ?",
            [match, locale, limit],
        ).fetchall()
    # Scores are negative, the best comes first. Far weaker hits only share a common word.
    return [dict(r) for r in rows if r["score"] <= rows[0]["score"] * 0.35]
