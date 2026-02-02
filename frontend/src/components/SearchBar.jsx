import { useEffect, useMemo, useRef, useState } from "react";
import { geocodePlaces } from "../services/mapbox";

const wrap = {
  border: "1px solid rgba(255,255,255,.12)",
  background: "rgba(255,255,255,.06)",
  borderRadius: 18,
  padding: 14,
  backdropFilter: "blur(10px)"
};

const label = { fontSize: 12, color: "rgba(255,255,255,.68)", marginBottom: 8 };

const row = {
  display: "flex",
  gap: 10,
  alignItems: "center"
};

const inputStyle = {
  width: "100%",
  background: "rgba(0,0,0,.18)",
  border: "1px solid rgba(255,255,255,.12)",
  color: "rgba(255,255,255,.92)",
  padding: "12px 12px",
  borderRadius: 14,
  outline: "none",
  fontSize: 14
};

const hint = { marginTop: 8, fontSize: 12, color: "rgba(255,255,255,.55)" };

const list = {
  marginTop: 10,
  display: "grid",
  gap: 8
};

const item = {
  padding: "10px 12px",
  borderRadius: 14,
  border: "1px solid rgba(255,255,255,.10)",
  background: "rgba(255,255,255,.05)",
  cursor: "pointer"
};

export default function SearchBar({ onPick }) {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [err, setErr] = useState("");
  const debounceRef = useRef(null);

  const canSearch = useMemo(() => q.trim().length >= 2, [q]);

  useEffect(() => {
    setErr("");
    setResults([]);

    if (!canSearch) return;

    // Debounce
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const items = await geocodePlaces(q, { limit: 6 });
        setResults(items);
        if (!items.length) setErr("No results found. Try a larger city/region.");
      } catch (e) {
        setErr("Search failed. Check your Mapbox token.");
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [q, canSearch]);

  return (
    <div style={wrap}>
      <div style={label}>Search a place (Mapbox Geocoding)</div>

      <div style={row}>
        <input
          style={inputStyle}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try: Chennai, Tokyo, California, Australia..."
        />
        <div style={{ fontSize: 12, color: "rgba(255,255,255,.58)", minWidth: 86 }}>
          {loading ? "Searching..." : canSearch ? `${results.length} found` : "Type 2+ chars"}
        </div>
      </div>

      <div style={hint}>
        Pick a result to move the map and trigger prediction automatically.
      </div>

      {err ? (
        <div
          style={{
            marginTop: 10,
            padding: "10px 12px",
            borderRadius: 14,
            border: "1px solid rgba(245,158,11,.25)",
            background: "rgba(245,158,11,.08)",
            fontSize: 12,
            color: "rgba(255,255,255,.86)"
          }}
        >
          {err}
        </div>
      ) : null}

      {!!results.length && (
        <div style={list}>
          {results.map((r) => (
            <div
              key={r.id}
              style={item}
              onClick={() => {
                setQ(r.place_name);
                setResults([]);
                onPick(r);
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,.08)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,.05)")}
            >
              <div style={{ fontWeight: 700, fontSize: 13 }}>{r.text}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,.65)", marginTop: 2 }}>
                {r.place_name}
              </div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.52)", marginTop: 6 }}>
                Center: {r.center[1].toFixed(4)}, {r.center[0].toFixed(4)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
