"""Checks the Turso client against the real service. Runs only with: TEST_TURSO=1 pytest tests/test_turso.py"""

import os

import pytest

pytestmark = pytest.mark.skipif(os.getenv("TEST_TURSO") != "1", reason="needs Turso")


def test_types_and_rollback():
    from db.database import connect
    from main import _load_env_file, backend_dir

    _load_env_file(backend_dir / ".env")
    db = connect()
    db.script("CREATE TABLE IF NOT EXISTS _check (id INTEGER PRIMARY KEY, t TEXT, n INTEGER)")
    try:
        assert db.run(("INSERT INTO _check (t, n) VALUES (?, ?)", ["Größe ♞", None]), ("UPDATE _check SET n = ?", [7])) == 1
        assert db.query("SELECT t, n FROM _check") == [{"t": "Größe ♞", "n": 7}]
        with pytest.raises(RuntimeError):
            db.run(("DELETE FROM _check", []), ("INSERT INTO nowhere VALUES (1)", []))
        assert len(db.query("SELECT * FROM _check")) == 1
    finally:
        db.script("DROP TABLE _check")
