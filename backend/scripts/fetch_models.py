"""Download the ONNX models and search index into backend/onnx_models.

Runs during the Vercel build. The archive is a GitHub release asset because it is
far larger than git allows; its checksum is pinned so a changed or truncated
download fails the build instead of shipping.
"""

from __future__ import annotations

import hashlib
import tarfile
import tempfile
import urllib.request
from pathlib import Path

URL = (
    "https://github.com/Abu-BakarYasir/neuroMedica/releases/download/"
    "models-v1/neuromedica-models-v1.tar.gz"
)
SHA256 = "874e7093f353eb8c1d7d8b8440106fa656d4c65a02d41fe12996804f93c23b0c"
TARGET = Path(__file__).resolve().parents[1] / "onnx_models"


def main() -> None:
    marker = TARGET / ".sha256"
    if marker.is_file() and marker.read_text() == SHA256:
        print("Models already present")
        return
    digest = hashlib.sha256()
    with tempfile.TemporaryFile() as archive:
        with urllib.request.urlopen(URL, timeout=120) as response:
            while block := response.read(1 << 20):
                digest.update(block)
                archive.write(block)
        if digest.hexdigest() != SHA256:
            raise SystemExit(f"Checksum mismatch: got {digest.hexdigest()}")
        archive.seek(0)
        TARGET.mkdir(exist_ok=True)
        with tarfile.open(fileobj=archive) as tar:
            tar.extractall(TARGET, filter="data")
    marker.write_text(SHA256)
    print(f"Models ready in {TARGET}")


if __name__ == "__main__":
    main()
