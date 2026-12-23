"""Copies the JSON files from Google Drive into the database.

Can run again until the site uses the database. Later it would overwrite newer edits.

    python scripts/migrate_from_drive.py            show what would happen
    python scripts/migrate_from_drive.py --write    back up the JSON files, copy, compare
"""

import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))

FILES = ("projects.json", "users.json", "chess_puzzles.json", "chess_puzzle_progress.json", "survey_schemas.json")
Statement = tuple[str, list]


def dumps(value) -> str:
    return json.dumps(value, ensure_ascii=False)


def text(value) -> str:
    """Early puzzles stored {"de": ..., "en": ...}."""
    if isinstance(value, dict):
        value = value.get("en") or value.get("de")
    return str(value or "")


def insert(table: str, key: str, row: dict) -> Statement:
    names = list(row)
    updates = ", ".join(f"{n} = excluded.{n}" for n in names if n not in key.split(", ") and n != "id")
    action = f"DO UPDATE SET {updates}" if updates else "DO NOTHING"
    return f"INSERT INTO {table} ({', '.join(names)}) VALUES ({', '.join('?' * len(names))}) ON CONFLICT({key}) {action}", list(row.values())


def convert(source: dict, colors: dict) -> dict[str, list[Statement]]:
    now = datetime.now(timezone.utc).isoformat()
    out: dict[str, list[Statement]] = {}
    counters = {"main": 0, "other": 0}
    out["projects"] = []
    order = sorted(source["projects.json"] or [], key=lambda p: p["index"] if isinstance(p.get("index"), int) else 10**9)
    for p in order:
        section = p.get("section") if p.get("section") in counters else "main"
        out["projects"].append(insert("projects", "id", {
            "id": p.get("id") or str(uuid4()), "title": p.get("title") or "Ohne Titel", "description": p.get("description") or "",
            "image": p.get("image"), "github": p.get("github"), "demo": p.get("demo"), "skills": dumps(p.get("skills") or []),
            "section": section, "position": counters[section],
        }))
        counters[section] += 1

    events = source["events"] or []
    out["events"] = [insert("events", "id", {
        "id": e.get("id") or str(uuid4()), "title": e["title"], "description": e.get("description") or "", "start_date": e["start"],
        "end_date": e.get("end") or "", "tags": dumps(e.get("tags") or []), "deleted_at": e.get("deletedAt"),
    }) for e in events]
    names = sorted({t for e in events for t in e.get("tags") or []} | set(colors))
    out["tags"] = [insert("tags", "name", {"name": n, "color": colors.get(n)}) for n in names]

    out["users"] = [insert("users", "email", {
        "id": u.get("id") or str(uuid4()), "email": u["email"].strip().lower(), "name": u.get("name") or "",
        "role": "friend" if u.get("role") == "friend" else "pending", "password_hash": u.get("password_hash"),
    }) for u in source["users.json"] or [] if u.get("email")]

    puzzles = (source["chess_puzzles.json"] or {}).get("items") or []
    out["puzzles"] = [insert("puzzles", "id", {
        "id": str(p["id"]), "title": text(p.get("title")), "description": text(p.get("description")), "initial_fen": p["initialFen"],
        "solution_uci": dumps(p.get("solutionUci") or []), "solution_tree": dumps(p.get("solutionTree") or []),
        "position": int(p.get("roadmapOrder") or 0), "enabled": int(bool(p.get("enabled", True))),
        "created_at": p.get("createdAt") or now, "updated_at": p.get("updatedAt") or now,
    }) for p in puzzles]

    progress = (source["chess_puzzle_progress.json"] or {}).get("users") or {}
    out["puzzle_solves"] = [
        insert("puzzle_solves", "user_email, puzzle_id", {"user_email": email.lower(), "puzzle_id": str(pid), "solved_at": u.get("lastSolvedDate") or now[:10]})
        for email, u in progress.items() for pid in dict.fromkeys(u.get("solvedPuzzleIds") or [])
    ]
    out["survey_schemas"] = [insert("survey_schemas", "filename", {"filename": k, "data": dumps(v)}) for k, v in (source["survey_schemas.json"] or {}).items()]
    return out


def main() -> int:
    from main import _load_env_file

    _load_env_file(BACKEND / ".env")
    from db.database import TursoDatabase, get_db
    from services.drive_service import DriveService

    drive = DriveService()
    source = {name: drive.read_json_file(name) for name in FILES}
    source["events"] = drive.read_timeline_events()
    colors = json.loads((BACKEND / "data" / "timeline_tags.json").read_text(encoding="utf-8"))
    plan = convert(source, colors)
    print("Gefunden:", {k: len(v) for k, v in plan.items()})
    if "--write" not in sys.argv:
        print("Nur Vorschau. Mit --write wird übertragen.")
        return 0

    backup = BACKEND.parent / "planning" / "backups" / f"drive_{datetime.now():%Y%m%d_%H%M%S}"
    backup.mkdir(parents=True)
    for name, data in source.items():
        (backup / f"{name.removesuffix('.json')}.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Sicherung:", backup)

    db = get_db()
    print("Ziel:", "Turso" if isinstance(db, TursoDatabase) else "lokale Datei")
    failed = 0
    for table, statements in plan.items():
        if statements:
            db.run(*statements)
        # Compare every value that was sent with what the database now holds.
        wrong = 0
        for sql, values in statements:
            names = sql.split("(", 1)[1].split(")", 1)[0].split(", ")
            keys = sql.split("ON CONFLICT(")[1].split(")")[0].split(", ")
            row = dict(zip(names, values))
            found = db.query(f"SELECT * FROM {table} WHERE {' AND '.join(f'{k} = ?' for k in keys)}", [row[k] for k in keys])
            wrong += not found or any(found[0][n] != v for n, v in row.items() if n != "id")
        failed += wrong
        print(f"  {table}: {len(statements)} übertragen, {wrong} Abweichungen")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
