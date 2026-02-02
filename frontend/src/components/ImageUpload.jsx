import { useMemo, useRef, useState } from "react";
import { predictByImage } from "../services/api";

const card = {
  border: "1px solid rgba(255,255,255,.12)",
  background: "rgba(255,255,255,.06)",
  borderRadius: 18,
  padding: 16,
  backdropFilter: "blur(10px)"
};

const box = (drag) => ({
  marginTop: 12,
  borderRadius: 18,
  border: `1px dashed ${drag ? "rgba(34,197,94,.55)" : "rgba(255,255,255,.18)"}`,
  background: drag ? "rgba(34,197,94,.08)" : "rgba(0,0,0,.16)",
  padding: 16,
  minHeight: 160,
  display: "grid",
  placeItems: "center",
  textAlign: "center"
});

const btn = {
  marginTop: 10,
  padding: "10px 12px",
  borderRadius: 14,
  border: "1px solid rgba(255,255,255,.16)",
  background: "linear-gradient(135deg, rgba(124,58,237,.75), rgba(6,182,212,.60))",
  color: "rgba(255,255,255,.92)",
  fontWeight: 800,
  cursor: "pointer"
};

export default function ImageUpload() {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);

  const pickFile = (f) => {
    setErr("");
    setRes(null);
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setErr("Please upload an image file (jpg/png/webp).");
      return;
    }
    setFile(f);
  };

  const run = async () => {
    if (!file) return;
    setBusy(true);
    setErr("");
    setRes(null);
    try {
      const out = await predictByImage(file);
      setRes(out);
    } catch (e) {
      setErr("Image API failed. Ensure backend /predict/image exists and is running.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={card}>
      <div style={{ fontWeight: 900, fontSize: 14 }}>Image Drought Check</div>
      <div style={{ marginTop: 6, fontSize: 12, color: "rgba(255,255,255,.62)" }}>
        Upload land image (optional module). Backend should classify drought vs non-drought.
      </div>

      <div
        style={box(drag)}
        onDragEnter={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDrag(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          pickFile(e.dataTransfer.files?.[0]);
        }}
      >
        {!file ? (
          <div>
            <div style={{ fontSize: 14, fontWeight: 900 }}>Drag & drop an image here</div>
            <div style={{ marginTop: 6, fontSize: 12, color: "rgba(255,255,255,.62)" }}>
              or click the button below to browse
            </div>

            <button
              style={btn}
              onClick={() => inputRef.current?.click()}
              type="button"
            >
              Choose Image
            </button>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => pickFile(e.target.files?.[0])}
            />
          </div>
        ) : (
          <div style={{ width: "100%" }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <img
                src={previewUrl}
                alt="preview"
                style={{
                  width: 110,
                  height: 110,
                  borderRadius: 16,
                  objectFit: "cover",
                  border: "1px solid rgba(255,255,255,.14)"
                }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 900 }}>{file.name}</div>
                <div style={{ marginTop: 4, fontSize: 12, color: "rgba(255,255,255,.62)" }}>
                  {(file.size / 1024).toFixed(0)} KB • {file.type}
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
                  <button style={btn} onClick={run} disabled={busy} type="button">
                    {busy ? "Analyzing..." : "Analyze Image"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setRes(null);
                      setErr("");
                    }}
                    style={{
                      marginTop: 10,
                      padding: "10px 12px",
                      borderRadius: 14,
                      border: "1px solid rgba(255,255,255,.16)",
                      background: "rgba(255,255,255,.06)",
                      color: "rgba(255,255,255,.86)",
                      fontWeight: 800,
                      cursor: "pointer"
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>

            {err ? (
              <div
                style={{
                  marginTop: 12,
                  padding: "10px 12px",
                  borderRadius: 14,
                  border: "1px solid rgba(239,68,68,.25)",
                  background: "rgba(239,68,68,.08)",
                  fontSize: 12,
                  color: "rgba(255,255,255,.86)"
                }}
              >
                {err}
              </div>
            ) : null}

            {res ? (
              <div
                style={{
                  marginTop: 12,
                  padding: "12px 14px",
                  borderRadius: 16,
                  border: "1px solid rgba(255,255,255,.10)",
                  background: "rgba(0,0,0,.16)"
                }}
              >
                <div style={{ fontWeight: 900 }}>Result</div>
                <div style={{ marginTop: 6, fontSize: 12, color: "rgba(255,255,255,.70)" }}>
                  Drought (image): <b>{res.image_drought_status ?? "Unknown"}</b>
                </div>
                <div style={{ marginTop: 6, fontSize: 12, color: "rgba(255,255,255,.70)" }}>
                  Confidence: <b>{res.confidence ?? "N/A"}</b>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
