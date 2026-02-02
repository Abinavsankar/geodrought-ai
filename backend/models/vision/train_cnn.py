import os
import numpy as np
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import EarlyStopping

from models.vision.cnn_model import build_cnn, VisionArtifacts

"""
TRAINING NOTE:
Place images in:
data/images/drought/
data/images/non_drought/

This script trains a small CNN and saves:
backend/models/saved_models/drought_cnn.h5
"""

DATA_DIR = os.path.join("..", "data", "images")
SAVE_DIR = os.path.join("models", "saved_models")

ARTIFACTS = VisionArtifacts(
    model_path=os.path.join(SAVE_DIR, "drought_cnn.h5")
)

def main():
    os.makedirs(SAVE_DIR, exist_ok=True)

    if not os.path.exists(DATA_DIR):
        raise FileNotFoundError(f"Missing {DATA_DIR}. Create data/images/drought and data/images/non_drought")

    datagen = ImageDataGenerator(
        rescale=1.0/255.0,
        validation_split=0.2,
        rotation_range=10,
        width_shift_range=0.05,
        height_shift_range=0.05,
        zoom_range=0.1,
        horizontal_flip=True
    )

    train_gen = datagen.flow_from_directory(
        DATA_DIR,
        target_size=(224, 224),
        batch_size=16,
        class_mode="binary",
        subset="training"
    )

    val_gen = datagen.flow_from_directory(
        DATA_DIR,
        target_size=(224, 224),
        batch_size=16,
        class_mode="binary",
        subset="validation"
    )

    model = build_cnn((224, 224, 3))
    es = EarlyStopping(monitor="val_loss", patience=4, restore_best_weights=True)

    model.fit(
        train_gen,
        validation_data=val_gen,
        epochs=15,
        callbacks=[es],
        verbose=1
    )

    model.save(ARTIFACTS.model_path)
    print("✅ CNN saved to:", ARTIFACTS.model_path)

if __name__ == "__main__":
    main()
