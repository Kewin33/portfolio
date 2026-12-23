import json
import mimetypes
import re
from typing import Any, List, Literal, Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel, Field

from db.database import Database, get_db
from services.auth_service import optional_user, require_admin
from services.drive_service import DriveService

from .storage import get_drive_service

router = APIRouter()

TEXTS = ("title", "title_de", "summary", "summary_de", "description", "description_de", "story", "story_de", "highlight", "highlight_de", "period")
FIELDS = (*TEXTS, "slug", "image", "github", "demo", "skills", "kind", "status", "section", "position")


class ProjectPayload(BaseModel):
    id: Optional[str] = None
    slug: Optional[str] = Field(default=None, pattern=r"^[a-z0-9]+(-[a-z0-9]+)*$", max_length=60)
    title: Optional[str] = None
    title_de: Optional[str] = None
    summary: Optional[str] = None
    summary_de: Optional[str] = None
    description: Optional[str] = None
    description_de: Optional[str] = None
    story: Optional[str] = None
    story_de: Optional[str] = None
    highlight: Optional[str] = None
    highlight_de: Optional[str] = None
    period: Optional[str] = None
    image: Optional[str] = None
    github: Optional[str] = None
    demo: Optional[str] = None
    skills: Optional[List[str]] = None
    kind: Optional[Literal["link", "embed", "module"]] = None
    status: Optional[Literal["live", "draft"]] = None
    section: Optional[Literal["main", "other"]] = None
    index: Optional[int] = None


class ProjectOrderItem(BaseModel):
    id: str
    index: int


class ProjectOrderPayload(BaseModel):
    items: List[ProjectOrderItem]


def to_api(row: dict[str, Any]) -> dict[str, Any]:
    return {**{k: v for k, v in row.items() if k != "position"}, "skills": json.loads(row["skills"]), "index": row["position"]}


def all_projects(db: Database, drafts: bool = False) -> list[dict[str, Any]]:
    where = "" if drafts else "WHERE status = 'live'"
    return [to_api(r) for r in db.query(f"SELECT * FROM projects {where} ORDER BY section, position, lower(title)")]


def _get(db: Database, project_id: str) -> dict[str, Any]:
    rows = db.query("SELECT * FROM projects WHERE id = ?", [project_id])
    if not rows:
        raise HTTPException(status_code=404, detail="Project not found")
    return to_api(rows[0])


def _free_slug(db: Database, title: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:50] or "projekt"
    taken = {r["slug"] for r in db.query("SELECT slug FROM projects")}
    return next(s for s in (base, *(f"{base}-{n}" for n in range(2, 1000))) if s not in taken)


def _columns(payload: ProjectPayload) -> dict[str, Any]:
    data = payload.model_dump(exclude_unset=True, exclude={"id"})
    if (index := data.pop("index", None)) is not None:
        data["position"] = index
    if "skills" in data:
        data["skills"] = json.dumps(data["skills"] or [], ensure_ascii=False)
    for name in TEXTS:
        if name in data:
            data[name] = data[name] or ""
    # These have a fixed set of values, so "nothing" means "leave as it is".
    for name in ("slug", "kind", "status", "section"):
        if data.get(name) is None:
            data.pop(name, None)
    # Links end up in href and iframe: never allow javascript: and the like.
    for name in ("github", "demo"):
        if data.get(name) and not re.match(r"https?://", data[name]):
            raise HTTPException(status_code=422, detail=f"{name} must start with https://")
    if "title" in data and not (data["title"] or "").strip():
        raise HTTPException(status_code=422, detail="Title required")
    return {k: v for k, v in data.items() if k in FIELDS}


def _extract_drive_file_id(value: str) -> str | None:
    match = re.search(r"(?:id=|/d/|/file/d/)([a-zA-Z0-9_-]+)", value or "")
    if match:
        return match.group(1)
    return value if re.fullmatch(r"[a-zA-Z0-9_-]{10,}", value or "") else None


