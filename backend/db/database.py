"""One small interface for the database: a local SQLite file or Turso over HTTP."""

import os
import sqlite3
import threading
from pathlib import Path
from typing import Any, Iterable, Protocol

import requests

Statement = tuple[str, Iterable[Any]]
SCHEMA = Path(__file__).with_name("schema.sql")
LOCAL_FILE = Path(__file__).resolve().parents[1] / "data" / "portfolio.db"


# Columns that older databases lack. CREATE TABLE IF NOT EXISTS does not add them.
_TEXT = "TEXT NOT NULL DEFAULT ''"
ADDED_COLUMNS = {
    "projects": {
        **dict.fromkeys(("slug", "title_de", "summary", "summary_de", "description_de", "story", "story_de", "highlight", "highlight_de", "period"), _TEXT),
        "kind": "TEXT NOT NULL DEFAULT 'link' CHECK (kind IN ('link', 'embed', 'module'))",
        "status": "TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('live', 'draft'))",
    },
    "events": dict.fromkeys(("title_de", "place", "place_de", "description_de"), _TEXT),
}


class Database(Protocol):
    def query(self, sql: str, params: Iterable[Any] = ()) -> list[dict[str, Any]]: ...

    def run(self, *statements: Statement) -> int:
        """Runs all statements or none. Returns the rows changed by the last one."""
        ...

    def script(self, sql: str) -> None: ...


class LocalDatabase:
    def __init__(self, path: str | Path):
        if str(path) != ":memory:":
            Path(path).parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._conn = sqlite3.connect(str(path), check_same_thread=False)
        self._conn.row_factory = sqlite3.Row

    def query(self, sql, params=()):
        with self._lock:
            return [dict(row) for row in self._conn.execute(sql, tuple(params))]

    def run(self, *statements):
        changed = 0
        with self._lock, self._conn:
            for sql, params in statements:
                changed = self._conn.execute(sql, tuple(params)).rowcount
        return changed

    def script(self, sql):
        with self._lock:
            self._conn.executescript(sql)


class TursoDatabase:
    """Turso's HTTP API, so no native driver is needed."""

    def __init__(self, url: str, token: str):
        self._url = url.replace("libsql://", "https://", 1).rstrip("/") + "/v2/pipeline"
        self._session = requests.Session()
        self._session.headers["Authorization"] = f"Bearer {token}"

    @staticmethod
    def _encode(value: Any) -> dict[str, Any]:
        if value is None:
            return {"type": "null"}
        if isinstance(value, (bool, int)):
            return {"type": "integer", "value": str(int(value))}
        if isinstance(value, float):
            return {"type": "float", "value": value}
        return {"type": "text", "value": str(value)}

    @staticmethod
    def _decode(cell: dict[str, Any]) -> Any:
        if cell["type"] == "null":
            return None
        return int(cell["value"]) if cell["type"] == "integer" else cell["value"]

    def _statement(self, sql: str, params: Iterable[Any]) -> dict[str, Any]:
        return {"sql": sql, "args": [self._encode(p) for p in params]}

    def _send(self, request: dict[str, Any]) -> dict[str, Any]:
        response = self._session.post(self._url, json={"requests": [request, {"type": "close"}]}, timeout=15)
        if response.status_code != 200:
            raise RuntimeError(f"Database request failed (HTTP {response.status_code})")
        result = response.json()["results"][0]
        if result["type"] == "error":
            raise RuntimeError(f"Database error: {result['error'].get('message')}")
        return result["response"].get("result") or {}

    def query(self, sql, params=()):
        result = self._send({"type": "execute", "stmt": self._statement(sql, params)})
        names = [col["name"] for col in result["cols"]]
        return [dict(zip(names, map(self._decode, row))) for row in result["rows"]]

    def run(self, *statements):
        # Each step runs only if the one before it worked. Without a commit, roll back.
        steps: list[dict[str, Any]] = [{"stmt": {"sql": "BEGIN IMMEDIATE"}}]
        for sql, params in [*statements, ("COMMIT", ())]:
            steps.append({"stmt": self._statement(sql, params), "condition": {"type": "ok", "step": len(steps) - 1}})
        commit = len(steps) - 1
        steps.append({"stmt": {"sql": "ROLLBACK"}, "condition": {"type": "not", "cond": {"type": "ok", "step": commit}}})
        result = self._send({"type": "batch", "batch": {"steps": steps}})
        for error in result["step_errors"][: commit + 1]:
            if error:
                raise RuntimeError(f"Database error: {error.get('message')}")
        return (result["step_results"][commit - 1] or {}).get("affected_row_count", 0)

    def script(self, sql):
        self._send({"type": "sequence", "sql": sql})


_db: Database | None = None
_db_lock = threading.Lock()


def connect() -> Database:
    url = os.getenv("TURSO_DATABASE_URL", "").strip()
    if url:
        return TursoDatabase(url, os.getenv("TURSO_AUTH_TOKEN", "").strip())
    if os.getenv("RENDER"):
        # Render's disk is wiped at every restart. Better to refuse than to lose data.
        raise RuntimeError("TURSO_DATABASE_URL is missing")
    return LocalDatabase(os.getenv("DATABASE_FILE") or LOCAL_FILE)


def prepare(db: Database) -> None:
    """Creates missing tables and columns. Existing data stays as it is."""
    db.script(SCHEMA.read_text(encoding="utf-8"))
    for table, columns in ADDED_COLUMNS.items():
        present = {row["name"] for row in db.query(f"SELECT name FROM pragma_table_info('{table}')")}
        for name, definition in columns.items():
            if name not in present:
                db.script(f"ALTER TABLE {table} ADD COLUMN {name} {definition}")
    db.script("CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug) WHERE slug <> ''")


def get_db() -> Database:
    """FastAPI dependency. Prepares the database on first use."""
    global _db
    with _db_lock:
        if _db is None:
            db = connect()
            prepare(db)
            _db = db
        return _db
