"""Runs the backend for local work: password login and a local database file, never the live data.

    python scripts/dev_local.py [port]
"""

import os
import sys
from pathlib import Path

import uvicorn

BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))
# Set before main.py reads backend/.env, which never overwrites existing values.
os.environ.update(FIREBASE_PROJECT_ID="", TURSO_DATABASE_URL="", AI_BASE_URL="", DATABASE_FILE=str(BACKEND / "data" / "test.db"))

if __name__ == "__main__":
    uvicorn.run("main:app", port=int(sys.argv[1]) if len(sys.argv) > 1 else 8000)
