"""Pure-Python text chunker and BM25 + phrase hybrid retriever for Yaksha AI."""

from __future__ import annotations

import math
import re
from collections import Counter
from dataclasses import dataclass

PAGE_MARKER_RE = re.compile(r"\[Page\s+(\d+)\]")
TOKEN_RE = re.compile(r"[a-z0-9]+")

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "been", "being", "by", "can",
    "could", "did", "do", "does", "for", "from", "had", "has", "have", "he",
    "her", "here", "hers", "him", "his", "how", "i", "if", "in", "into", "is",
    "it", "its", "may", "me", "might", "more", "most", "my", "no", "not", "of",
    "on", "or", "our", "out", "over", "she", "should", "so", "some", "such",
    "than", "that", "the", "their", "them", "then", "there", "these", "they",
    "this", "those", "to", "too", "under", "up", "very", "was", "we", "were",
    "what", "when", "where", "which", "who", "whom", "why", "will", "with",
    "would", "you", "your",
}


@dataclass(frozen=True)
class DocumentChunk:
    """A single searchable passage sliced from the source document."""

    chunk_id: int
    text: str
    page_hint: int | None
    char_start: int
    char_end: int
    word_count: int


@dataclass(frozen=True)
class SearchResult:
    """A ranked passage retrieved for a user question."""

    chunk: DocumentChunk
    score: float
    matched_terms: list[str]


def tokenize(text: str, remove_stopwords: bool = True) -> list[str]:
    """Normalize and tokenize text into lowercase alphanumeric terms."""
    tokens = TOKEN_RE.findall(text.lower())
    if not remove_stopwords:
        return tokens
    filtered = [tok for tok in tokens if tok not in STOPWORDS and len(tok) > 1]
    return filtered if filtered else tokens


def _find_split_point(text: str, start: int, target_end: int) -> int:
    """Prefer splitting on paragraph, sentence, or word boundaries."""
    if target_end >= len(text):
        return len(text)

    window_start = max(start + int((target_end - start) * 0.55), start + 1)
    snippet = text[window_start:target_end]

    for sep in ("\n\n", "\n", ". ", "? ", "! ", "; ", ", ", " "):
        pos = snippet.rfind(sep)
        if pos != -1:
            return window_start + pos + len(sep)
    return target_end


def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 180) -> list[DocumentChunk]:
    """Split document text into overlapping chunks while tracking page hints."""
    cleaned = re.sub(r"\r\n?", "\n", text).strip()
    if not cleaned:
        return []

    chunks: list[DocumentChunk] = []
    cursor = 0
    latest_page: int | None = None
    chunk_id = 1

    while cursor < len(cleaned):
        target_end = min(cursor + chunk_size, len(cleaned))
        end = _find_split_point(cleaned, cursor, target_end)
        if end <= cursor:
            end = target_end

        passage = cleaned[cursor:end].strip()
        if passage:
            page_matches = PAGE_MARKER_RE.findall(passage)
            if page_matches:
                latest_page = int(page_matches[0])

            chunks.append(
                DocumentChunk(
                    chunk_id=chunk_id,
                    text=passage,
                    page_hint=latest_page,
                    char_start=cursor,
                    char_end=end,
                    word_count=len(passage.split()),
                )
            )
            chunk_id += 1

            # Advance page state if later markers appeared inside this chunk
            if page_matches:
                latest_page = int(page_matches[-1])

        if end >= len(cleaned):
            break

        next_cursor = max(end - overlap, cursor + 1)
        if next_cursor <= cursor:
            next_cursor = end
        cursor = next_cursor

    return chunks


class DocumentIndex:
    """BM25 + phrase-boosted index over a single document's chunks."""

    def __init__(self, chunks: list[DocumentChunk]) -> None:
        self.chunks = chunks
        self._chunk_tokens: list[list[str]] = [tokenize(c.text) for c in chunks]
        self._chunk_tf: list[Counter[str]] = [Counter(toks) for toks in self._chunk_tokens]
        self._doc_freq: Counter[str] = Counter()
        for tf in self._chunk_tf:
            for term in tf:
                self._doc_freq[term] += 1

        total_len = sum(len(t) for t in self._chunk_tokens)
        self._avg_len = (total_len / len(chunks)) if chunks else 1.0

    def search(self, query: str, top_k: int = 5) -> list[SearchResult]:
        """Rank chunks by BM25 relevance plus bigram and exact-phrase match boost."""
        if not self.chunks:
            return []

        query_terms = tokenize(query, remove_stopwords=True)
        raw_terms = tokenize(query, remove_stopwords=False)
        if not query_terms and not raw_terms:
            return []

        unique_q = list(dict.fromkeys(query_terms))
        bigrams = [f"{raw_terms[i]} {raw_terms[i + 1]}" for i in range(len(raw_terms) - 1)]
        num_docs = len(self.chunks)
        k1 = 1.5
        b = 0.75

        scored: list[SearchResult] = []
        for idx, chunk in enumerate(self.chunks):
            tf_map = self._chunk_tf[idx]
            doc_len = max(len(self._chunk_tokens[idx]), 1)
            score = 0.0
            matched: list[str] = []

            for term in unique_q:
                tf = tf_map.get(term, 0)
                if tf == 0:
                    continue
                matched.append(term)
                df = self._doc_freq[term]
                idf = math.log(1.0 + (num_docs - df + 0.5) / (df + 0.5))
                denom = tf + k1 * (1.0 - b + b * (doc_len / self._avg_len))
                score += idf * ((tf * (k1 + 1.0)) / denom)

            lowered_chunk = chunk.text.lower()
            for bg in bigrams:
                if bg in lowered_chunk:
                    score += 1.25

            # Bonus if a multi-word core phrase from the question appears verbatim
            if len(unique_q) >= 2:
                phrase = " ".join(unique_q[:4])
                if phrase in lowered_chunk:
                    score += 2.0

            if score > 0:
                scored.append(SearchResult(chunk=chunk, score=round(score, 4), matched_terms=matched))

        scored.sort(key=lambda item: item.score, reverse=True)
        if scored:
            return scored[:top_k]

        # If no specific keyword overlapped (e.g., high-level overview question like
        # "What is this book about?"), provide the opening chunks with score=0.0 so the
        # LLM can verify whether the question is answerable from the text or not found.
        return [
            SearchResult(chunk=chunk, score=0.0, matched_terms=[])
            for chunk in self.chunks[: min(top_k, 3)]
        ]
