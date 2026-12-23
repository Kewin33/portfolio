"""Who is asking, and what may they do.

With FIREBASE_PROJECT_ID set, Google sign-in through Firebase is the only way in.
Without it the old password logins keep working, so nobody is locked out before
the switch.
"""

import logging
import os
import secrets
import time
from datetime import datetime, timedelta, timezone
from typing import Any, Callable, Optional
from uuid import uuid4

import jwt
import requests
from fastapi import Depends, Header, HTTPException
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

from db.database import Database, get_db

ALGORITHM = "HS256"
RANK = {"pending": 0, "global": 1, "helper": 1, "friend": 2, "admin": 3}
ROLES = ("pending", "helper", "friend", "admin")

# Used only when SECRET_KEY is unset: random per process, so tokens can never be
# forged with a value that is readable in the repository.
_FALLBACK_SECRET = secrets.token_urlsafe(48)
_warned_missing_secret = False


def _secret_key() -> str:
    """Read lazily: routers are imported before main.py has loaded backend/.env."""
    global _warned_missing_secret
    key = os.getenv("SECRET_KEY", "").strip()
    if key:
        return key
    if not _warned_missing_secret:
        logging.getLogger(__name__).warning("SECRET_KEY is not set; logins end when the server restarts.")
        _warned_missing_secret = True
    return _FALLBACK_SECRET


def firebase_project() -> str:
    return os.getenv("FIREBASE_PROJECT_ID", "").strip()


def admin_emails() -> set[str]:
    return {e.strip().lower() for e in os.getenv("ADMIN_EMAILS", "").split(",") if e.strip()}


def passwords_allowed() -> None:
    """Dependency for the old logins."""
    if firebase_project():
        raise HTTPException(status_code=410, detail="Please sign in with Google")


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    expires = datetime.now(timezone.utc) + (expires_delta or timedelta(days=1))
    return jwt.encode({**data, "exp": expires}, _secret_key(), algorithm=ALGORITHM)


class _CachedCerts(google_requests.Request):
    """Google's signing keys change rarely; fetching them for every request is slow."""

    _cache: dict[str, tuple[float, Any]] = {}

    def __call__(self, url, method="GET", **kwargs):
        hit = self._cache.get(url)
        if method == "GET" and hit and hit[0] > time.time():
            return hit[1]
        response = super().__call__(url, method=method, **kwargs)
        if method == "GET" and response.status == 200:
            self._cache[url] = (time.time() + 3600, response)
        return response


_google = _CachedCerts(requests.Session())


def _verify_firebase(token: str) -> dict[str, Any]:
    project = firebase_project()
    claims = id_token.verify_firebase_token(token, _google, audience=project, clock_skew_in_seconds=10)
    if not claims or claims.get("iss") != f"https://securetoken.google.com/{project}":
        raise ValueError("wrong issuer")
    if not claims.get("email") or not claims.get("email_verified"):
        raise ValueError("email not verified")
    return claims


def _firebase_user(token: str, db: Database) -> dict[str, Any]:
    claims = _verify_firebase(token)
    email = claims["email"].lower()
    rows = db.query("SELECT id, name, role, last_login_at FROM users WHERE email = ?", [email])
    now = datetime.now(timezone.utc)
    if not rows:
        role = "admin" if email in admin_emails() else "pending"
        name = str(claims.get("name") or "")[:120]
        db.run((
            "INSERT INTO users (id, email, name, role, last_login_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(email) DO NOTHING",
            [str(uuid4()), email, name, role, now.isoformat()],
        ))
    else:
        row = rows[0]
        role, name = row["role"], row["name"] or str(claims.get("name") or "")[:120]
        promote = email in admin_emails() and role != "admin"
        if promote:
            role = "admin"
        # One write a day is enough to see who is active.
        if promote or not row["last_login_at"] or row["last_login_at"][:10] != now.date().isoformat():
            db.run((
                "UPDATE users SET last_login_at = ?, name = ?, role = ?, password_hash = NULL WHERE id = ?",
                [now.isoformat(), name, role, row["id"]],
            ))
    return {"sub": email, "email": email, "name": name, "role": role}


def current_user(authorization: Optional[str] = Header(None), db: Database = Depends(get_db)) -> dict[str, Any]:
    if not authorization:
        raise HTTPException(status_code=401, detail="Missing Authorization header")
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=401, detail="Invalid Authorization header")
    try:
        if firebase_project():
            return _firebase_user(token.strip(), db)
        payload = jwt.decode(token.strip(), _secret_key(), algorithms=[ALGORITHM])
    except (ValueError, jwt.InvalidTokenError):
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return {"sub": payload.get("sub"), "email": payload.get("sub"), "name": "", "role": payload.get("role")}


def optional_user(authorization: Optional[str] = Header(None), db: Database = Depends(get_db)) -> Optional[dict[str, Any]]:
    return current_user(authorization, db) if authorization else None


def require_role(needed: str) -> Callable[..., dict[str, Any]]:
    def check(user: dict[str, Any] = Depends(current_user)) -> dict[str, Any]:
        if RANK.get(user.get("role") or "", -1) < RANK[needed]:
            raise HTTPException(status_code=403, detail=f"Role {needed} required")
        return user

    return check


require_admin = require_role("admin")
require_helper = require_role("helper")
