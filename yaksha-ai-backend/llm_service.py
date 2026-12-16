"""Single free open-source OpenAI-compatible LLM integration and strict grounded QA logic for Yaksha AI."""

from __future__ import annotations

import json
import logging
import os
import re
from dataclasses import dataclass
from typing import Any, Literal

from openai import OpenAI

from retriever import SearchResult

logger = logging.getLogger("yaksha.llm")

QAStatus = Literal["answered", "not_found", "invalid_question"]

DEFAULT_LLM_PROVIDER = "ollama"
PROVIDER_DEFAULTS: dict[str, tuple[str, str]] = {
    "ollama": ("http://localhost:11434/v1", "llama3.2"),
    "groq": ("https://api.groq.com/openai/v1", "llama-3.1-8b-instant"),
}

SYSTEM_PROMPT = """You are Yaksha AI, an honest, strictly grounded document and textbook Q&A assistant.

Your rules are absolute:
1. Evaluate the user's question first. If the question is nonsensical, gibberish, malformed, or not a genuine question/request about the text, set "status" to "invalid_question".
2. Search ONLY the provided Context Passages from the user's uploaded file or pasted text to answer the question.
3. NEVER use outside knowledge, general trivia, or assumptions to answer. Even if you know the answer from your own training data, if it is NOT explicitly supported by the Context Passages, you MUST set "status" to "not_found" and honestly state that the answer was not found in the provided text.
4. If the answer IS present in the Context Passages, set "status" to "answered", give a clear, accurate, concise answer grounded strictly in the passages, and include the 1-based passage numbers you relied on in "cited_passages".

Return ONLY a valid JSON object matching this exact schema (no extra markdown outside the JSON):
{
  "status": "answered" | "not_found" | "invalid_question",
  "answer": "Your concise grounded answer, or an honest statement that the answer was not found / question is invalid.",
  "reason": "Short explanation of where it was found or why it is not found / invalid.",
  "cited_passages": [1]
}"""

MEANINGFUL_WORD_RE = re.compile(r"[A-Za-z]{2,}|[0-9]+")
REPEATED_CHAR_RE = re.compile(r"(.)\1{4,}")
KEYBOARD_MASH_RE = re.compile(r"^[asdfghjklqwertyuiopzxcvbnm]{7,}$", re.IGNORECASE)


class LLMConfigurationError(RuntimeError):
    """Raised when optional custom LLM configuration is invalid."""


class LLMUpstreamError(RuntimeError):
    """Raised when the OpenAI-compatible LLM request fails."""


@dataclass(frozen=True)
class ResolvedLLMConfig:
    """Effective provider, endpoint, model, and key used for an inference call."""

    provider: str
    base_url: str
    model: str
    api_key: str


@dataclass(frozen=True)
class QAResult:
    """Structured answer returned by Yaksha AI."""

    status: QAStatus
    found: bool
    answer: str
    reason: str
    cited_passages: list[int]
    provider: str
    model: str


def validate_question(question: str) -> tuple[bool, str]:
    """Perform fast structural checks to reject empty or gibberish questions."""
    cleaned = (question or "").strip()
    if not cleaned:
        return False, "Your question is empty. Please enter a clear question about the uploaded text."

    if len(cleaned) < 3:
        return False, "Your question is too short to understand. Please ask a complete question."

    if len(cleaned) > 2000:
        return False, "Your question is too long (limit is 2,000 characters). Please shorten it."

    words = MEANINGFUL_WORD_RE.findall(cleaned)
    if not words:
        return (
            False,
            "Invalid question: no recognizable words were found. Please enter a valid question.",
        )

    if REPEATED_CHAR_RE.search(cleaned.replace(" ", "")) and len(words) <= 2:
        return (
            False,
            "Invalid question: the input looks like repeated characters rather than a valid question.",
        )

    if len(words) == 1:
        token = words[0]
        if len(token) >= 6 and not re.search(r"[aeiouy]", token, re.IGNORECASE):
            return (
                False,
                "Invalid question: could not recognize a valid word or question.",
            )
        if KEYBOARD_MASH_RE.match(token) and token.lower() not in {"science", "history", "physics", "biology"}:
            vowels = sum(1 for ch in token.lower() if ch in "aeiouy")
            if vowels <= 1 and len(token) >= 7:
                return (
                    False,
                    "Invalid question: input appears to be random characters rather than a question.",
                )

    return True, ""


def resolve_llm_config() -> ResolvedLLMConfig:
    """Resolve the free open-source LLM config from env vars (defaults to local Ollama)."""
    provider = (os.getenv("LLM_PROVIDER") or DEFAULT_LLM_PROVIDER).strip().lower()
    default_url, default_model = PROVIDER_DEFAULTS.get(
        provider, PROVIDER_DEFAULTS[DEFAULT_LLM_PROVIDER]
    )
    base_url = (os.getenv("LLM_BASE_URL") or default_url).strip()
    model = (os.getenv("LLM_MODEL") or default_model).strip()
    api_key = (os.getenv("LLM_API_KEY") or "ollama").strip()

    return ResolvedLLMConfig(
        provider=provider,
        base_url=base_url,
        model=model,
        api_key=api_key,
    )


def _build_context_block(results: list[SearchResult]) -> str:
    blocks: list[str] = []
    for idx, res in enumerate(results, start=1):
        page_label = f" | Page {res.chunk.page_hint}" if res.chunk.page_hint else ""
        blocks.append(
            f"[Passage {idx} | Chunk #{res.chunk.chunk_id}{page_label} | Relevance: {res.score}]\n"
            f"{res.chunk.text}"
        )
    return "\n\n---\n\n".join(blocks)


