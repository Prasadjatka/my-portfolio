"""Vercel Python Serverless entrypoint for Yaksha AI FastAPI backend."""

from __future__ import annotations

import sys
from pathlib import Path
from urllib.parse import parse_qsl, urlencode

BACKEND_DIR = Path(__file__).resolve().parent.parent / "yaksha-ai-backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from main import app as yaksha_app  # noqa: E402


class VercelPathRewriteMiddleware:
    """Restore sub-path from Vercel's `__path` rewrite query param for FastAPI routing."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            raw_qs = scope.get("query_string", b"").decode("latin-1")
            params = parse_qsl(raw_qs, keep_blank_values=True)
            target_path = None
            remaining = []
            for k, v in params:
                if k == "__path" and target_path is None:
                    target_path = v
                else:
                    remaining.append((k, v))

            if target_path:
                if not target_path.startswith("/"):
                    target_path = "/" + target_path
                scope = dict(scope)
                scope["path"] = target_path
                scope["raw_path"] = target_path.encode("utf-8")
                scope["query_string"] = urlencode(remaining).encode("latin-1")

        await self.app(scope, receive, send)


app = VercelPathRewriteMiddleware(yaksha_app)
