"""Build the on-disk Qdrant index that ships with the serverless deployment.

Runs every topic listed in seed_corpus.sh / seed_corpus_2.sh through the normal
ingestion pipelines, into QDRANT_LOCAL_PATH instead of a hosted cluster:

    MODEL_RUNTIME=onnx QDRANT_LOCAL_PATH=./corpus python scripts/build_corpus.py
"""

from __future__ import annotations

import asyncio
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.api.ingestion import _build_generic_pipeline  # noqa: E402
from app.ingestion.openfda_fetcher import OpenFDAFetcher  # noqa: E402
from app.ingestion.pipeline import (  # noqa: E402
    GuidelineIngestionPipeline,
    IngestionPipeline,
    OpenFDAIngestionPipeline,
    RxNormIngestionPipeline,
)
from app.ingestion.pubmed_fetcher import PubMedFetcher  # noqa: E402
from app.ingestion.rxnorm_fetcher import RxNormFetcher  # noqa: E402


def topics(*names: str) -> list[str]:
    """Quoted entries of the given bash arrays across both seed scripts."""
    text = "\n".join((ROOT / f).read_text() for f in ("seed_corpus.sh", "seed_corpus_2.sh"))
    found: list[str] = []
    for name in names:
        for body in re.findall(rf"^{name}=\((.*?)^\)", text, re.S | re.M):
            for line in body.splitlines():
                if not line.strip().startswith("#"):
                    found += re.findall(r'"([^"]+)"', line)
    return found


async def attempt(label: str, run) -> None:
    for wait in (0, 10, 30):
        await asyncio.sleep(wait)
        try:
            result = await run()
            print(f"{label}: {result.chunks_stored} chunks", flush=True)
            return
        except Exception as e:  # noqa: BLE001 — sources rate-limit; retry
            print(f"{label}: {e!r}", flush=True)
    print(f"FAILED {label}", flush=True)


async def main() -> None:
    generic = _build_generic_pipeline()
    pubmed = PubMedFetcher(email="neuromedica@example.com")
    articles = IngestionPipeline(pubmed, generic.chunker, generic.embedder, generic.store)
    guidelines = GuidelineIngestionPipeline(pubmed, generic)
    labels = OpenFDAIngestionPipeline(OpenFDAFetcher(api_key=None), generic)
    concepts = RxNormIngestionPipeline(RxNormFetcher(), generic)

    drugs = topics("OPENFDA_DRUGS", "OPENFDA")
    for q in topics("PUBMED_QUERIES", "NEURO", "GENERAL"):
        await attempt(f"pubmed {q}", lambda: articles.run(q, max_results=25))
    for q in topics("GUIDELINE_QUERIES", "GUIDELINES"):
        await attempt(f"guideline {q}", lambda: guidelines.run(q, max_results=15))
    for d in drugs:
        await attempt(f"openfda {d}", lambda: labels.run(d, max_results=3))
    await attempt("rxnorm", lambda: concepts.run(drugs))
    print("TOTAL", generic.store.get_collection_info()["points_count"], flush=True)


if __name__ == "__main__":
    asyncio.run(main())
