# Deploying on Vercel (free plan)

Two Vercel projects build from this repository:

| Project | Root directory | What it runs |
|---|---|---|
| `neuromedica-app` | `/` | Next.js frontend, sign-in, prescription scan |
| `neuromedica-api` | `/backend` | FastAPI: chat/RAG, symptoms, ECG, chest X-ray |

Merging to `main` redeploys both.

## Why the backend looks different from the Docker image

The free plan gives a function 2 GB of memory. PyTorch, TensorFlow and
sentence-transformers together need more, so the same trained models are served as
ONNX (`MODEL_RUNTIME=onnx`). Without that variable nothing changes: Docker and local
development still use PyTorch/TensorFlow and `requirements.txt`.

`backend/scripts/fetch_models.py` downloads the models and the search index from the
`models-v1` GitHub release during the build and checks their SHA-256.

The search index is an embedded Qdrant folder, so no Qdrant Cloud cluster is needed.
It is read-only in production. To refresh it, run `scripts/build_corpus.py`, publish a
new release archive, and update `URL` and `SHA256` in `fetch_models.py`.

## Environment variables

`neuromedica-app`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
`NEXT_PUBLIC_CHAT_API_URL` (the API project's URL), `GROQ_API_KEY`, and optionally
`ANTHROPIC_API_KEY`, `NEXT_PUBLIC_GOOGLE_LOGIN=true`.

`neuromedica-api`: `MODEL_RUNTIME=onnx`, `QDRANT_LOCAL_PATH=onnx_models/corpus`,
`PRELOAD_MODELS=false`, `VERCEL_SUPPORT_LARGE_FUNCTIONS=1` (the package is about 1 GB),
`MALLOC_ARENA_MAX=2` (keeps memory under the limit), `GROQ_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
`ALLOWED_ORIGINS`, and optionally `ANTHROPIC_API_KEY`, `GROQ_MODELS`.

## Limits worth knowing

- Groq's free tier allows 8,000 tokens a minute and 100 requests a day per model. The
  backend tries three models in turn (`app/generation/groq_chat.py`). Setting
  `ANTHROPIC_API_KEY` switches evidence-based answers to Claude (paid).
- The first request after an idle period loads the models and is slower.
- Request bodies are limited to 4.5 MB; the frontend shrinks larger images.
- Supabase pauses free projects after a week without activity. A daily cron
  (`/api/keepalive`) prevents that.
