import { useEffect, useMemo, useRef } from "react";
import mapboxgl from "mapbox-gl";
import { getMapboxToken } from "../services/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";

const frame = {
  height: 560,
  width: "100%",
  borderRadius: 20,
  overflow: "hidden",
  border: "1px solid rgba(255,255,255,.12)",
  background: "rgba(255,255,255,.05)",
  boxShadow: "0 20px 60px rgba(0,0,0,.35)"
};

function markerColorFromStatus(status) {
  const s = (status || "").toLowerCase();
  if (s.includes("severe")) return "#ef4444";
  if (s.includes("moderate")) return "#f59e0b";
  if (s.includes("normal")) return "#22c55e";
  return "#60a5fa";
}

export default function MapView({ selected, droughtStatus, onPinDrop }) {
  const mapRef = useRef(null);
  const mapObjRef = useRef(null);
  const markerRef = useRef(null);

  const token = useMemo(() => getMapboxToken(), []);
  mapboxgl.accessToken = token;

  // init map once
  useEffect(() => {
    if (!token) return;

    const map = new mapboxgl.Map({
      container: mapRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [78.9629, 20.5937], // India-ish default
      zoom: 3.5,
      pitch: 35,
      bearing: -10,
      antialias: true
    });

    mapObjRef.current = map;

    map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), "top-right");
    map.addControl(new mapboxgl.FullscreenControl(), "top-right");

    // Click-to-drop pin
    map.on("click", (e) => {
      const { lng, lat } = e.lngLat;
      onPinDrop({ lng, lat });
    });

    // Nice atmosphere
    map.on("style.load", () => {
      try {
        map.setFog({
          range: [0.8, 8],
          color: "rgba(15, 23, 42, .95)",
          "high-color": "rgba(6, 182, 212, .08)",
          "space-color": "rgba(0,0,0,1)",
          "horizon-blend": 0.2
        });
      } catch {
        // ignore if not supported
      }
    });

    return () => {
      map.remove();
    };
  }, [token, onPinDrop]);

  // update marker & flyTo when selected changes
  useEffect(() => {
    const map = mapObjRef.current;
    if (!map || !selected) return;

    const { lng, lat } = selected;
    const color = markerColorFromStatus(droughtStatus);

    // create marker if missing
    if (!markerRef.current) {
      const el = document.createElement("div");
      el.style.width = "16px";
      el.style.height = "16px";
      el.style.borderRadius = "999px";
      el.style.background = color;
      el.style.boxShadow = `0 0 0 8px rgba(255,255,255,.06), 0 16px 30px rgba(0,0,0,.35)`;
      el.style.border = "1px solid rgba(255,255,255,.35)";

      markerRef.current = new mapboxgl.Marker({ element: el, draggable: false })
        .setLngLat([lng, lat])
        .addTo(map);
    } else {
      // update existing marker
      markerRef.current.setLngLat([lng, lat]);
      const el = markerRef.current.getElement();
      el.style.background = color;
      el.style.boxShadow = `0 0 0 8px rgba(255,255,255,.06), 0 16px 30px rgba(0,0,0,.35)`;
    }

    map.flyTo({
      center: [lng, lat],
      zoom: Math.max(map.getZoom(), 6.2),
      speed: 1.35,
      curve: 1.4,
      easing: (t) => t
    });
  }, [selected, droughtStatus]);

  return (
    <div style={frame}>
      {!token ? (
        <div
          style={{
            padding: 18,
            height: "100%",
            display: "grid",
            placeItems: "center",
            textAlign: "center",
            color: "rgba(255,255,255,.75)"
          }}
        >
          <div>
            <div style={{ fontWeight: 800, fontSize: 18 }}>Missing Mapbox Token</div>
            <div style={{ marginTop: 8, fontSize: 13, color: "rgba(255,255,255,.6)" }}>
              Create <b>frontend/.env</b> with <b>VITE_MAPBOX_TOKEN</b> and restart dev server.
            </div>
          </div>
        </div>
      ) : (
        <div ref={mapRef} style={{ height: "100%", width: "100%" }} />
      )}
    </div>
  );
}
