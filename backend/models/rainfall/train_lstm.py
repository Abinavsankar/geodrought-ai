import os
import pandas as pd
import numpy as np

from models.rainfall.lstm_model import RainfallArtifacts, train_and_save

"""
TRAINING NOTE:
This training script expects a CSV like your dataset.
Put it at: data/weather/rainfall_data.csv

Required columns:
Year, Month, Day, Specific Humidity, Relative Humidity, Temperature, Precipitation

This trains a rainfall model on meteo features (not lat/lng).
For map-based inference, we used a synthetic-feature workaround (still workable),
but you can extend it later by adding lat/lng or fetching climate data for a location.
"""

CSV_PATH = os.path.join("..", "data", "weather", "rainfall_data.csv")

SAVE_DIR = os.path.join("models", "saved_models")
ARTIFACTS = RainfallArtifacts(
    model_path=os.path.join(SAVE_DIR, "rainfall_model.h5"),
    x_scaler_path=os.path.join(SAVE_DIR, "rainfall_x_scaler.pkl"),
    y_scaler_path=os.path.join(SAVE_DIR, "rainfall_y_scaler.pkl"),
)

def main():
    if not os.path.exists(CSV_PATH):
        raise FileNotFoundError(
            f"Missing dataset at {CSV_PATH}. Create data/weather/rainfall_data.csv"
        )

    df = pd.read_csv(CSV_PATH).dropna()

    # Features from your dataset
    X = df[["Specific Humidity", "Relative Humidity", "Temperature"]].values.astype(float)
    y = df["Precipitation"].values.astype(float)

    # Train and save
    train_and_save(
        X_raw=X,
        y_raw=y,
        artifacts=ARTIFACTS,
        window=10,
        epochs=25,
        batch_size=32
    )

    print("✅ Rainfall model trained and saved to:", ARTIFACTS.model_path)

if __name__ == "__main__":
    main()
