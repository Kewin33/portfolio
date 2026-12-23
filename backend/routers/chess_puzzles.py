from datetime import datetime, timezone
import json
import os
import re
from typing import Any, Optional

import requests
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from db.database import Database, get_db
from services.auth_service import optional_user, require_admin

router = APIRouter()

UCI_PATTERN = re.compile(r"^[a-h][1-8][a-h][1-8][qrbn]?$")


class PuzzlePayload(BaseModel):
    id: Optional[str] = None
    title: str = ""
    description: str = ""
    initialFen: str = Field(min_length=1)
    solutionUci: list[str] = Field(default_factory=list)
    solutionTree: list[dict[str, Any]] = Field(default_factory=list)
    roadmapOrder: int = 0
    enabled: bool = True


class AttemptPayload(BaseModel):
    solved: bool


class ReorderPayload(BaseModel):
    ids: list[str] = Field(default_factory=list)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _sanitize_moves(moves: list[str]) -> list[str]:
    normalized: list[str] = []
    for raw in moves:
        move = raw.strip().lower()
        if not UCI_PATTERN.match(move):
            raise HTTPException(status_code=400, detail=f"Invalid UCI move: {raw}")
        normalized.append(move)
    return normalized


def _sanitize_tree(nodes: list[dict[str, Any]]) -> list[dict[str, Any]]:
    normalized: list[dict[str, Any]] = []
    for raw in nodes:
        move = str(raw.get("moveUci", "")).strip().lower()
        if not UCI_PATTERN.match(move):
            raise HTTPException(status_code=400, detail=f"Invalid tree UCI move: {move}")
        children_raw = raw.get("children", [])
        if not isinstance(children_raw, list):
            children_raw = []
        normalized.append({
            "moveUci": move,
            "children": _sanitize_tree(children_raw),
        })
    return normalized


def _linear_tree_from_moves(moves: list[str]) -> list[dict[str, Any]]:
    root: list[dict[str, Any]] = []
    cursor = root
    for move in moves:
        node = {"moveUci": move, "children": []}
        cursor.append(node)
        cursor = node["children"]
    return root


def to_api(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": row["id"], "title": row["title"], "description": row["description"], "initialFen": row["initial_fen"],
        "solutionUci": json.loads(row["solution_uci"]), "solutionTree": json.loads(row["solution_tree"]),
        "roadmapOrder": row["position"], "enabled": bool(row["enabled"]),
        "createdAt": row["created_at"], "updatedAt": row["updated_at"],
    }


def _all(db: Database) -> list[dict[str, Any]]:
    return [to_api(r) for r in db.query("SELECT * FROM puzzles ORDER BY position, created_at")]


def _updated(items: list[dict[str, Any]]) -> str | None:
    return max((i["updatedAt"] for i in items), default=None)


def _progress(db: Database, email: str | None) -> dict[str, Any]:
    rows = db.query("SELECT puzzle_id, solved_at FROM puzzle_solves WHERE user_email = ? ORDER BY solved_at", [email]) if email else []
    return {
        "totalSolved": len(rows),
        "lastSolvedDate": rows[-1]["solved_at"][:10] if rows else None,
        "todayPuzzleId": rows[-1]["puzzle_id"] if rows else None,
        "canSolveToday": True,
        "dailyLimit": 0,
        "solvedPuzzleIds": [r["puzzle_id"] for r in rows],
    }


@router.get("/puzzles")
def list_puzzles(db: Database = Depends(get_db)):
    items = _all(db)
    return {"items": [i for i in items if i["enabled"]], "hasAdminPuzzles": bool(items), "updatedAt": _updated(items)}


@router.get("/puzzles/admin", dependencies=[Depends(require_admin)])
def list_puzzles_admin(db: Database = Depends(get_db)):
    items = _all(db)
    return {"items": items, "updatedAt": _updated(items)}


@router.get("/puzzles/progress/me")
def get_my_progress(user=Depends(optional_user), db: Database = Depends(get_db)):
    return _progress(db, user["email"] if user else None)


@router.get("/puzzles/{puzzle_id}")
def get_puzzle(puzzle_id: str, db: Database = Depends(get_db)):
    rows = db.query("SELECT * FROM puzzles WHERE id = ? AND enabled = 1", [puzzle_id])
    if not rows:
        raise HTTPException(status_code=404, detail="Puzzle not found")
    return to_api(rows[0])


@router.post("/puzzles", dependencies=[Depends(require_admin)])
def upsert_puzzle(payload: PuzzlePayload, db: Database = Depends(get_db)):
    now = _now_iso()
    moves = _sanitize_moves(payload.solutionUci)
    tree = _sanitize_tree(payload.solutionTree) if payload.solutionTree else _linear_tree_from_moves(moves)
    puzzle_id = payload.id or str(db.query("SELECT coalesce(max(CAST(id AS INTEGER)), 0) + 1 AS n FROM puzzles WHERE id NOT GLOB '*[^0-9]*'")[0]["n"])
    db.run((
        "INSERT INTO puzzles (id, title, description, initial_fen, solution_uci, solution_tree, position, enabled, created_at, updated_at) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET title = excluded.title, description = excluded.description, "
        "initial_fen = excluded.initial_fen, solution_uci = excluded.solution_uci, solution_tree = excluded.solution_tree, "
        "position = excluded.position, enabled = excluded.enabled, updated_at = excluded.updated_at",
        [puzzle_id, payload.title.strip(), payload.description.strip(), payload.initialFen.strip(), json.dumps(moves),
         json.dumps(tree), payload.roadmapOrder, payload.enabled, now, now],
    ))
    return {"ok": True, "item": to_api(db.query("SELECT * FROM puzzles WHERE id = ?", [puzzle_id])[0])}


