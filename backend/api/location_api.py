from flask import Blueprint, request, jsonify

from backend.drought.drought_logic import classify_drought
from backend.models.rainfall.lstm_model import RainfallArtifacts, predict_with_fallback

location_bp = Blueprint("location_api", __name__)

# Where the rainfall model artifacts will be saved/loaded
ARTIFACTS = RainfallArtifacts(
    model_path="models/saved_models/rainfall_model.h5",
    x_scaler_path="models/saved_models/rainfall_x_scaler.pkl",
    y_scaler_path="models/saved_models/rainfall_y_scaler.pkl",
)

_MODEL_CACHE = {}  # keep models in memory


@location_bp.post("/predict/location")
def predict_location():
    """
    Frontend sends:
    { "lng": 80.27, "lat": 13.08, "place_name": "Chennai" }

    Returns:
    { "predicted_rainfall": 42.6, "drought_status": "Normal", ... }
    """
    payload = request.get_json(silent=True) or {}

    try:
        lng = float(payload.get("lng"))
        lat = float(payload.get("lat"))
    except Exception:
        return jsonify({"error": "Invalid lat/lng. Provide numeric lat and lng."}), 400

    place_name = payload.get("place_name", "Pinned location")
    month = int(payload.get("month", 6))  # default month = June if not provided
    month = max(1, min(12, month))

    rainfall_mm, mode = predict_with_fallback(
        lat=lat, lng=lng, month=month,
        artifacts=ARTIFACTS,
        model_cache=_MODEL_CACHE
    )

    drought_status = classify_drought(rainfall_mm)

    return jsonify({
        "place_name": place_name,
        "lat": lat,
        "lng": lng,
        "month": month,
        "predicted_rainfall": round(float(rainfall_mm), 2),
        "drought_status": drought_status,
        "mode_used": mode
    })
