"""Groq chat calls with model fallback, sized for Groq's free tier.

The free tier limits each model separately (8,000 tokens/minute, 100
requests/day), so a rate-limited or retired model falls through to the next one
instead of failing the user's request.
"""

from __future__ import annotations

import logging
import os
from typing import Any, Iterator

import groq

logger = logging.getLogger(__name__)

DEFAULT_MODELS = "openai/gpt-oss-120b,openai/gpt-oss-20b,qwen/qwen3.8-27b"


def groq_models() -> list[str]:
    raw = os.environ.get("GROQ_MODELS") or DEFAULT_MODELS
    return [m.strip() for m in raw.split(",") if m.strip()]


def _can_fall_through(error: groq.APIStatusError) -> bool:
    """Rate limited (429), too large (413), retired (404) or a Groq outage."""
    if error.status_code in (404, 413, 429) or error.status_code >= 500:
        return True
    return "decommissioned" in str(error)


def _options(model: str) -> dict[str, Any]:
    # Reasoning tokens count against max_tokens and the per-minute budget.
    return {"reasoning_effort": "low"} if model.startswith("openai/gpt-oss") else {}


def create_completion(client: groq.Groq, messages: list[dict], **kwargs: Any) -> Any:
    """chat.completions.create against the first model that accepts the request."""
    models = groq_models()
    for position, model in enumerate(models):
        try:
            return client.chat.completions.create(
                model=model, messages=messages, **_options(model), **kwargs
            )
        except groq.APIStatusError as e:
            if position == len(models) - 1 or not _can_fall_through(e):
                raise
            logger.warning("Groq model %s unavailable (%s); trying next", model, e.status_code)
    raise RuntimeError("GROQ_MODELS is empty")


def stream_text(client: groq.Groq, messages: list[dict], **kwargs: Any) -> Iterator[str]:
    """Yield text deltas from a streamed completion."""
    for chunk in create_completion(client, messages, stream=True, **kwargs):
        if chunk.choices and chunk.choices[0].delta.content:
            yield chunk.choices[0].delta.content
