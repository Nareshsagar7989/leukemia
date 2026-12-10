import base64
import json
from pathlib import Path
from typing import Any

import cv2
import joblib
import numpy as np
from skimage.filters import threshold_otsu
from skimage.measure import label, regionprops
import tensorflow as tf
from tensorflow.keras.applications import EfficientNetB0
from tensorflow.keras.applications.efficientnet import preprocess_input

ML_MODELS_DIR = Path(__file__).resolve().parent.parent / "ml_models"

_stage1_ensemble: Any = None
_stage1_scaler: Any = None
_stage2_model: tf.keras.Model | None = None
_stage2_classes: list[str] = []
_feature_extractor: tf.keras.Model | None = None


def load_models() -> None:
    """Load Stage 1, Stage 2, and EfficientNetB0 feature extractor into memory."""
    global _stage1_ensemble, _stage1_scaler, _stage2_model, _stage2_classes, _feature_extractor

    if _stage1_ensemble is not None:
        return

    _stage1_ensemble = joblib.load(ML_MODELS_DIR / "stage1_ensemble.joblib")
    _stage1_scaler = joblib.load(ML_MODELS_DIR / "stage1_scaler.joblib")
    _stage2_model = tf.keras.models.load_model(ML_MODELS_DIR / "stage2_efficientnetb0.keras")

    with open(ML_MODELS_DIR / "stage2_classes.json", "r", encoding="utf-8") as f:
        _stage2_classes = json.load(f)

    _feature_extractor = EfficientNetB0(
        weights="imagenet",
        include_top=False,
        pooling="avg",
        input_shape=(224, 224, 3),
    )
    _feature_extractor.trainable = False


def extract_16_features(img_rgb: np.ndarray) -> np.ndarray:
    """Extract 16 cytomorphological features from a 224x224 RGB image."""
    gray = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2GRAY)
    thresh = threshold_otsu(gray)
    binary_mask = gray < thresh
    props = regionprops(label(binary_mask), intensity_image=gray)

    if props:
        r = max(props, key=lambda x: x.area)
        area = float(r.area)
        perimeter = float(r.perimeter) if r.perimeter > 0 else 1.0
        circularity = float((4.0 * np.pi * area) / (perimeter ** 2))
        eccentricity = float(r.eccentricity)
        solidity = float(r.solidity)
        major = float(r.axis_major_length)
        minor = float(r.axis_minor_length) if r.axis_minor_length > 0 else 1.0
        aspect = float(major / minor)
    else:
        area = perimeter = circularity = eccentricity = solidity = major = minor = aspect = 0.0

    mean_r, mean_g, mean_b = [float(x) for x in img_rgb.mean(axis=(0, 1))]
    std_r, std_g, std_b = [float(x) for x in img_rgb.std(axis=(0, 1))]
    return np.array(
        [
            area,
            perimeter,
            circularity,
            eccentricity,
            solidity,
            major,
            minor,
            aspect,
            mean_r,
            mean_g,
            mean_b,
            std_r,
            std_g,
            std_b,
            float(gray.mean()),
            float(binary_mask.sum() / binary_mask.size),
        ],
        dtype=np.float32,
    )


def _compute_gradcam_base64(img_rgb: np.ndarray) -> str | None:
    """Generate a Grad-CAM overlay PNG encoded as base64."""
    if _stage2_model is None:
        return None

    try:
        base_layer = _stage2_model.get_layer("efficientnetb0")
        last_conv = base_layer.get_layer("top_conv")
        grad_model = tf.keras.models.Model(
            inputs=base_layer.input,
            outputs=[
                last_conv.output,
                _stage2_model.layers[-1](
                    _stage2_model.layers[-2](_stage2_model.layers[-3](base_layer.output))
                ),
            ],
        )

        preprocessed = preprocess_input(np.expand_dims(img_rgb.astype(np.float32), axis=0))
        with tf.GradientTape() as tape:
            conv_outputs, predictions = grad_model(preprocessed)
            loss = predictions[:, 0]

        grads = tape.gradient(loss, conv_outputs)
        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
        heatmap = tf.squeeze(conv_outputs[0] @ pooled_grads[..., tf.newaxis])
        heatmap = tf.maximum(heatmap, 0) / (tf.math.reduce_max(heatmap) + 1e-8)

        heatmap_resized = cv2.resize(heatmap.numpy(), (224, 224))
        heatmap_color = cv2.applyColorMap(np.uint8(255 * heatmap_resized), cv2.COLORMAP_JET)
        heatmap_color = cv2.cvtColor(heatmap_color, cv2.COLOR_BGR2RGB)
        overlay_rgb = np.uint8(0.6 * img_rgb + 0.4 * heatmap_color)
        overlay_bgr = cv2.cvtColor(overlay_rgb, cv2.COLOR_RGB2BGR)

        ok, encoded = cv2.imencode(".png", overlay_bgr)
        if not ok:
            return None
        return base64.b64encode(encoded.tobytes()).decode("utf-8")
    except Exception:
        return None


def predict_from_bytes(image_bytes: bytes) -> dict[str, Any]:
    """Run Stage 1 + Stage 2 + Grad-CAM on raw uploaded image bytes."""
    if _stage1_ensemble is None or _stage1_scaler is None or _feature_extractor is None:
        raise RuntimeError("ML models are not loaded.")

    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    img_bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img_bgr is None:
        raise ValueError("Invalid or corrupted image file.")

    img_rgb = cv2.cvtColor(cv2.resize(img_bgr, (224, 224)), cv2.COLOR_BGR2RGB)

    deep_feats = _feature_extractor.predict(
        preprocess_input(np.expand_dims(img_rgb.astype(np.float32), axis=0)),
        verbose=0,
    )[0]
    cyto_feats = extract_16_features(img_rgb)
    combined = _stage1_scaler.transform(np.hstack([deep_feats, cyto_feats]).reshape(1, -1))

    stage1_prob = float(_stage1_ensemble.predict_proba(combined)[0, 1])
    is_leukemic = stage1_prob >= 0.5

    result: dict[str, Any] = {
        "stage1_prediction": "Leukemic" if is_leukemic else "Normal",
        "stage1_confidence": round(stage1_prob if is_leukemic else 1.0 - stage1_prob, 4),
        "subtype_prediction": None,
        "subtype_confidence": None,
        "gradcam_base64": None,
    }

    if is_leukemic and _stage2_model is not None and len(_stage2_classes) >= 2:
        sub_prob = float(
            _stage2_model.predict(
                np.expand_dims(img_rgb.astype(np.float32), axis=0),
                verbose=0,
            )[0, 0]
        )
        sub_idx = 1 if sub_prob >= 0.5 else 0
        result["subtype_prediction"] = _stage2_classes[sub_idx]
        result["subtype_confidence"] = round(
            sub_prob if sub_idx == 1 else 1.0 - sub_prob, 4
        )
        result["gradcam_base64"] = _compute_gradcam_base64(img_rgb)

    return result
