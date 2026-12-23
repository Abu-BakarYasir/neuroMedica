"""Routes that write to the vector store or run models need a signed-in user."""

import pytest
from fastapi.testclient import TestClient


@pytest.mark.parametrize(
    "method,path",
    [
        ("post", "/api/ingestion/ingest"),
        ("post", "/api/ingestion/openfda"),
        ("get", "/api/ingestion/status"),
        ("post", "/api/retrieval/search"),
        ("post", "/api/retrieval/rebuild-index"),
        ("post", "/api/reranking/search"),
    ],
)
def test_anonymous_requests_are_rejected(method, path):
    from app.main import app

    app.dependency_overrides.clear()
    response = getattr(TestClient(app), method)(path)
    assert response.status_code in (401, 403)
