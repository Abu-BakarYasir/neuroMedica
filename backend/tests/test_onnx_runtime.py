"""ONNX serving path: runtime selection and Grad-CAM post-processing."""

import numpy as np
import pytest

from app.core import onnx_runtime
from app.cxr.onnx_backend import IMAGE_SIZE, _upsample


def test_runtime_is_opt_in(monkeypatch):
    monkeypatch.delenv("MODEL_RUNTIME", raising=False)
    assert not onnx_runtime.onnx_enabled()
    monkeypatch.setenv("MODEL_RUNTIME", "ONNX")
    assert onnx_runtime.onnx_enabled()


def test_missing_model_raises_file_not_found(monkeypatch, tmp_path):
    """The API routes turn FileNotFoundError into a clean 503."""
    monkeypatch.setenv("ONNX_MODEL_DIR", str(tmp_path))
    with pytest.raises(FileNotFoundError):
        onnx_runtime.get_session("missing.onnx")


def test_upsample_matches_torch_interpolate():
    torch = pytest.importorskip("torch")
    cam = np.random.default_rng(0).random((10, 10), dtype=np.float32)
    expected = torch.nn.functional.interpolate(
        torch.from_numpy(cam)[None, None],
        size=(IMAGE_SIZE, IMAGE_SIZE),
        mode="bilinear",
        align_corners=False,
    )[0, 0].numpy()
    np.testing.assert_allclose(_upsample(cam), expected, atol=1e-5)


def test_qdrant_read_only_path_is_copied(monkeypatch, tmp_path):
    from app.core import qdrant_client_factory as factory

    source = tmp_path / "corpus"
    source.mkdir()
    (source / "meta.json").write_text("{}")
    monkeypatch.setattr(factory.os, "access", lambda *_: False)
    monkeypatch.setattr(factory.tempfile, "gettempdir", lambda: str(tmp_path / "t"))
    monkeypatch.setattr(factory.tempfile, "mkdtemp", lambda prefix: _mkdir(tmp_path / "s"))
    (tmp_path / "t").mkdir()
    copy = factory._writable(str(source))
    assert copy != str(source)
    assert (tmp_path / "t" / "qdrant_local" / "meta.json").read_text() == "{}"


def _mkdir(path):
    path.mkdir()
    return str(path)
