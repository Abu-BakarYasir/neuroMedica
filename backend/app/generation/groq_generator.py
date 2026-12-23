"""Groq-based generator as fallback when Anthropic API key is not available.

Uses open models hosted by Groq for RAG generation with the same citation
formatting and safety guardrails as the Claude generator.
"""

import logging
from typing import AsyncIterator, Optional

from groq import Groq

from app.generation.groq_chat import create_completion, stream_text

from app.reranking.models import RerankResult
from app.generation.models import Citation, GenerationResult
from app.generation.claude_generator import (
    DIFFERENTIAL_PROMPT,
    INTENT_PROMPTS,
    NO_CONTEXT_PROMPT,
    _CONFIDENCE_INSTRUCTIONS,
    _SOURCE_TAGS,
    _default_url_for,
    parse_differential_payload,
)

logger = logging.getLogger(__name__)

# Keeps prompt + answer under the free tier's 8,000 tokens per minute.
_MAX_SOURCE_CHARS = 16_000
_MAX_HISTORY_CHARS = 800


class GroqGenerator:
    """Generates grounded answers using Groq with citation formatting."""

    def __init__(
        self,
        api_key: str,
        max_tokens: int = 2048,
    ):
        self.max_tokens = max_tokens
        self._client = Groq(api_key=api_key, max_retries=0)

    def _build_messages(
        self,
        query: str,
        context_chunks: list[RerankResult],
        citations: list[Citation],
        confidence: str,
        conversation_history: Optional[list[dict]],
        query_intent: str,
    ) -> list[dict]:
        if context_chunks:
            system = INTENT_PROMPTS.get(query_intent, INTENT_PROMPTS["general"])
            user_message = self._build_context_message(
                query, context_chunks, citations, confidence
            )
        else:
            user_message = f"User question: {query}"
            system = NO_CONTEXT_PROMPT

        messages = [{"role": "system", "content": system}]
        for turn in (conversation_history or [])[-6:]:
            messages.append({**turn, "content": turn["content"][:_MAX_HISTORY_CHARS]})
        messages.append({"role": "user", "content": user_message})
        logger.info(
            "Generating answer via Groq (context_chunks=%d, confidence=%s, intent=%s)",
            len(context_chunks), confidence, query_intent,
        )
        return messages

    def generate(
        self,
        query: str,
        context_chunks: list[RerankResult],
        confidence: str = "medium",
        conversation_history: Optional[list[dict]] = None,
        query_intent: str = "general",
    ) -> GenerationResult:
        """Generate a grounded answer with citations from retrieved context."""
        citations = self._build_citations(context_chunks)
        response = create_completion(
            self._client,
            self._build_messages(
                query, context_chunks, citations, confidence,
                conversation_history, query_intent,
            ),
            max_tokens=self.max_tokens,
            temperature=0.3,
        )
        return GenerationResult(
            answer=response.choices[0].message.content or "",
            citations=citations,
            query=query,
            confidence=confidence,
        )

    async def stream_generate(
        self,
        query: str,
        context_chunks: list[RerankResult],
        confidence: str = "medium",
        conversation_history: Optional[list[dict]] = None,
        query_intent: str = "general",
    ) -> AsyncIterator[str]:
        """Stream the answer text as it's generated. Yields raw text deltas."""
        messages = self._build_messages(
            query, context_chunks, self._build_citations(context_chunks),
            confidence, conversation_history, query_intent,
        )
        for text in stream_text(
            self._client, messages, max_tokens=self.max_tokens, temperature=0.3
        ):
            yield text

    def generate_differential(
        self,
        symptoms: str,
        context_chunks: list[RerankResult],
        citations: list[Citation],
        confidence: str = "medium",
    ) -> dict:
        """Structured differential diagnosis, same payload as ClaudeGenerator."""
        query = (
            f"Patient presents with: {symptoms}. "
            "Provide a differential diagnosis grounded in the sources."
        )
        response = create_completion(
            self._client,
            [
                {"role": "system", "content": DIFFERENTIAL_PROMPT},
                {
                    "role": "user",
                    "content": self._build_context_message(
                        query, context_chunks, citations, confidence
                    ),
                },
            ],
            max_tokens=self.max_tokens,
            temperature=0.2,
        )
        return parse_differential_payload(response.choices[0].message.content or "")

    def _build_citations(self, chunks: list[RerankResult]) -> list[Citation]:
        """Build citation objects from context chunks (source-aware)."""
        citations = []
        seen: set[tuple[str, str]] = set()

        for chunk in chunks:
            key = (chunk.source_type, chunk.pmid)
            if key in seen:
                continue
            seen.add(key)

            citations.append(Citation(
                index=len(citations) + 1,
                pmid=chunk.pmid,
                source_type=chunk.source_type,
                title=chunk.metadata.get("title", ""),
                text_excerpt=chunk.text[:200],
                journal=chunk.metadata.get("journal", "") or chunk.metadata.get("manufacturer", ""),
                doi=chunk.metadata.get("doi"),
                url=chunk.url or _default_url_for(chunk.source_type, chunk.pmid),
            ))

        return citations

    def _build_context_message(
        self,
        query: str,
        chunks: list[RerankResult],
        citations: list[Citation],
        confidence: str = "medium",
    ) -> str:
        """Build the user message with numbered source documents and confidence context."""
        cite_map = {(c.source_type, c.pmid): c.index for c in citations}

        chars_per_chunk = _MAX_SOURCE_CHARS // max(len(chunks), 1)

        source_blocks = []
        for chunk in chunks:
            cite_num = cite_map.get((chunk.source_type, chunk.pmid), "?")
            if chunk.rerank_score > 0.7:
                relevance_tag = "HIGHLY RELEVANT"
            elif chunk.rerank_score > 0.3:
                relevance_tag = "MODERATELY RELEVANT"
            else:
                relevance_tag = "TANGENTIALLY RELEVANT"

            source_label = _SOURCE_TAGS.get(chunk.source_type, "Source")
            source_blocks.append(
                f"[Source {cite_num}] ({source_label}: {chunk.pmid}, "
                f"Section: {chunk.section}, Relevance: {relevance_tag})\n"
                f"{chunk.text[:chars_per_chunk]}"
            )

        sources_text = "\n\n---\n\n".join(source_blocks)

        confidence_note = _CONFIDENCE_INSTRUCTIONS.get(
            confidence, _CONFIDENCE_INSTRUCTIONS["medium"]
        )

        return (
            f"RETRIEVAL CONFIDENCE: {confidence.upper()}\n"
            f"{confidence_note}\n\n"
            f"SOURCES:\n{sources_text}\n\n"
            f"---\n\n"
            f"QUESTION: {query}"
        )
