"""FastAPI backend for Yaksha AI — Grounded Book & Document Q&A."""

from __future__ import annotations

import os
import threading
import uuid
from collections import OrderedDict
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from extractor import ExtractionError, extract_text_from_file
from llm_service import (
    PROVIDERS,
    LLMConfigurationError,
    LLMUpstreamError,
    answer_with_llm,
    resolve_llm_config,
    validate_question,
)
from retriever import DocumentIndex, chunk_text

load_dotenv()

MAX_DOCUMENTS = 50
MAX_PASTED_CHARS = 1_500_000


@dataclass
class StoredDocument:
    """In-memory indexed document record."""

    doc_id: str
    title: str
    source_type: Literal["file", "text"]
    filename: str | None
    char_count: int
    word_count: int
    chunk_count: int
    page_count: int | None
    preview: str
    created_at: str
    full_text: str
    index: DocumentIndex


class DocumentSummary(BaseModel):
    doc_id: str
    title: str
    source_type: Literal["file", "text"]
    filename: str | None
    char_count: int
    word_count: int
    chunk_count: int
    page_count: int | None
    preview: str
    full_text: str | None = None
    created_at: str


class PasteTextRequest(BaseModel):
    title: str = Field(default="Pasted Notes", max_length=160)
    text: str = Field(..., min_length=1)


class AskRequest(BaseModel):
    doc_id: str = Field(..., min_length=1)
    question: str = Field(...)
    provider: str | None = None
    model: str | None = None
    api_key: str | None = None
    base_url: str | None = None
    top_k: int = Field(default=5, ge=1, le=10)
    document_text: str | None = None
    document_title: str | None = None


class SourcePassage(BaseModel):
    passage_number: int
    chunk_id: int
    page_hint: int | None
    score: float
    matched_terms: list[str]
    excerpt: str


class AskResponse(BaseModel):
    doc_id: str
    question: str
    status: Literal["answered", "not_found", "invalid_question"]
    found: bool
    answer: str
    reason: str
    cited_passages: list[int]
    sources: list[SourcePassage]
    provider: str | None = None
    model: str | None = None


def _allowed_origins() -> list[str]:
    raw = os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000,https://prasad-software.vercel.app",
    )
    origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return origins or ["http://localhost:3000"]