def _extract_json_payload(raw_text: str) -> dict[str, Any] | None:
    text = raw_text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)

    try:
        parsed = json.loads(text)
        if isinstance(parsed, dict):
            return parsed
    except json.JSONDecodeError:
        pass

    match = re.search(r"\{[\s\S]*\}", text)
    if match:
        try:
            parsed = json.loads(match.group(0))
            if isinstance(parsed, dict):
                return parsed
        except json.JSONDecodeError:
            return None
    return None


def _parse_llm_response(
    raw_content: str,
    max_passages: int,
    provider: str,
    model: str,
) -> QAResult:
    payload = _extract_json_payload(raw_content)
    if payload is not None:
        raw_status = str(payload.get("status", "")).strip().lower()
        answer = str(payload.get("answer", "")).strip()
        reason = str(payload.get("reason", "")).strip()
        raw_cited = payload.get("cited_passages", [])

        cited: list[int] = []
        if isinstance(raw_cited, list):
            for item in raw_cited:
                if isinstance(item, int) and 1 <= item <= max_passages and item not in cited:
                    cited.append(item)

        if raw_status == "invalid_question":
            return QAResult(
                status="invalid_question",
                found=False,
                answer=answer
                or "Invalid question: I could not interpret this as a clear question about the text.",
                reason=reason or "Question failed semantic validation.",
                cited_passages=[],
                provider=provider,
                model=model,
            )

        if raw_status == "not_found" or not answer:
            return QAResult(
                status="not_found",
                found=False,
                answer=answer
                or "Not found in the provided text. The uploaded document does not contain an answer to this question.",
                reason=reason or "No matching evidence found in retrieved passages.",
                cited_passages=[],
                provider=provider,
                model=model,
            )

        return QAResult(
            status="answered",
            found=True,
            answer=answer,
            reason=reason or "Answered directly from the matched document passages.",
            cited_passages=cited or [1],
            provider=provider,
            model=model,
        )

    lowered = raw_content.lower()
    if any(
        phrase in lowered
        for phrase in (
            "not found in the provided",
            "does not contain",
            "not mentioned in the",
            "no information in the provided",
            "cannot be answered from the provided",
        )
    ):
        return QAResult(
            status="not_found",
            found=False,
            answer=raw_content.strip(),
            reason="The model reported that the answer is not present in the provided text.",
            cited_passages=[],
            provider=provider,
            model=model,
        )

    return QAResult(
        status="answered",
        found=True,
        answer=raw_content.strip(),
        reason="Grounded response generated from matched passages.",
        cited_passages=[1] if max_passages >= 1 else [],
        provider=provider,
        model=model,
    )


def answer_with_llm(
    question: str,
    doc_title: str,
    results: list[SearchResult],
    config: ResolvedLLMConfig,
    client_factory: Any | None = None,
) -> QAResult:
    """Use the free open-source Ollama OpenAI-compatible LLM to evaluate the question."""
    context_block = _build_context_block(results)
    user_message = (
        f"Document Title: {doc_title}\n\n"
        f"Context Passages:\n{context_block}\n\n"
        f"User Question: {question}"
    )
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_message},
    ]

    raw_content = ""
    used_model = config.model
    key_hint = (
        f"{config.api_key[:4]}..." if len(config.api_key) >= 4 and config.api_key != "ollama" else config.api_key
    )
    logger.info(
        "LLM request start: provider=%s base_url=%s model=%s key=%s passages=%d",
        config.provider,
        config.base_url,
        used_model,
        key_hint,
        len(results),
    )
    try:
        factory = client_factory or OpenAI
        client = factory(base_url=config.base_url, api_key=config.api_key)
        try:
            completion = client.chat.completions.create(
                model=used_model,
                temperature=0.0,
                max_tokens=700,
                messages=messages,
            )
        except Exception as first_exc:
            logger.warning(
                "Primary LLM call failed: provider=%s model=%s error=%s",
                config.provider,
                used_model,
                first_exc,
            )
            if (
                config.provider == "groq"
                and used_model != "llama-3.1-8b-instant"
                and "404" in str(first_exc)
            ):
                used_model = "llama-3.1-8b-instant"
                logger.info("Retrying Groq with fallback model=%s", used_model)
                completion = client.chat.completions.create(
                    model=used_model,
                    temperature=0.0,
                    max_tokens=700,
                    messages=messages,
                )
            else:
                raise
        if completion.choices and completion.choices[0].message:
            raw_content = completion.choices[0].message.content or ""
        logger.info(
            "LLM response received: provider=%s model=%s chars=%d",
            config.provider,
            used_model,
            len(raw_content),
        )
    except Exception as sdk_exc:
        logger.exception(
            "LLM upstream error: provider=%s base_url=%s model=%s",
            config.provider,
            config.base_url,
            used_model,
        )
        if config.provider == "ollama":
            raise LLMUpstreamError(
                f"Could not connect to Ollama ({used_model}) at {config.base_url}. "
                "Make sure Ollama is installed and running (`ollama serve` and `ollama pull llama3.2`). "
                f"Details: {sdk_exc}"
            ) from sdk_exc
        raise LLMUpstreamError(
            f"Failed to query {config.provider} ({used_model}): {sdk_exc}"
        ) from sdk_exc

    if not raw_content.strip():
        return QAResult(
            status="not_found",
            found=False,
            answer="Not found in the provided text (the model returned an empty response).",
            reason="Empty response from LLM.",
            cited_passages=[],
            provider=config.provider,
            model=used_model,
        )

    return _parse_llm_response(
        raw_content=raw_content,
        max_passages=len(results),
        provider=config.provider,
        model=used_model,
    )
