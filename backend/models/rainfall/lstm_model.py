import os
import numpy as np
import joblib
from dataclasses import dataclass
from typing import Optional, Tuple

from tensorflow.keras.models import Sequential, load_model
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.callbacks import EarlyStopping
from sklearn.preprocessing import MinMaxScaler


@dataclass
class RainfallArtifacts:
    model_path: str
    x_scaler_path: str
    y_scaler_path: str


def build_lstm(input_shape: Tuple[int, int]) -> Sequential:
    """
    LSTM regression model for rainfall prediction.
    input_shape = (window, feature_dim)
    """
    model = Sequential([
        LSTM(96, return_sequences=True, input_shape=input_shape),
        Dropout(0.25),
        LSTM(48),
        Dropout(0.20),
        Dense(24, activation="relu"),
        Dense(1)
    ])
    model.compile(optimizer="adam", loss="mse")
    return model


def make_sequences(X: np.ndarray, y: np.ndarray, window: int = 10) -> Tuple[np.ndarray, np.ndarray]:
    Xs, ys = [], []
    for i in range(len(X) - window):
        Xs.append(X[i:i+window])
        ys.append(y[i+window])
    return np.array(Xs), np.array(ys)


def train_and_save(
    X_raw: np.ndarray,
    y_raw: np.ndarray,
    artifacts: RainfallArtifacts,
    window: int = 10,
    epochs: int = 25,
    batch_size: int = 32
) -> None:
    """
    Scales data, builds sequences, trains LSTM, saves model + scalers.
    """
    os.makedirs(os.path.dirname(artifacts.model_path), exist_ok=True)

    x_scaler = MinMaxScaler()
    y_scaler = MinMaxScaler()

    X = x_scaler.fit_transform(X_raw)
    y = y_scaler.fit_transform(y_raw.reshape(-1, 1))

    X_seq, y_seq = make_sequences(X, y, window=window)

    # LSTM expects 3D: (samples, window, features)
    model = build_lstm((X_seq.shape[1], X_seq.shape[2]))

    es = EarlyStopping(monitor="val_loss", patience=4, restore_best_weights=True)

    model.fit(
        X_seq, y_seq,
        validation_split=0.15,
        epochs=epochs,
        batch_size=batch_size,
        callbacks=[es],
        verbose=1
    )

    model.save(artifacts.model_path)
    joblib.dump(x_scaler, artifacts.x_scaler_path)
    joblib.dump(y_scaler, artifacts.y_scaler_path)


def load_artifacts(artifacts: RainfallArtifacts):
    mdl = load_model(artifacts.model_path)
    sx = joblib.load(artifacts.x_scaler_path)
    sy = joblib.load(artifacts.y_scaler_path)
    return mdl, sx, sy


def predict_with_fallback(
    lat: float,
    lng: float,
    month: int,
    artifacts: RainfallArtifacts,
    model_cache: dict
) -> Tuple[float, str]:
    """
    For a REAL system you'd fetch meteo features for that lat/lng (or use gridded climate data).
    For a WORKING demo without external APIs:
      - if trained model exists: use it with simple synthetic features
      - else: heuristic fallback

    Returns: (rainfall_mm, mode_used)
    """
    # Simple synthetic feature vector from location + month
    # (You can replace this later with real meteo inputs)
    f1 = (lat + 90.0) / 180.0
    f2 = (lng + 180.0) / 360.0
    f3 = month / 12.0
    f4 = abs(lat) / 90.0
    f5 = (np.sin((month / 12.0) * 2*np.pi) + 1) / 2

    x_vec = np.array([[f1, f2, f3, f4, f5]], dtype=float)

    if os.path.exists(artifacts.model_path) and os.path.exists(artifacts.x_scaler_path) and os.path.exists(artifacts.y_scaler_path):
        if "model" not in model_cache:
            mdl, sx, sy = load_artifacts(artifacts)
            model_cache["model"] = mdl
            model_cache["sx"] = sx
            model_cache["sy"] = sy

        mdl = model_cache["model"]
        sx = model_cache["sx"]
        sy = model_cache["sy"]

        x_scaled = sx.transform(x_vec)

        # Repeat to create (1, window, features)
        window = 10
        x_seq = np.repeat(x_scaled, window, axis=0).reshape(1, window, x_scaled.shape[1])

        y_pred = mdl.predict(x_seq, verbose=0)
        rainfall = float(sy.inverse_transform(y_pred)[0][0])

        rainfall = max(0.0, rainfall)
        return rainfall, "trained_model"

    # Fallback heuristic: wetter near equator + monsoon-ish months
    base = 20 + (1 - abs(lat) / 90.0) * 60
    seasonal = 25 * (np.sin((month - 6) / 12.0 * 2*np.pi) + 1) / 2
    rainfall = float(max(0.0, base + seasonal - (abs(lng) % 30) * 0.3))
    return rainfall, "heuristic_fallback"