@router.post("/upload-image", dependencies=[Depends(require_admin)])
def upload_project_image(
    file: UploadFile = File(...),
    projectTitle: str | None = Form(default=None),
    service: DriveService = Depends(get_drive_service),
):
    mime = file.content_type or mimetypes.guess_type(file.filename or "")[0] or ""
    if not mime.startswith("image/"):
        raise HTTPException(status_code=415, detail="Only images are allowed")
    base = re.sub(r"[^a-zA-Z0-9]+", "-", projectTitle or file.filename or "").strip("-").lower() or "project-image"
    ext = mimetypes.guess_extension(mime) or ""
    try:
        result = service.upload_image(file.file.read(), base if base.endswith(ext) else f"{base}{ext}", mime)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Image upload failed: {exc}")
    return {"ok": True, **result}


@router.get("/image/{file_id}")
def project_image(file_id: str, service: DriveService = Depends(get_drive_service)):
    try:
        service.ensure_service()
        files = service.service.files()
        meta = service._execute(files.get(fileId=file_id, fields="mimeType,name", supportsAllDrives=True))
        # Public route: never serve other files from the connected Drive account.
        if not str(meta.get("mimeType") or "").startswith("image/"):
            raise HTTPException(status_code=404, detail="Image not found")
        content = service._execute(files.get_media(fileId=file_id, supportsAllDrives=True))
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=404, detail="Image not found")
    return Response(content=content, media_type=meta["mimeType"], headers={"Cache-Control": "public, max-age=86400"})


@router.get("/image")
def project_image_from_url(url: str, service: DriveService = Depends(get_drive_service)):
    file_id = _extract_drive_file_id(url)
    if not file_id:
        raise HTTPException(status_code=400, detail="Invalid drive image url")
    return project_image(file_id, service)


@router.get("")
@router.get("/")
def list_projects(user=Depends(optional_user), db: Database = Depends(get_db)):
    return {"projects": all_projects(db, drafts=bool(user) and user["role"] == "admin")}


@router.post("", dependencies=[Depends(require_admin)])
@router.post("/", dependencies=[Depends(require_admin)])
def create_project(project: ProjectPayload, db: Database = Depends(get_db)):
    data = _columns(project)
    if "title" not in data:
        raise HTTPException(status_code=422, detail="Title required")
    section = data.setdefault("section", "main")
    if "position" not in data:
        data["position"] = db.query("SELECT count(*) AS n FROM projects WHERE section = ?", [section])[0]["n"]
    if "slug" not in data:
        data["slug"] = _free_slug(db, data["title"])
    project_id = project.id or str(uuid4())
    names = ["id", *data]
    try:
        db.run((
            f"INSERT INTO projects ({', '.join(names)}) VALUES ({', '.join('?' * len(names))})",
            [project_id, *data.values()],
        ))
    except Exception:
        if db.query("SELECT 1 FROM projects WHERE id = ? OR slug = ?", [project_id, data["slug"]]):
            raise HTTPException(status_code=409, detail="Project already exists")
        raise
    return {"ok": True, "project": _get(db, project_id)}


@router.put("/reorder", dependencies=[Depends(require_admin)])
def reorder_projects(payload: ProjectOrderPayload, db: Database = Depends(get_db)):
    if payload.items:
        db.run(*[("UPDATE projects SET position = ? WHERE id = ?", [i.index, i.id]) for i in payload.items])
    return {"ok": True, "projects": all_projects(db, drafts=True)}


@router.patch("/{project_id}", dependencies=[Depends(require_admin)])
def update_project(project_id: str, project: ProjectPayload, db: Database = Depends(get_db)):
    _get(db, project_id)
    data = _columns(project)
    if data:
        try:
            db.run((f"UPDATE projects SET {', '.join(f'{k} = ?' for k in data)} WHERE id = ?", [*data.values(), project_id]))
        except Exception:
            if "slug" in data and db.query("SELECT 1 FROM projects WHERE slug = ? AND id <> ?", [data["slug"], project_id]):
                raise HTTPException(status_code=409, detail="Another project already uses this address")
            raise
    return {"ok": True, "project": _get(db, project_id)}


@router.delete("/{project_id}", dependencies=[Depends(require_admin)])
def delete_project(project_id: str, db: Database = Depends(get_db)):
    if not db.run(("DELETE FROM projects WHERE id = ?", [project_id])):
        raise HTTPException(status_code=404, detail="Project not found")
    return {"ok": True}
