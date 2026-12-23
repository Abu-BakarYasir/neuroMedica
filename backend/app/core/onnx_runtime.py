"""Lightweight ONNX inference used when PyTorch/TensorFlow aren't installed.

Serverless hosts (Vercel) cap memory at 2 GB, which the torch + tensorflow +
sentence-transformers stack exceeds. Set ``MODEL_RUNTIME=onnx`` to serve the same
trained models through onnxruntime instead. The artifacts live in
``ONNX_MODEL_DIR`` (default ``backend/onnx_models``); see
``scripts/fetch_models.py`` and ``docs/DEPLOY_VERCEL.md``.
"""

from __future__ import annotations

import ctypes
import os
import threading
from pathlib import Path
from typing import Any, Sequence

import numpy as np

_BACKEND_ROOT = Path(__file__).resolve().parents[2]
_LOCK = threading.Lock()
_RERANK_LOCK = threading.Lock()
_SESSIONS: dict[str, Any] = {}


def onnx_enabled() -> bool:
    return os.environ.get("MODEL_RUNTIME", "").strip().lower() == "onnx"


def model_dir() -> Path:
    override = os.environ.get("ONNX_MODEL_DIR")
    return Path(override) if override else _BACKEND_ROOT / "onnx_models"


def release_free_memory() -> None:
    """Hand freed heap pages back to the OS (glibc keeps them by default).

    Loading a model or the search index briefly needs about twice its final size;
    without this that peak counts against the 2 GB limit forever.
    """
    try:
        ctypes.CDLL("libc.so.6").malloc_trim(0)
    except (OSError, AttributeError):
        pass  # not glibc


def get_session(filename: str) -> Any:
    """Return a cached InferenceSession, loading it on first use."""
    with _LOCK:
        if filename not in _SESSIONS:
            path = model_dir() / filename
            if not path.is_file():
                raise FileNotFoundError(f"ONNX model not found at {path}")
            import onnxruntime as ort

            options = ort.SessionOptions()
            # Trades a little speed for much lower peak memory.
            options.enable_cpu_mem_arena = False
            options.enable_mem_pattern = False
            _SESSIONS[filename] = ort.InferenceSession(
                str(path), options, providers=["CPUExecutionProvider"]
            )
            release_free_memory()
        return _SESSIONS[filename]


class _TextModel:
    def __init__(self, name: str, max_length: int):
        from tokenizers import Tokenizer

        folder = model_dir() / name
        self._session = get_session(f"{name}/model.onnx")
        self._inputs = {i.name for i in self._session.get_inputs()}
        self._tokenizer = Tokenizer.from_file(str(folder / "tokenizer.json"))
        self._tokenizer.enable_truncation(max_length=max_length)
        self._tokenizer.no_padding()
        self._pad_id = next(
            (
                self._tokenizer.token_to_id(t)
                for t in ("[PAD]", "<pad>")
                if self._tokenizer.token_to_id(t) is not None
            ),
            0,
        )

    def _batches(self, items: Sequence[Any], batch_size: int):
        """Yield (original indices, output, attention mask), longest first so
        each batch carries as little padding as possible."""
        encoded = self._tokenizer.encode_batch(list(items))
        order = sorted(range(len(encoded)), key=lambda i: -len(encoded[i].ids))
        for start in range(0, len(order), batch_size):
            idx = order[start : start + batch_size]
            width = len(encoded[idx[0]].ids)
            ids = np.full((len(idx), width), self._pad_id, dtype=np.int64)
            mask = np.zeros_like(ids)
            types = np.zeros_like(ids)
            for row, i in enumerate(idx):
                n = len(encoded[i].ids)
                ids[row, :n] = encoded[i].ids
                mask[row, :n] = 1
                types[row, :n] = encoded[i].type_ids
            feed = {"input_ids": ids, "attention_mask": mask, "token_type_ids": types}
            out = self._session.run(
                None, {k: v for k, v in feed.items() if k in self._inputs}
            )[0]
            yield idx, out, mask


class OnnxSentenceEncoder(_TextModel):
    """Drop-in for the SentenceTransformer calls PubMedBERTEmbedder makes."""

    # Matches sentence_bert_config.json of S-PubMedBert-MS-MARCO.
    MAX_LENGTH = 350
    DIMENSION = 768

    def __init__(self):
        super().__init__("embedder", self.MAX_LENGTH)

    def get_sentence_embedding_dimension(self) -> int:
        return self.DIMENSION

    def encode(
        self,
        sentences: str | Sequence[str],
        batch_size: int = 32,
        show_progress_bar: bool = False,
        normalize_embeddings: bool = False,
    ) -> np.ndarray:
        single = isinstance(sentences, str)
        items = [sentences] if single else list(sentences)
        result = np.zeros((len(items), self.DIMENSION), dtype=np.float32)
        for idx, hidden, mask in self._batches(items, batch_size):
            weights = mask[..., None].astype(np.float32)
            pooled = (hidden * weights).sum(axis=1) / weights.sum(axis=1)
            if normalize_embeddings:
                pooled /= np.linalg.norm(pooled, axis=1, keepdims=True) + 1e-12
            result[idx] = pooled
        return result[0] if single else result


class OnnxCrossEncoder(_TextModel):
    """Drop-in for CrossEncoder.predict (single label, sigmoid output)."""

    def __init__(self, max_length: int = 512):
        super().__init__("reranker", max_length)

    def predict(
        self,
        pairs: Sequence[Sequence[str]],
        batch_size: int = 32,
        show_progress_bar: bool = False,
    ) -> np.ndarray:
        scores = np.zeros(len(pairs), dtype=np.float32)
        # Small batches keep peak memory inside the serverless limit.
        # One request at a time: concurrent scoring would multiply the peak.
        with _RERANK_LOCK:
            for idx, logits, _ in self._batches(
                [tuple(p) for p in pairs], min(batch_size, 2)
            ):
                scores[idx] = 1.0 / (1.0 + np.exp(-logits.reshape(-1)))
        return scores


class OnnxEcgModel:
    """Drop-in for the Keras PTB-XL model's ``predict``."""

    def __init__(self):
        self._session = get_session("ptbxl_12lead.onnx")
        self._input = self._session.get_inputs()[0].name

    def predict(self, batch: np.ndarray, verbose: int = 0) -> np.ndarray:
        return self._session.run(
            None, {self._input: np.asarray(batch, dtype=np.float32)}
        )[0]
