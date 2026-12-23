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

CONTENT = Path(__file__).resolve().parents[1] / "data" / "site_content.json"
MAX_AGE = 300
STOP = set(
    "der die das ein eine und oder ist sind war hat haben was wer wie wo welche welcher welches gibt es er sie ich du mir mit von zu im in "
    "auf für über seine sein kann man the a an and or is are was has have what who how where which there he she i you me with from to in on "
    "for about his can does do did alex alexander chen macht".split()
)
# Words people use for things the site names differently.
SYNONYMS = {
    "studium": ["informatics", "tum", "education"], "studiert": ["informatics", "tum", "education"], "study": ["informatics", "tum", "education"],
    "studies": ["informatics", "tum", "education"], "uni": ["tum", "informatics"], "university": ["tum", "informatics"], "job": ["work", "working"],
    "arbeit": ["work", "working", "internship"], "arbeitet": ["work", "working"], "work": ["working", "internship"], "praktikum": ["internship"],
    "preise": ["awards"], "auszeichnungen": ["awards"], "gewonnen": ["awards", "prize", "champion"], "won": ["awards", "prize", "champion"],
    "projekte": ["projekt", "project"], "projects": ["project"], "ki": ["sprachmodell", "learning", "transformer"], "ai": ["model", "learning", "transformer"],
    "verschlüsselung": ["verschlüsselt", "fhe"], "encryption": ["encrypted", "fhe"], "roboter": ["micromouse", "robot"], "robot": ["micromouse"],
}

_lock = threading.Lock()
_index: sqlite3.Connection | None = None
_built = 0.0


def documents(db: Database) -> list[dict[str, Any]]:
    docs = json.loads(CONTENT.read_text(encoding="utf-8"))
    for p in all_projects(db):
        skills = ", ".join(Path(s).stem for s in p["skills"])
        docs.append({"kind": "project", "locale": "*", "href": "/#projects", "title": p["title"], "body": f"Projekt project. {p['description']} {skills}"})
    for e in all_events(db):
        end = e["end"] or "heute / today"
        body = f"{e['start']} – {end}. {e['description']} ({', '.join(e['tags'])})"
        docs.append({"kind": "cv", "locale": "*", "href": "/cv", "title": e["title"], "body": body})
    return docs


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
            "SELECT kind, href, title, body FROM docs WHERE docs MATCH ? AND locale IN (?, '*') ORDER BY bm25(docs, 0, 0, 0, 6.0, 1.0) LIMIT ?",
            [match, locale, limit],
        ).fetchall()
    return [dict(r) for r in rows]
