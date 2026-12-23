import json
from typing import Any, List, Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from db.database import Database, get_db
from services.auth_service import optional_user, require_admin
from services.drive_service import DriveService

router = APIRouter()
_drive_service: DriveService | None = None

NOW = "strftime('%Y-%m-%dT%H:%M:%SZ', 'now')"


def get_drive_service() -> DriveService:
    global _drive_service
    if _drive_service is None:
        _drive_service = DriveService()
    return _drive_service


def reset_drive_service() -> None:
    global _drive_service
    _drive_service = None


class TimelineEventPayload(BaseModel):
    id: Optional[str] = None
    title: str
    titleDe: str = ""
    place: str = ""
    placeDe: str = ""
    start: str
    end: str = ""
    description: Optional[str] = ""
    descriptionDe: str = ""
    tags: Optional[list[str]] = None
    deletedAt: Optional[str] = None


class TimelineEventsPayload(BaseModel):
    events: List[TimelineEventPayload]


class TagRenamePayload(BaseModel):
    from_tag: str
    to_tag: str


class TagCreatePayload(BaseModel):
    tag: str
    color: Optional[str] = None


def to_api(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": row["id"], "title": row["title"], "titleDe": row["title_de"], "place": row["place"], "placeDe": row["place_de"],
        "description": row["description"], "descriptionDe": row["description_de"], "start": row["start_date"],
        "end": row["end_date"], "tags": json.loads(row["tags"]), "deletedAt": row["deleted_at"],
    }


def all_events(db: Database, include_deleted: bool = False) -> list[dict[str, Any]]:
    where = "" if include_deleted else "WHERE deleted_at IS NULL"
    return [to_api(r) for r in db.query(f"SELECT * FROM events {where} ORDER BY start_date, title")]


def tag_colors(db: Database) -> dict[str, str | None]:
    return {r["name"]: r["color"] for r in db.query("SELECT name, color FROM tags ORDER BY name")}


@router.get("/timeline/events")
def get_timeline_events(
    include_deleted: bool = False,
    tags: Optional[str] = None,
    user=Depends(optional_user),
    db: Database = Depends(get_db),
):
    # Deleted entries are the admin's business only.
    events = all_events(db, include_deleted and bool(user) and user["role"] == "admin")
    wanted = {t.strip() for t in (tags or "").split(",") if t.strip()}
    if wanted:
        events = [e for e in events if wanted & set(e["tags"])]
    return {"events": events, "tagColors": tag_colors(db)}


@router.put("/timeline/events", dependencies=[Depends(require_admin)])
def save_timeline_events(payload: TimelineEventsPayload, db: Database = Depends(get_db)):
    """Adds or changes the given events. Events that are not in the list stay as they are."""
    statements = []
    for event in payload.events:
        tags = list(dict.fromkeys(t.strip() for t in event.tags or [] if t.strip()))
        statements.append((
            "INSERT INTO events (id, title, title_de, place, place_de, description, description_de, start_date, end_date, tags, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) "
            "ON CONFLICT(id) DO UPDATE SET title = excluded.title, title_de = excluded.title_de, place = excluded.place, place_de = excluded.place_de, "
            "description = excluded.description, description_de = excluded.description_de, "
            "start_date = excluded.start_date, end_date = excluded.end_date, tags = excluded.tags, deleted_at = excluded.deleted_at",
            [event.id or str(uuid4()), event.title, event.titleDe, event.place, event.placeDe, event.description or "", event.descriptionDe, event.start, event.end,
             json.dumps(tags, ensure_ascii=False), event.deletedAt],
        ))
        statements += [("INSERT INTO tags (name) VALUES (?) ON CONFLICT(name) DO NOTHING", [t]) for t in tags]
    if statements:
        db.run(*statements)
    return {"ok": True, "events": all_events(db, include_deleted=True)}


def _change(db: Database, sql: str, event_id: str) -> dict[str, Any]:
    if not db.run((sql, [event_id])):
        raise HTTPException(status_code=404, detail="Event not found")
    rows = db.query("SELECT deleted_at FROM events WHERE id = ?", [event_id])
    return {"ok": True, "deletedAt": rows[0]["deleted_at"] if rows else None}


@router.patch("/timeline/events/{event_id}/soft-delete", dependencies=[Depends(require_admin)])
def soft_delete_event(event_id: str, db: Database = Depends(get_db)):
    return _change(db, f"UPDATE events SET deleted_at = {NOW} WHERE id = ?", event_id)


@router.patch("/timeline/events/{event_id}/restore", dependencies=[Depends(require_admin)])
def restore_event(event_id: str, db: Database = Depends(get_db)):
    return _change(db, "UPDATE events SET deleted_at = NULL WHERE id = ?", event_id)


