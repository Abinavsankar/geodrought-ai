import os
import numpy as np
from dataclasses import dataclass
from typing import Tuple

from PIL import Image
from tensorflow.keras.models import Sequential, load_model
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, Dropout, BatchNormalization
from tensorflow.keras.callbacks import EarlyStopping


@dataclass
class VisionArtifacts:
    model_path: str


def build_cnn(input_shape: Tuple[int, int, int] = (224, 224, 3)) -> Sequential:
    """
    Binary classifier: drought vs non-drought
    output: sigmoid probability (1 = drought)
    """
    model = Sequential([
        Conv2D(32, (3, 3), activation="relu", input_shape=input_shape),
        BatchNormalization(),
        MaxPooling2D(),

        Conv2D(64, (3, 3), activation="relu"),
        BatchNormalization(),
        MaxPooling2D(),

        Conv2D(128, (3, 3), activation="relu"),
        BatchNormalization(),
        MaxPooling2D(),

        Flatten(),
        Dense(128, activation="relu"),
        Dropout(0.35),
        Dense(1, activation="sigmoid")
    ])
    model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
    return model


def load_image_as_array(path: str, size=(224, 224)) -> np.ndarray:
    img = Image.open(path).convert("RGB").resize(size)
    arr = np.asarray(img).astype("float32") / 255.0
    return arr


def dryness_score_fallback(pil_img: Image.Image) -> float:
    """
    WORKING fallback if you haven't trained CNN yet.
    Computes a simple dryness score from image color:
      - more yellow/brown & less green -> higher dryness score
    Returns score in [0,1] roughly.
    """
    img = pil_img.convert("RGB").resize((224, 224))
    arr = np.asarray(img).astype("float32") / 255.0
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]

    # green-ness
    green = np.clip(g - (r * 0.5 + b * 0.5), 0, 1).mean()

    # yellow/brown proxy
    yellow = np.clip((r + g) / 2 - b, 0, 1).mean()

    score = float(np.clip(0.65 * yellow + 0.35 * (1 - green), 0, 1))
    return score


def predict_image_drought(
    pil_img: Image.Image,
    artifacts: VisionArtifacts,
    cache: dict
):
    """
    Returns: (label, confidence, mode)
    label: "Drought" or "Non-Drought"
    """
    if os.path.exists(artifacts.model_path):
        if "cnn" not in cache:
            cache["cnn"] = load_model(artifacts.model_path)

        mdl = cache["cnn"]

        img = pil_img.convert("RGB").resize((224, 224))
        arr = np.asarray(img).astype("float32") / 255.0
        x = np.expand_dims(arr, axis=0)

        prob = float(mdl.predict(x, verbose=0)[0][0])  # 1 => drought
        label = "Drought" if prob >= 0.5 else "Non-Drought"
        conf = prob if prob >= 0.5 else (1 - prob)
        return label, round(conf, 3), "trained_model"

    # fallback
    score = dryness_score_fallback(pil_img)
    label = "Drought" if score >= 0.55 else "Non-Drought"
    conf = score if score >= 0.55 else (1 - score)
    return label, round(conf, 3), "heuristic_fallback"
