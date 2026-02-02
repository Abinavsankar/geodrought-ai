from flask import Blueprint, jsonify, request
from PIL import Image

from backend.models.vision.cnn_model import VisionArtifacts, predict_image_drought

image_bp = Blueprint("image_api", __name__)

ARTIFACTS = VisionArtifacts(
    model_path="models/saved_models/drought_cnn.h5"
)

_CACHE = {}


@image_bp.post("/predict/image")
def predict_image():
    """
    Expects multipart/form-data with:
      image=<file>

    Returns:
      { "image_drought_status": "Drought", "confidence": 0.91, "mode_used": "..." }
    """
    if "image" not in request.files:
        return jsonify({"error": "Missing file field 'image'"}), 400

    f = request.files["image"]
    if not f.filename:
        return jsonify({"error": "Empty filename"}), 400

    try:
        img = Image.open(f.stream)
    except Exception:
        return jsonify({"error": "Invalid image file"}), 400

    label, conf, mode = predict_image_drought(img, ARTIFACTS, _CACHE)

    return jsonify({
        "image_drought_status": label,
        "confidence": conf,
        "mode_used": mode
    })