@router.delete("/timeline/events/{event_id}", dependencies=[Depends(require_admin)])
def delete_event(event_id: str, db: Database = Depends(get_db)):
    return _change(db, "DELETE FROM events WHERE id = ?", event_id)


@router.get("/drive/quota")
async def drive_quota(_admin=Depends(require_admin), service: DriveService = Depends(get_drive_service)):
    try:
        return service.get_storage_quota()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to get quota: {exc}")


@router.get("/drive/health")
async def drive_health(_admin=Depends(require_admin), service: DriveService = Depends(get_drive_service)):
    """Checks whether OAuth Drive auth is configured and Drive API calls work."""
    status = service.get_token_status()
    if not status.get("configured"):
        return {
            "ok": False,
            "configured": False,
            "message": "Google Drive OAuth token is missing.",
            "expected_env": [
                "GOOGLE_DRIVE_OAUTH_TOKEN_JSON",
            ],
        }

    try:
        service.ensure_service()
        about = service._execute(service.service.about().get(fields="user"))
        folder_ok = None
        folder_error = None
        if service.timeline_folder_id:
            try:
                service._execute(
                    service.service.files().get(
                        fileId=service.timeline_folder_id,
                        fields="id,name",
                        supportsAllDrives=True,
                    )
                )
                folder_ok = True
            except Exception as exc:
                folder_ok = False
                folder_error = str(exc)

        return {
            "ok": True,
            "configured": True,
            "auth_mode": status.get("auth_mode"),
            "source": status.get("source"),
            "storage_mode": service.storage_mode,
            "prefer_description_storage": service.prefer_description_storage,
            "has_refresh_token": status.get("has_refresh_token"),
            "expiry": status.get("expiry"),
            "timeline_folder_id": service.timeline_folder_id,
            "timeline_folder_accessible": folder_ok,
            "timeline_folder_error": folder_error,
            "drive_user": about.get("user"),
        }
    except Exception as exc:
        return {
            "ok": False,
            "configured": True,
            "auth_mode": status.get("auth_mode"),
            "source": status.get("source"),
            "storage_mode": service.storage_mode,
            "prefer_description_storage": service.prefer_description_storage,
            "has_refresh_token": status.get("has_refresh_token"),
            "expiry": status.get("expiry"),
            "error": str(exc),
        }


@router.get("/timeline/tags")
def list_timeline_tags(db: Database = Depends(get_db)):
    counts = {r["tag"]: r["n"] for r in db.query(
        "SELECT t.value AS tag, count(*) AS n FROM events, json_each(events.tags) AS t WHERE deleted_at IS NULL GROUP BY t.value"
    )}
    colors = tag_colors(db)
    tags = [{"tag": t, "count": n, "color": colors.get(t)} for t, n in counts.items()]
    return {"tags": sorted(tags, key=lambda x: (-x["count"], x["tag"]))}


def _retag(db: Database, old: str, new: str | None) -> list[tuple[str, list[Any]]]:
    statements: list[tuple[str, list[Any]]] = []
    for event in all_events(db, include_deleted=True):
        if old in event["tags"]:
            tags = [new if t == old else t for t in event["tags"]]
            tags = list(dict.fromkeys(t for t in tags if t))
            statements.append(("UPDATE events SET tags = ? WHERE id = ?", [json.dumps(tags, ensure_ascii=False), event["id"]]))
    return statements


@router.post("/timeline/tags/rename", dependencies=[Depends(require_admin)])
def rename_timeline_tag(payload: TagRenamePayload, db: Database = Depends(get_db)):
    new = payload.to_tag.strip()
    if not new:
        raise HTTPException(status_code=400, detail="Tag name required")
    if new == payload.from_tag:
        return {"ok": True, "changed": False}
    changes = _retag(db, payload.from_tag, new)
    db.run(
        *changes,
        ("INSERT INTO tags (name, color) VALUES (?, (SELECT color FROM tags WHERE name = ?)) ON CONFLICT(name) DO NOTHING", [new, payload.from_tag]),
        ("DELETE FROM tags WHERE name = ?", [payload.from_tag]),
    )
    return {"ok": True, "changed": bool(changes)}


@router.delete("/timeline/tags/{tag}", dependencies=[Depends(require_admin)])
def delete_timeline_tag(tag: str, db: Database = Depends(get_db)):
    changes = _retag(db, tag, None)
    db.run(*changes, ("DELETE FROM tags WHERE name = ?", [tag]))
    return {"ok": True, "deleted": bool(changes)}


@router.post("/timeline/tags", dependencies=[Depends(require_admin)])
def create_or_update_tag(payload: TagCreatePayload, db: Database = Depends(get_db)):
    name = payload.tag.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Tag name required")
    db.run((
        "INSERT INTO tags (name, color) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET color = coalesce(excluded.color, color)",
        [name, (payload.color or "").strip() or None],
    ))
    return {"ok": True, "tag": name, "color": tag_colors(db)[name]}
