"""Vercel Python Serverless entrypoint for Yaksha AI FastAPI backend."""

from __future__ import annotations

import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent / "yaksha-ai-backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi import FastAPI  # noqa: E402
from main import app as yaksha_app  # noqa: E402

# Mount the FastAPI app under /api/yaksha so both /api/yaksha/api/* and direct /api/* work
app = FastAPI()
app.mount("/api/yaksha", yaksha_app)
app.mount("/", yaksha_app)
