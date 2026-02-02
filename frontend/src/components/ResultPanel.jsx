import { useMemo } from "react";

const card = {
  border: "1px solid rgba(255,255,255,.12)",
  background: "rgba(255,255,255,.06)",
  borderRadius: 18,
  padding: 16,
  backdropFilter: "blur(10px)"
};

const title = { fontWeight: 800, fontSize: 14, letterSpacing: 0.2 };

const sub = { fontSize: 12, color: "rgba(255,255,255,.62)", marginTop: 6 };

const grid = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 };

function statusMeta(status) {
  const s = (status || "").toLowerCase();
  if (s.includes("severe")) return { label: "Severe Drought", color: "#ef4444" };
  if (s.includes("moderate")) return { label: "Moderate Drought", color: "#f59e0b" };
  if (s.includes("normal")) return { label: "Normal", color: "#22c55e" };
  return { label: status || "Unknown", color: "#60a5fa" };
}

function pretty(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "--";
  return Number(n).toFixed(2);
}

export default function ResultPanel({ selected, loading, result }) {
  const st = useMemo(() => statusMeta(result?.drought_status), [result]);

  return (
    <div style={card}>
      <div style={title}>Prediction Output</div>
      <div style={sub}>
        {selected ? (
          <>
            <b>{selected.placeName}</b> • {selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}
          </>
        ) : (
          "Select a place or drop a pin on the map to get results."
        )}
      </div>

      <div style={{ marginTop: 12 }}>
        {loading ? (
          <div
            style={{
              padding: "12px 14px",
              borderRadius: 14,
              border: "1px solid rgba(96,165,250,.25)",
              background: "rgba(96,165,250,.08)",
              fontSize: 13,
              color: "rgba(255,255,255,.85)"
            }}
          >
            Running model inference… please wait.
          </div>
        ) : null}

        {!loading && result ? (
          <>
            <div style={grid}>
              <div
                style={{
                  borderRadius: 16,
                  padding: 14,
                  border: "1px solid rgba(255,255,255,.10)",
                  background: "rgba(0,0,0,.18)"
                }}
              >
                <div style={{ fontSize: 12, color: "rgba(255,255,255,.62)" }}>
                  Predicted Rainfall
                </div>
                <div style={{ marginTop: 6, fontSize: 26, fontWeight: 900 }}>
                  {pretty(result.predicted_rainfall)} <span style={{ fontSize: 12, opacity: 0.7 }}>mm</span>
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: "rgba(255,255,255,.55)" }}>
                  (location-based forecast)
                </div>
              </div>

              <div
                style={{
                  borderRadius: 16,
                  padding: 14,
                  border: "1px solid rgba(255,255,255,.10)",
                  background: "rgba(0,0,0,.18)"
                }}
              >
                <div style={{ fontSize: 12, color: "rgba(255,255,255,.62)" }}>
                  Drought Status
                </div>
                <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 999,
                      background: st.color,
                      boxShadow: `0 0 0 6px rgba(255,255,255,.05)`
                    }}
                  />
                  <div style={{ fontSize: 18, fontWeight: 900 }}>{st.label}</div>
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: "rgba(255,255,255,.55)" }}>
                  Severity is computed from predicted rainfall.
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 12,
                borderRadius: 16,
                padding: 14,
                border: "1px solid rgba(255,255,255,.10)",
                background: "rgba(255,255,255,.04)"
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 13 }}>Action Hint</div>
              <div style={{ marginTop: 6, fontSize: 12, color: "rgba(255,255,255,.65)" }}>
                {st.label.includes("Severe")
                  ? "High risk. Consider water conservation and irrigation planning."
                  : st.label.includes("Moderate")
                  ? "Watchlist. Monitor trends; plan moderate interventions."
                  : "Normal. Keep monitoring; no immediate drought risk."}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
