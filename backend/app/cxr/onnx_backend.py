"""Torch-free chest X-ray inference and Grad-CAM.

The exported DenseNet also returns its last feature maps, so Grad-CAM's gradient
can be computed in closed form through the small classification head
(global average pool -> linear -> ReLU -> linear) without autograd.
"""

from __future__ import annotations

import numpy as np
from PIL import Image

from app.core.onnx_runtime import get_session, model_dir

IMAGE_SIZE = 320
_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)


def _preprocess(image: Image.Image) -> np.ndarray:
    resized = image.resize((IMAGE_SIZE, IMAGE_SIZE), Image.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    return ((arr - _MEAN) / _STD).transpose(2, 0, 1)[None]


def _sigmoid(x: np.ndarray) -> np.ndarray:
    return 1.0 / (1.0 + np.exp(-x))


def _run(image: Image.Image) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    session = get_session("cxr_densenet.onnx")
    logits, binary, features = session.run(None, {"image": _preprocess(image)})
    return logits[0], binary.reshape(-1), features[0]


def predict_probabilities(image: Image.Image) -> tuple[list[float], float]:
    logits, binary, _ = _run(image)
    return _sigmoid(logits).tolist(), float(_sigmoid(binary)[0])


def grad_cam(image: Image.Image) -> tuple[int, float, np.ndarray]:
    """Return (class index, probability, IMAGE_SIZE x IMAGE_SIZE raw CAM)."""
    logits, _, features = _run(image)
    target = int(np.argmax(logits))

    with np.load(model_dir() / "cxr_head.npz") as head:
        w1, b1, w2 = head["w1"], head["b1"], head["w2"]
    # DenseNet applies an in-place ReLU to the hooked activations, so the torch
    # implementation sees the rectified maps; mirror that here.
    acts = np.maximum(features, 0.0)
    hidden = w1 @ acts.mean(axis=(1, 2)) + b1
    grad = (w2[target] * (hidden > 0)) @ w1  # constant factor 1/(h*w) dropped
    weights = grad * (features > 0).mean(axis=(1, 2))
    cam = np.maximum((weights[:, None, None] * acts).sum(axis=0), 0.0)
    # Remove the arbitrary scale before resizing; the caller min-max normalises.
    cam = (cam / (cam.max() + 1e-12)).astype(np.float32)
    return target, float(_sigmoid(logits[target])), _upsample(cam)


def _upsample(cam: np.ndarray) -> np.ndarray:
    """Bilinear resize matching F.interpolate(align_corners=False)."""

    def axis(n: int):
        pos = np.clip((np.arange(IMAGE_SIZE) + 0.5) * n / IMAGE_SIZE - 0.5, 0, n - 1)
        low = np.floor(pos).astype(int)
        return low, np.minimum(low + 1, n - 1), (pos - low).astype(np.float32)

    y0, y1, fy = axis(cam.shape[0])
    x0, x1, fx = axis(cam.shape[1])
    top = cam[y0][:, x0] * (1 - fx) + cam[y0][:, x1] * fx
    bottom = cam[y1][:, x0] * (1 - fx) + cam[y1][:, x1] * fx
    return top * (1 - fy)[:, None] + bottom * fy[:, None]
