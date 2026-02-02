import { useMemo, useState } from "react";
import MapView from "./components/MapView";
import SearchBar from "./components/SearchBar";
import ResultPanel from "./components/ResultPanel";
import ImageUpload from "./components/ImageUpload";
import { predictByLocation } from "./services/api";

const shell = {
  maxWidth: 1240,
  margin: "0 auto",
  padding: "28px 18px 40px"
};

const headerRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: 16,
  flexWrap: "wrap"
};

const brandCard = {
  padding: "16px 18px",
  border: "1px solid rgba(255,255,255,.12)",
  background: "rgba(255,255,255,.06)",
  borderRadius: 18,
  backdropFilter: "blur(10px)"
};

const pill = {
  display: "inline-flex",
  gap: 8,
  alignItems: "center",
  fontSize: 12,
  padding: "6px 10px",
  borderRadius: 999,
  border: "1px solid rgba(255,255,255,.14)",
  background: "rgba(255,255,255,.06)",
  color: "rgba(255,255,255,.8)"
};

const layout = {
  display: "grid",
  gridTemplateColumns: "1.45fr 1fr",
  gap: 18,
  marginTop: 16
};

const stack = { display: "grid", gap: 18 };

export default function App() {
  const [selected, setSelected] = useState(null); // { placeName, lng, lat }
  const [predicting, setPredicting] = useState(false);
  const [prediction, setPrediction] = useState(null); // backend response
  const [apiError, setApiError] = useState("");

  const coordsText = useMemo(() => {
    if (!selected) return "No location selected";
    const { lat, lng } = selected;
    return `Lat ${lat.toFixed(4)} • Lng ${lng.toFixed(4)}`;
  }, [selected]);

  const runLocationPredict = async (lng, lat, placeName = "Pinned location") => {
    setApiError("");
    setPredicting(true);
    setPrediction(null);

    try {
      const res = await predictByLocation({ lng, lat, place_name: placeName });
      setPrediction(res);
    } catch (e) {
      setApiError(
        "Backend not reachable or API error. Start backend on port 5000 and check routes."
      );
    } finally {
      setPredicting(false);
    }
  };

  const onPickPlace = async ({ place_name, center }) => {
    const [lng, lat] = center;
    const chosen = { placeName: place_name, lng, lat };
    setSelected(chosen);
    await runLocationPredict(lng, lat, place_name);
  };

  const onPinDrop = async ({ lng, lat }) => {
    const chosen = { placeName: "Pinned location", lng, lat };
    setSelected(chosen);
    await runLocationPredict(lng, lat, "Pinned location");
  };

  return (
    <div style={shell}>
      <div style={headerRow}>
        <div style={{ ...brandCard, minWidth: 320 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background:
                  "linear-gradient(135deg, rgba(124,58,237,.95), rgba(6,182,212,.85))",
                boxShadow: "0 12px 30px rgba(124,58,237,.20)"
              }}
            />
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: 0.2 }}>
                GeoDrought-AI
              </div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,.66)", marginTop: 2 }}>
                Map-based drought detection + rainfall forecasting
              </div>
            </div>
          </div>

          <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <span style={pill}>📍 Search + Pin</span>
            <span style={pill}>🌧️ Rainfall Prediction</span>
            <span style={pill}>🌵 Drought Status</span>
            <span style={pill}>🖼️ Image Check</span>
          </div>

          <div style={{ marginTop: 14, fontSize: 12, color: "rgba(255,255,255,.70)" }}>
            Current: <b style={{ color: "rgba(255,255,255,.92)" }}>{coordsText}</b>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 320 }}>
          <SearchBar onPick={onPickPlace} />
          {apiError ? (
            <div
              style={{
                marginTop: 10,
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid rgba(239,68,68,.25)",
                background: "rgba(239,68,68,.08)",
                color: "rgba(255,255,255,.88)",
                fontSize: 12
              }}
            >
              <b>API Error:</b> {apiError}
            </div>
          ) : null}
        </div>
      </div>

      <div style={layout}>
        <div style={{ minHeight: 560 }}>
          <MapView
            selected={selected}
            droughtStatus={prediction?.drought_status}
            onPinDrop={onPinDrop}
          />
        </div>

        <div style={stack}>
          <ResultPanel selected={selected} loading={predicting} result={prediction} />
          <ImageUpload />
        </div>
      </div>

      <div
        style={{
          marginTop: 18,
          fontSize: 12,
          color: "rgba(255,255,255,.55)",
          textAlign: "center"
        }}
      >
        Tip: Drop a pin anywhere in the world → get rainfall + drought status instantly.
      </div>
    </div>
  );
}
