"""Model fallback for Groq's per-model free-tier limits."""

from types import SimpleNamespace

import groq
import httpx
import pytest

from app.generation.groq_chat import create_completion, groq_models


def _error(status: int, message: str = "nope") -> groq.APIStatusError:
    response = httpx.Response(status, request=httpx.Request("POST", "http://groq"))
    return groq.APIStatusError(message, response=response, body=None)


def _client(outcomes: list):
    calls = []

    def create(**kwargs):
        calls.append(kwargs["model"])
        outcome = outcomes[len(calls) - 1]
        if isinstance(outcome, Exception):
            raise outcome
        return outcome

    completions = SimpleNamespace(create=create)
    return SimpleNamespace(chat=SimpleNamespace(completions=completions)), calls


@pytest.mark.parametrize("status", [404, 413, 429, 503])
def test_falls_through_to_next_model(status):
    client, calls = _client([_error(status), "ok"])
    assert create_completion(client, []) == "ok"
    assert calls == groq_models()[:2]


def test_bad_request_is_not_retried():
    client, calls = _client([_error(401), "ok"])
    with pytest.raises(groq.APIStatusError):
        create_completion(client, [])
    assert len(calls) == 1


def test_last_model_error_propagates():
    client, calls = _client([_error(429)] * len(groq_models()))
    with pytest.raises(groq.APIStatusError):
        create_completion(client, [])
    assert calls == groq_models()


def test_models_can_be_overridden(monkeypatch):
    monkeypatch.setenv("GROQ_MODELS", "a, b")
    assert groq_models() == ["a", "b"]
