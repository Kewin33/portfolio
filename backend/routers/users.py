import hashlib
import hmac
import os
import re
from typing import Any, Literal, Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from db.database import Database, get_db
from services.auth_service import admin_emails, create_access_token, passwords_allowed, require_admin

router = APIRouter()

Role = Literal["pending", "helper", "friend", "admin"]
PUBLIC = "id, email, name, role, created_at AS createdAt, last_login_at AS lastLoginAt"


class RegisterPayload(BaseModel):
    email: str
    password: str
    name: Optional[str] = None


class LoginPayload(BaseModel):
    email: str
    password: str


class InvitePayload(BaseModel):
    email: str
    role: Role = "friend"
    name: str = ""


class UserPatch(BaseModel):
    role: Optional[Role] = None
    name: Optional[str] = None


def _hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def _clean_email(email: str) -> str:
    email = (email or "").strip().lower()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(status_code=400, detail="Invalid email")
    return email


def _find(db: Database, identifier: str) -> dict[str, Any]:
    rows = db.query(f"SELECT {PUBLIC} FROM users WHERE id = ? OR email = ?", [identifier, identifier])
    if not rows:
        raise HTTPException(status_code=404, detail="User not found")
    return rows[0]


def _keep_one_admin(db: Database, user: dict[str, Any], me: dict[str, Any]) -> None:
    if user["role"] != "admin":
        return
    if user["email"].lower() == str(me.get("email") or "").lower() or user["email"].lower() in admin_emails():
        raise HTTPException(status_code=409, detail="This admin cannot be removed here")


@router.get("/list", dependencies=[Depends(require_admin)])
def list_users(db: Database = Depends(get_db)):
    return {"users": db.query(f"SELECT {PUBLIC} FROM users ORDER BY role != 'pending', lower(email)")}


@router.post("/invite", dependencies=[Depends(require_admin)])
def invite(payload: InvitePayload, db: Database = Depends(get_db)):
    """Sets the role before the first login."""
    email = _clean_email(payload.email)
    added = db.run((
        "INSERT INTO users (id, email, name, role) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING",
        [str(uuid4()), email, payload.name.strip(), payload.role],
    ))
    if not added:
        raise HTTPException(status_code=409, detail="User already exists")
    return {"ok": True, "user": _find(db, email)}


@router.patch("/{identifier}")
def update_user(identifier: str, payload: UserPatch, me=Depends(require_admin), db: Database = Depends(get_db)):
    user = _find(db, identifier)
    if payload.role and payload.role != "admin":
        _keep_one_admin(db, user, me)
    data = payload.model_dump(exclude_none=True)
    if data:
        db.run((f"UPDATE users SET {', '.join(f'{k} = ?' for k in data)} WHERE id = ?", [*data.values(), user["id"]]))
    return {"ok": True, "user": _find(db, user["id"])}


@router.delete("/{identifier}")
def delete_user(identifier: str, me=Depends(require_admin), db: Database = Depends(get_db)):
    user = _find(db, identifier)
    _keep_one_admin(db, user, me)
    db.run(("DELETE FROM users WHERE id = ?", [user["id"]]))
    return {"ok": True}


# Password logins from before Google sign-in. They answer 410 once Firebase is set up.


@router.post("/register", dependencies=[Depends(passwords_allowed)])
def register(payload: RegisterPayload, db: Database = Depends(get_db)):
    if len(payload.password) < 8:
        raise HTTPException(status_code=400, detail="Password needs at least 8 characters")
    added = db.run((
        "INSERT INTO users (id, email, name, password_hash) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING",
        [str(uuid4()), _clean_email(payload.email), (payload.name or "").strip(), _hash_password(payload.password)],
    ))
    if not added:
        raise HTTPException(status_code=409, detail="User already exists")
    return {"ok": True, "status": "pending"}


@router.post("/login", dependencies=[Depends(passwords_allowed)])
def login(payload: LoginPayload, db: Database = Depends(get_db)):
    rows = db.query("SELECT email, role, password_hash FROM users WHERE email = ?", [payload.email.strip()])
    if not rows or not hmac.compare_digest(rows[0]["password_hash"] or "", _hash_password(payload.password)):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if rows[0]["role"] == "pending":
        raise HTTPException(status_code=403, detail="Account not approved")
    # A password never gives admin rights.
    role = "friend" if rows[0]["role"] == "admin" else rows[0]["role"]
    token = create_access_token({"sub": rows[0]["email"], "role": role})
    return {"access_token": token, "token_type": "bearer", "email": rows[0]["email"]}


@router.post("/global", dependencies=[Depends(passwords_allowed)])
def global_password(payload: dict):
    expected = os.getenv("GLOBAL_PASSWORD", "")
    if not expected or not hmac.compare_digest(str(payload.get("password") or "").encode(), expected.encode()):
        raise HTTPException(status_code=401, detail="Invalid password")
    return {"access_token": create_access_token({"sub": "global", "role": "global"}), "token_type": "bearer"}