@router.post("/puzzles/admin/reorder", dependencies=[Depends(require_admin)])
def reorder_puzzles(payload: ReorderPayload, db: Database = Depends(get_db)):
    known = [i["id"] for i in _all(db)]
    wanted = [i for i in dict.fromkeys(payload.ids) if i in known]
    order = wanted + [i for i in known if i not in wanted]
    if order:
        now = _now_iso()
        db.run(*[("UPDATE puzzles SET position = ?, updated_at = ? WHERE id = ?", [n, now, i]) for n, i in enumerate(order, start=1)])
    return {"ok": True, "items": _all(db)}


@router.delete("/puzzles/{puzzle_id}", dependencies=[Depends(require_admin)])
def delete_puzzle(puzzle_id: str, db: Database = Depends(get_db)):
    if not db.run(("DELETE FROM puzzles WHERE id = ?", [puzzle_id])):
        raise HTTPException(status_code=404, detail="Puzzle not found")
    return {"ok": True}


@router.post("/puzzles/{puzzle_id}/attempt")
def register_attempt(puzzle_id: str, payload: AttemptPayload, user=Depends(optional_user), db: Database = Depends(get_db)):
    if not payload.solved or not user:
        return {"ok": True, "recorded": False, "progress": _progress(db, None)}
    db.run((
        "INSERT INTO puzzle_solves (user_email, puzzle_id, solved_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING",
        [user["email"], puzzle_id[:80], _now_iso()],
    ))
    return {"ok": True, "recorded": True, "progress": _progress(db, user["email"])}


@router.get("/puzzles/infinity/source")
async def get_infinity_source():
    try:
        response = requests.get(
            "https://lichess.org/api/puzzle/daily",
            headers={"Accept": "application/json"},
            timeout=6,
        )
        if response.status_code != 200:
            return {"url": "https://lichess.org/training", "provider": "lichess", "fallback": True}
        payload = response.json() if response.content else {}
        puzzle = payload.get("puzzle") if isinstance(payload, dict) else {}
        puzzle_id = puzzle.get("id") if isinstance(puzzle, dict) else None
        if isinstance(puzzle_id, str) and puzzle_id:
            return {
                "url": f"https://lichess.org/training/{puzzle_id}",
                "provider": "lichess",
                "fallback": False,
            }
    except requests.RequestException:
        pass
    return {"url": "https://lichess.org/training", "provider": "lichess", "fallback": True}


@router.get("/puzzles/infinity/next")
async def get_infinity_next_puzzle():
    token = os.getenv("LICHESS_API_TOKEN", "").strip()
    if not token:
        raise HTTPException(status_code=500, detail="LICHESS_API_TOKEN is not configured")

    try:
        response = requests.get(
            "https://lichess.org/api/puzzle/next",
            headers={
                "Accept": "application/json",
                "Authorization": f"Bearer {token}",
            },
            timeout=8,
        )
    except requests.RequestException as exc:
        raise HTTPException(status_code=502, detail=f"Lichess request failed: {exc}")

    if response.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Lichess returned status {response.status_code}")

    payload = response.json() if response.content else {}
    puzzle = payload.get("puzzle") if isinstance(payload, dict) else {}
    game = payload.get("game") if isinstance(payload, dict) else {}

    puzzle_id = puzzle.get("id") if isinstance(puzzle, dict) else None
    fen = game.get("fen") if isinstance(game, dict) else None
    solution = puzzle.get("solution") if isinstance(puzzle, dict) else None
    if not isinstance(puzzle_id, str) or not puzzle_id:
        raise HTTPException(status_code=502, detail="Lichess payload missing puzzle id")
    if not isinstance(fen, str) or not fen:
        raise HTTPException(status_code=502, detail="Lichess payload missing game fen")
    if not isinstance(solution, list):
        raise HTTPException(status_code=502, detail="Lichess payload missing solution line")

    normalized_solution = _sanitize_moves([str(m) for m in solution])
    return {
        "id": f"lichess-{puzzle_id}",
        "title": "Lichess Infinity Puzzle",
        "description": "Fetched live from lichess.org/api/puzzle/next",
        "initialFen": fen,
        "solutionUci": normalized_solution,
        "solutionTree": _linear_tree_from_moves(normalized_solution),
        "roadmapOrder": 999999,
        "enabled": True,
        "source": "lichess",
        "url": f"https://lichess.org/training/{puzzle_id}",
    }