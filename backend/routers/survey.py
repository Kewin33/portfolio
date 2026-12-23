import json
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from db.database import Database, get_db
from services.auth_service import require_admin, require_helper

router = APIRouter()


class SaveSchemaPayload(BaseModel):
    filename: str
    data: Any
    oldFilename: Optional[str] = None


def _normalize_filename(filename: str) -> str:
    name = (filename or "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="Missing filename")
    if "/" in name or "\\" in name:
        raise HTTPException(status_code=400, detail="Invalid filename")
    return name if name.endswith(".json") else f"{name}.json"


@router.get("/schemas", dependencies=[Depends(require_helper)])
def list_schemas(db: Database = Depends(get_db)):
    return {"files": [r["filename"] for r in db.query("SELECT filename FROM survey_schemas ORDER BY lower(filename)")]}


@router.get("/schema", dependencies=[Depends(require_helper)])
def load_schema(filename: str = Query(...), db: Database = Depends(get_db)):
    rows = db.query("SELECT data FROM survey_schemas WHERE filename = ?", [_normalize_filename(filename)])
    if not rows:
        raise HTTPException(status_code=404, detail="Schema not found")
    return json.loads(rows[0]["data"])


@router.post("/schema", dependencies=[Depends(require_admin)])
def save_schema(payload: SaveSchemaPayload, db: Database = Depends(get_db)):
    name = _normalize_filename(payload.filename)
    statements = []
    if payload.oldFilename and (old := _normalize_filename(payload.oldFilename)) != name:
        statements.append(("DELETE FROM survey_schemas WHERE filename = ?", [old]))
    statements.append((
        "INSERT INTO survey_schemas (filename, data) VALUES (?, ?) ON CONFLICT(filename) DO UPDATE SET "
        "data = excluded.data, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')",
        [name, json.dumps(payload.data, ensure_ascii=False)],
    ))
    db.run(*statements)
    return {"success": True, "file": name}
