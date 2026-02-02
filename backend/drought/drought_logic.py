from dataclasses import dataclass

@dataclass
class DroughtThresholds:
    severe_mm: float = 20.0
    moderate_mm: float = 60.0

def classify_drought(predicted_rainfall_mm: float, t: DroughtThresholds = DroughtThresholds()) -> str:
    """
    Simple drought classification from predicted rainfall.
    You can later replace with SPI/SPEI or adaptive thresholds.
    """
    if predicted_rainfall_mm < t.severe_mm:
        return "Severe Drought"
    if predicted_rainfall_mm < t.moderate_mm:
        return "Moderate Drought"
    return "Normal"
