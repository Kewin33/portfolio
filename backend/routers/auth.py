import hmac
import os

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import RedirectResponse
from pydantic import BaseModel

from routers.storage import get_drive_service, reset_drive_service
from services.auth_service import create_access_token, current_user, passwords_allowed, require_admin
from services.drive_oauth_service import create_authorization_url, exchange_code_for_tokens, persist_oauth_token

router = APIRouter()


class AdminLoginRequest(BaseModel):
    password: str


@router.post("/admin", dependencies=[Depends(passwords_allowed)])
def admin_login(req: AdminLoginRequest):
    admin_password = os.getenv("ADMIN_PASSWORD")
    if not admin_password or not hmac.compare_digest(req.password.encode(), admin_password.encode()):
        raise HTTPException(status_code=401, detail="Invalid password")
    return {"access_token": create_access_token({"sub": "admin", "role": "admin"}), "token_type": "bearer"}


@router.get("/me")
def me(user=Depends(current_user)):
    return {"email": user["email"], "name": user["name"], "role": user["role"]}


@router.get("/drive/oauth/status")
@router.get("/drive/status")
async def drive_oauth_status(_admin=Depends(require_admin)):
    service = get_drive_service()
    return service.get_token_status()


@router.get("/drive/oauth/start")
@router.get("/drive/start")
async def drive_oauth_start(
    redirect_uri: str | None = Query(default=None),
    do_redirect: bool = Query(default=False),
    _admin=Depends(require_admin),
):
    # Admin only: whoever finishes this flow decides which Drive the site uses.
    # The callback stays open for Google, but only accepts a state issued here.
    data = create_authorization_url(redirect_uri=redirect_uri)
    if do_redirect:
        return RedirectResponse(url=data["auth_url"], status_code=307)
    return data


@router.get("/drive/oauth/callback")
@router.get("/drive/callback")
async def drive_oauth_callback(code: str, state: str, redirect_uri: str | None = Query(default=None)):
    token_json = exchange_code_for_tokens(code=code, state=state, redirect_uri=redirect_uri)
    persisted = persist_oauth_token(token_json)

    # Recreate DriveService instance so new token env is picked up immediately.
    reset_drive_service()
    service = get_drive_service()
    status = service.get_token_status()

    return {
        "ok": True,
        "message": "Drive OAuth token saved successfully.",
        "has_refresh_token": bool(token_json.get("refresh_token")),
        "expiry": token_json.get("expiry"),
        "persisted": persisted,
        "drive_status": status,
    }
