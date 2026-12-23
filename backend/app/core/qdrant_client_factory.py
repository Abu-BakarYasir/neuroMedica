"""Shared Qdrant client settings for stable local dev and corporate proxy environments."""

from __future__ import annotations

import os
import shutil
import tempfile
from typing import Optional

from qdrant_client import QdrantClient

# Singleton client instance — avoids recreating connections per request
_qdrant_client: Optional[QdrantClient] = None
_qdrant_key: Optional[tuple] = None


def _writable(path: str) -> str:
    """Embedded Qdrant needs to create a lock file, so on a read-only deployment
    (Vercel mounts the bundle read-only) work from a copy in the temp directory."""
    if os.access(path, os.W_OK):
        return path
    copy = os.path.join(tempfile.gettempdir(), "qdrant_local")
    if not os.path.isdir(copy):
        staging = tempfile.mkdtemp(prefix="qdrant_")
        # copyfile, not copy2: the bundle's read-only modes must not carry over.
        shutil.copytree(path, staging, copy_function=shutil.copyfile, dirs_exist_ok=True)
        for folder, _, _ in os.walk(staging):
            os.chmod(folder, 0o700)
        os.rename(staging, copy)
    return copy


def make_qdrant_client(
    url: str,
    api_key: Optional[str] = None,
    *,
    timeout: int = 120,
) -> QdrantClient:
    """Build QdrantClient with stable defaults.

    Uses **REST on port 6333** by default. Many local Docker setups only publish ``6333``;
    gRPC on **6334** is opt-in via ``QDRANT_PREFER_GRPC=1`` (publish ``-p 6334:6334`` too).

    Set ``QDRANT_PREFER_GRPC=1`` if corporate HTTP proxies break localhost REST (WinError 10054).
    """
    # Embedded on-disk mode: when QDRANT_LOCAL_PATH is set, run Qdrant in-process
    # (no server / Docker needed). Useful for local dev when the hosted cluster
    # is unavailable. The URL/api_key are ignored in this mode.
    local_path = os.environ.get("QDRANT_LOCAL_PATH", "").strip()
    if local_path:
        return QdrantClient(path=_writable(local_path))

    prefer_grpc = False
    env_grpc = os.environ.get("QDRANT_PREFER_GRPC", "").strip().lower()
    if env_grpc in ("1", "true", "yes"):
        prefer_grpc = True

    return QdrantClient(
        url=url,
        api_key=api_key,
        check_compatibility=False,
        timeout=timeout,
        prefer_grpc=prefer_grpc,
    )


def get_qdrant_client(
    url: str,
    api_key: Optional[str] = None,
    *,
    timeout: int = 120,
) -> QdrantClient:
    """Return a singleton QdrantClient, creating it if necessary.

    Reuses the same connection across the application lifetime to avoid
    per-request connection overhead.
    """
    global _qdrant_client, _qdrant_key
    # Embedded (on-disk) mode allows only ONE client per path/process, so ignore
    # timeout/url variations and always reuse the single instance.
    local_path = os.environ.get("QDRANT_LOCAL_PATH", "").strip()
    if local_path:
        if _qdrant_client is None:
            _qdrant_client = make_qdrant_client(url, api_key, timeout=timeout)
            _qdrant_key = ("local", local_path)
        return _qdrant_client

    key = (url, api_key, timeout)
    if _qdrant_client is None or _qdrant_key != key:
        _qdrant_client = make_qdrant_client(url, api_key, timeout=timeout)
        _qdrant_key = key
    return _qdrant_client
