"""Unit and API tests for the Yaksha AI Python backend."""

from __future__ import annotations

import json
from types import SimpleNamespace
from unittest.mock import patch

from fastapi.testclient import TestClient

from extractor import extract_text_from_file
from llm_service import validate_question
from main import app
from retriever import DocumentIndex, chunk_text

client = TestClient(app)


def _fake_completion(payload: dict):
    return SimpleNamespace(
        choices=[
            SimpleNamespace(
                message=SimpleNamespace(content=json.dumps(payload))
            )
        ]
    )


def test_chunk_and_bm25_search():
    sample = (
        "[Page 1]\nPhotosynthesis is the process by which green plants convert sunlight into chemical energy.\n\n"
        "[Page 2]\nMitochondria are known as the powerhouse of the cell because they generate ATP."
    )
    chunks = chunk_text(sample, chunk_size=110, overlap=20)
    assert len(chunks) >= 2
    index = DocumentIndex(chunks)

    results = index.search("How do plants convert sunlight?", top_k=2)
    assert results
    assert "Photosynthesis" in results[0].chunk.text
    assert results[0].chunk.page_hint == 1


def test_validate_question_rejects_invalid_and_accepts_valid():
    assert validate_question("")[0] is False
    assert validate_question("???")[0] is False
    assert validate_question("aaaaaaa")[0] is False
    assert validate_question("qwertyuiop")[0] is False
    assert validate_question("What is photosynthesis?")[0] is True
    assert validate_question("What is DNA?")[0] is True


def test_extract_plain_text_file():
    extracted = extract_text_from_file("notes.txt", b"Newton's second law states F = ma.")
    assert "F = ma" in extracted.text
    assert extracted.page_count is None


def test_api_paste_and_ask_answered_not_found_and_invalid():
    res = client.post(
        "/api/documents/text",
        json={
            "title": "Physics Notes",
            "text": "Newton's First Law of Motion states that an object remains at rest or in uniform motion unless acted upon by a net external force.",
        },
    )
    assert res.status_code == 200
    doc_id = res.json()["doc_id"]

    # 1. Invalid question rejected before LLM call
    invalid_res = client.post(
        "/api/ask",
        json={"doc_id": doc_id, "question": "???"},
    )
    assert invalid_res.status_code == 200
    assert invalid_res.json()["status"] == "invalid_question"
    assert invalid_res.json()["found"] is False

    # 2. Grounded answer via mocked OpenAI SDK client
    mock_answer = {
        "status": "answered",
        "answer": "An object stays at rest or in uniform motion unless acted on by a net external force.",
        "reason": "Directly stated in Passage 1.",
        "cited_passages": [1],
    }
    with patch("llm_service.OpenAI") as mock_openai:
        mock_openai.return_value.chat.completions.create.return_value = _fake_completion(
            mock_answer
        )
        ans_res = client.post(
            "/api/ask",
            json={
                "doc_id": doc_id,
                "question": "What does Newton's First Law state?",
                "provider": "groq",
                "api_key": "test-key",
            },
        )
    assert ans_res.status_code == 200
    body = ans_res.json()
    assert body["status"] == "answered"
    assert body["found"] is True
    assert len(body["sources"]) == 1

    # 3. Honest not_found when question is absent from the text
    mock_not_found = {
        "status": "not_found",
        "answer": "Not found in the provided text. The text does not mention quantum entanglement.",
        "reason": "No passage discusses quantum entanglement.",
        "cited_passages": [],
    }
    with patch("llm_service.OpenAI") as mock_openai:
        mock_openai.return_value.chat.completions.create.return_value = _fake_completion(
            mock_not_found
        )
        nf_res = client.post(
            "/api/ask",
            json={
                "doc_id": doc_id,
                "question": "What does the text say about quantum entanglement?",
                "provider": "groq",
                "api_key": "test-key",
            },
        )
    assert nf_res.status_code == 200
    nf_body = nf_res.json()
    assert nf_body["status"] == "not_found"
    assert nf_body["found"] is False
    assert nf_body["sources"] == []
