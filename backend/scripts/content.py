"""Copies projects and CV entries between the database and the file the website falls back to.

    python scripts/content.py pull            database -> frontend/src/content/site.json
    python scripts/content.py push            shows what would change in the database
    python scripts/content.py push --write    changes it; entries missing in the file stay untouched

Uses DATABASE_FILE or TURSO_* from backend/.env, like the server.
"""

import json
import sys
from pathlib import Path

from dotenv import load_dotenv

BACKEND = Path(__file__).resolve().parents[1]
FILE = BACKEND.parent / "frontend" / "src" / "content" / "site.json"
sys.path.insert(0, str(BACKEND))
load_dotenv(BACKEND / ".env")

from db.database import connect, prepare  # noqa: E402
from routers.projects import FIELDS, all_projects  # noqa: E402
from routers.storage import TimelineEventsPayload, all_events, save_timeline_events, tag_colors  # noqa: E402


def pull(db) -> None:
    content = {"projects": all_projects(db), "events": all_events(db), "tagColors": tag_colors(db)}
    FILE.write_text(json.dumps(content, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(content['projects'])} projects, {len(content['events'])} events")


def push(db, write: bool) -> None:
    content = json.loads(FILE.read_text(encoding="utf-8"))
    changes = []
    for project in content["projects"]:
        row = {**{f: project.get(f) for f in FIELDS}, "skills": json.dumps(project["skills"]), "position": project["index"], "id": project["id"]}
        sets = ", ".join(f"{f} = excluded.{f}" for f in FIELDS)
        changes.append((f"INSERT INTO projects ({', '.join(row)}) VALUES ({', '.join('?' * len(row))}) ON CONFLICT(id) DO UPDATE SET {sets}", list(row.values())))
    print(f"{len(content['projects'])} projects and {len(content['events'])} events", "written" if write else "would be written (add --write)")
    if not write:
        return
    db.run(*changes)
    save_timeline_events(TimelineEventsPayload(events=content["events"]), db)


if __name__ == "__main__":
    database = connect()
    print("Database:", type(database).__name__)
    if sys.argv[1:2] == ["pull"]:
        prepare(database)
        pull(database)
    elif sys.argv[1:2] == ["push"]:
        if "--write" in sys.argv:
            prepare(database)
        push(database, "--write" in sys.argv)
    else:
        sys.exit(__doc__)