app = FastAPI(
    title="Yaksha AI Backend",
    description="Upload textbooks or paste text and ask strictly grounded questions powered by OpenAI-compatible free LLMs.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

_store_lock = threading.Lock()
_documents: OrderedDict[str, StoredDocument] = OrderedDict()


def _save_document(
    title: str,
    text: str,
    source_type: Literal["file", "text"],
    filename: str | None = None,
    page_count: int | None = None,
) -> DocumentSummary:
    normalized = text.strip()
    if not normalized:
        raise HTTPException(status_code=400, detail="Document text cannot be empty.")
    if len(normalized) > MAX_PASTED_CHARS:
        raise HTTPException(
            status_code=400,
            detail=f"Text exceeds maximum limit of {MAX_PASTED_CHARS:,} characters.",
        )

    chunks = chunk_text(normalized)
    if not chunks:
        raise HTTPException(status_code=400, detail="Could not extract searchable passages from text.")

    doc_id = uuid.uuid4().hex[:12]
    preview = normalized[:650] + ("..." if len(normalized) > 650 else "")
    record = StoredDocument(
        doc_id=doc_id,
        title=title.strip() or "Untitled Document",
        source_type=source_type,
        filename=filename,
        char_count=len(normalized),
        word_count=len(normalized.split()),
        chunk_count=len(chunks),
        page_count=page_count,
        preview=preview,
        created_at=datetime.now(timezone.utc).isoformat(),
        full_text=normalized[:250_000],
        index=DocumentIndex(chunks),
    )

    with _store_lock:
        _documents[doc_id] = record
        while len(_documents) > MAX_DOCUMENTS:
            _documents.popitem(last=False)

    return _to_summary(record)


def _to_summary(doc: StoredDocument) -> DocumentSummary:
    return DocumentSummary(
        doc_id=doc.doc_id,
        title=doc.title,
        source_type=doc.source_type,
        filename=doc.filename,
        char_count=doc.char_count,
        word_count=doc.word_count,
        chunk_count=doc.chunk_count,
        page_count=doc.page_count,
        preview=doc.preview,
        full_text=doc.full_text,
        created_at=doc.created_at,
    )


def _get_document(doc_id: str) -> StoredDocument:
    with _store_lock:
        doc = _documents.get(doc_id)
        if doc is None:
            raise HTTPException(
                status_code=404,
                detail="Document not found or expired from memory. Please upload or index your text again.",
            )
        _documents.move_to_end(doc_id)
        return doc


@app.get("/api/health")
def health() -> dict:
    default_provider = (os.getenv("LLM_PROVIDER") or "groq").strip().lower()
    spec = PROVIDERS.get(default_provider)
    has_server_key = False
    try:
        resolved = resolve_llm_config()
        has_server_key = bool(resolved.api_key and resolved.api_key != "ollama") or (
            resolved.provider == "ollama"
        )
        active_model = resolved.model
    except LLMConfigurationError:
        has_server_key = False
        active_model = (os.getenv("LLM_MODEL") or "").strip() or (
            spec.default_model if spec else "llama-3.3-70b-versatile"
        )

    return {
        "status": "ok",
        "service": "yaksha-ai-backend",
        "default_provider": default_provider,
        "default_model": active_model,
        "has_server_llm_ready": has_server_key,
        "indexed_documents": len(_documents),
    }


@app.get("/api/providers")
def list_providers() -> dict:
    return {
        "default_provider": (os.getenv("LLM_PROVIDER") or "groq").strip().lower(),
        "providers": [
            {
                "id": spec.id,
                "name": spec.name,
                "base_url": spec.base_url,
                "default_model": spec.default_model,
                "requires_api_key": spec.requires_api_key,
                "free_tier_note": spec.free_tier_note,
                "signup_url": spec.signup_url,
            }
            for spec in PROVIDERS.values()
        ],
    }


@app.post("/api/documents/upload", response_model=DocumentSummary)
async def upload_document(
    file: UploadFile = File(...),
    title: str | None = Form(default=None),
) -> DocumentSummary:
    filename = file.filename or "uploaded_file.txt"
    raw_bytes = await file.read()
    try:
        extracted = extract_text_from_file(filename, raw_bytes)
    except ExtractionError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    effective_title = (title or "").strip() or filename
    return _save_document(
        title=effective_title,
        text=extracted.text,
        source_type="file",
        filename=filename,
        page_count=extracted.page_count,
    )


@app.post("/api/documents/text", response_model=DocumentSummary)
def index_pasted_text(payload: PasteTextRequest) -> DocumentSummary:
    return _save_document(
        title=payload.title,
        text=payload.text,
        source_type="text",
        filename=None,
        page_count=None,
    )


@app.get("/api/documents/{doc_id}", response_model=DocumentSummary)
def get_document(doc_id: str) -> DocumentSummary:
    return _to_summary(_get_document(doc_id))


@app.delete("/api/documents/{doc_id}")
def delete_document(doc_id: str) -> dict:
    with _store_lock:
        removed = _documents.pop(doc_id, None)
    if removed is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    return {"deleted": True, "doc_id": doc_id}


@app.post("/api/ask", response_model=AskResponse)
def ask_question(payload: AskRequest) -> AskResponse:
    try:
        doc = _get_document(payload.doc_id)
    except HTTPException:
        if payload.document_text and payload.document_text.strip():
            summary = _save_document(
                title=payload.document_title or "Uploaded Document",
                text=payload.document_text,
                source_type="text",
            )
            doc = _get_document(summary.doc_id)
        else:
            raise

    is_valid, invalid_reason = validate_question(payload.question)
    if not is_valid:
        return AskResponse(
            doc_id=doc.doc_id,
            question=payload.question,
            status="invalid_question",
            found=False,
            answer=invalid_reason,
            reason="Question failed input validation before LLM lookup.",
            cited_passages=[],
            sources=[],
        )

    try:
        llm_config = resolve_llm_config(
            provider=payload.provider,
            model=payload.model,
            api_key=payload.api_key,
            base_url=payload.base_url,
        )
    except LLMConfigurationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    search_results = doc.index.search(payload.question, top_k=payload.top_k)

    try:
        qa_result = answer_with_llm(
            question=payload.question.strip(),
            doc_title=doc.title,
            results=search_results,
            config=llm_config,
        )
    except LLMUpstreamError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    sources = [
        SourcePassage(
            passage_number=idx,
            chunk_id=res.chunk.chunk_id,
            page_hint=res.chunk.page_hint,
            score=res.score,
            matched_terms=res.matched_terms,
            excerpt=res.chunk.text,
        )
        for idx, res in enumerate(search_results, start=1)
        if qa_result.found and (idx in qa_result.cited_passages or not qa_result.cited_passages)
    ]

    return AskResponse(
        doc_id=doc.doc_id,
        question=payload.question.strip(),
        status=qa_result.status,
        found=qa_result.found,
        answer=qa_result.answer,
        reason=qa_result.reason,
        cited_passages=qa_result.cited_passages,
        sources=sources,
        provider=qa_result.provider,
        model=qa_result.model,
    )
