"""OpenAI-compatible free LLM integration and strict grounded QA logic for Yaksha AI."""

from __future__ import annotations

import json
import os
import re
from dataclasses import dataclass
from typing import Any, Literal

from openai import OpenAI

from retriever import SearchResult

QAStatus = Literal["answered", "not_found", "invalid_question"]


@dataclass(frozen=True)
class ProviderSpec:
    """Configuration metadata for an OpenAI-compatible LLM provider."""

    id: str
    name: str
    base_url: str
    default_model: str
    requires_api_key: bool
    free_tier_note: str
    signup_url: str


PROVIDERS: dict[str, ProviderSpec] = {
    "groq": ProviderSpec(
        id="groq",
        name="Groq (Free Tier)",
        base_url="https://api.groq.com/openai/v1",
        default_model="llama-3.3-70b-versatile",
        requires_api_key=True,
        free_tier_note="Fast free-tier inference for Llama 3.3 70B & Llama 3.1 8B.",
        signup_url="https://console.groq.com/keys",
    ),
    "openrouter": ProviderSpec(
        id="openrouter",
        name="OpenRouter (Free Models)",
        base_url="https://openrouter.ai/api/v1",
        default_model="meta-llama/llama-3.3-70b-instruct:free",
        requires_api_key=True,
        free_tier_note="Access free open-weight models using `:free` suffixes.",
        signup_url="https://openrouter.ai/keys",
    ),
    "gemini": ProviderSpec(
        id="gemini",
        name="Google Gemini (Free Tier)",
        base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
        default_model="gemini-2.5-flash",
        requires_api_key=True,
        free_tier_note="Google AI Studio free tier via OpenAI-compatible endpoint.",
        signup_url="https://aistudio.google.com/apikey",
    ),
    "huggingface": ProviderSpec(
        id="huggingface",
        name="Hugging Face Router (Free Tier)",
        base_url="https://router.huggingface.co/v1",
        default_model="meta-llama/Llama-3.1-8B-Instruct",
        requires_api_key=True,
        free_tier_note="Free monthly inference credits for open-weight models.",
        signup_url="https://huggingface.co/settings/tokens",
    ),
    "ollama": ProviderSpec(
        id="ollama",
        name="Ollama (100% Free Local)",
        base_url="http://localhost:11434/v1",
        default_model="llama3.2",
        requires_api_key=False,
        free_tier_note="Runs locally on your machine with zero API key or cloud cost.",
        signup_url="https://ollama.com",
    ),
    "openai": ProviderSpec(
        id="openai",
        name="OpenAI",
        base_url="https://api.openai.com/v1",
        default_model="gpt-4o-mini",
        requires_api_key=True,
        free_tier_note="Official OpenAI API endpoint (requires funded OpenAI key).",
        signup_url="https://platform.openai.com/api-keys",
    ),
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
    """Raised when the requested LLM provider is missing required credentials."""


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

    # Catch single-word keyboard mashes like 'asdfghjkl' or consonant-only strings
    if len(words) == 1:
        token = words[0]
        if len(token) >= 6 and not re.search(r"[aeiouy]", token, re.IGNORECASE):
            return (
                False,
                "Invalid question: could not recognize a valid word or question.",
            )
        if KEYBOARD_MASH_RE.match(token) and token.lower() not in {"science", "history", "physics", "biology"}:
            # Check vowel-to-consonant sanity for suspicious long single tokens
            vowels = sum(1 for ch in token.lower() if ch in "aeiouy")
            if vowels <= 1 and len(token) >= 7:
                return (
                    False,
                    "Invalid question: input appears to be random characters rather than a question.",
                )

    return True, ""


def resolve_llm_config(
    provider: str | None = None,
    model: str | None = None,
    api_key: str | None = None,
    base_url: str | None = None,
) -> ResolvedLLMConfig:
    """Resolve effective LLM provider settings from request overrides and env vars."""
    selected_provider = (provider or os.getenv("LLM_PROVIDER") or "groq").strip().lower()
    spec = PROVIDERS.get(selected_provider)

    if spec is None and not base_url:
        supported = ", ".join(PROVIDERS.keys())
        raise LLMConfigurationError(
            f"Unsupported LLM provider '{selected_provider}'. Choose one of: {supported}."
        )

    effective_base_url = (
        (base_url or "").strip()
        or (os.getenv("LLM_BASE_URL") or "").strip()
        or (spec.base_url if spec else "")
    )
    effective_model = (
        (model or "").strip()
        or (os.getenv("LLM_MODEL") or "").strip()
        or (spec.default_model if spec else "gpt-4o-mini")
    )
    effective_key = (
        (api_key or "").strip()
        or (os.getenv("LLM_API_KEY") or "").strip()
        or _provider_specific_env_key(selected_provider)
    )

    requires_key = spec.requires_api_key if spec else True
    if requires_key and not effective_key:
        signup = spec.signup_url if spec else "your LLM provider"
        provider_label = spec.name if spec else selected_provider
        raise LLMConfigurationError(
            f"No API key configured for {provider_label}. Set LLM_API_KEY in yaksha-ai-backend/.env "
            f"or paste a free key in Yaksha AI Settings ({signup}), or switch provider to local Ollama."
        )

    return ResolvedLLMConfig(
        provider=selected_provider,
        base_url=effective_base_url,
        model=effective_model,
        api_key=effective_key or "ollama",
    )


def _provider_specific_env_key(provider: str) -> str:
    env_map = {
        "groq": "GROQ_API_KEY",
        "openrouter": "OPENROUTER_API_KEY",
        "gemini": "GEMINI_API_KEY",
        "huggingface": "HF_TOKEN",
        "openai": "OPENAI_API_KEY",
    }
    var_name = env_map.get(provider)
    return (os.getenv(var_name) or "").strip() if var_name else ""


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

    # Fallback if a free model replies in plain prose instead of JSON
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
    """Use an OpenAI-compatible LLM to evaluate the question against retrieved passages."""
    context_block = _build_context_block(results)
    user_message = (
        f"Document Title: {doc_title}\n\n"
        f"Context Passages:\n{context_block}\n\n"
        f"User Question: {question}"
    )

    try:
        factory = client_factory or OpenAI
        client = factory(base_url=config.base_url, api_key=config.api_key)
        completion = client.chat.completions.create(
            model=config.model,
            temperature=0.0,
            max_tokens=700,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message},
            ],
        )
    except Exception as exc:
        raise LLMUpstreamError(
            f"Failed to query {config.provider} ({config.model}): {exc}"
        ) from exc

    raw_content = ""
    if completion.choices and completion.choices[0].message:
        raw_content = completion.choices[0].message.content or ""

    if not raw_content.strip():
        return QAResult(
            status="not_found",
            found=False,
            answer="Not found in the provided text (the model returned an empty response).",
            reason="Empty response from LLM.",
            cited_passages=[],
            provider=config.provider,
            model=config.model,
        )

    return _parse_llm_response(
        raw_content=raw_content,
        max_passages=len(results),
        provider=config.provider,
        model=config.model,
    )
