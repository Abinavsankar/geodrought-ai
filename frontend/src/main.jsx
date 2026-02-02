import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Inline “stunning” global styles (no extra files needed)
const GlobalStyles = () => (
  <style>{`
    :root{
      --bg0:#070A12;
      --bg1:#0B1221;
      --card: rgba(255,255,255,.08);
      --card2: rgba(255,255,255,.06);
      --stroke: rgba(255,255,255,.12);
      --txt: rgba(255,255,255,.92);
      --muted: rgba(255,255,255,.68);
      --muted2: rgba(255,255,255,.55);

      --g1: #7c3aed;
      --g2: #06b6d4;
      --g3: #22c55e;

      --red: #ef4444;
      --amber: #f59e0b;
      --green: #22c55e;
      --blue: #60a5fa;
      --violet: #a78bfa;
    }

    * { box-sizing: border-box; }
    html, body { height: 100%; }
    body{
      margin:0;
      font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
      color: var(--txt);
      background:
        radial-gradient(1200px 600px at 10% 10%, rgba(124,58,237,.35), transparent 55%),
        radial-gradient(900px 500px at 90% 15%, rgba(6,182,212,.25), transparent 55%),
        radial-gradient(900px 500px at 40% 95%, rgba(34,197,94,.18), transparent 55%),
        linear-gradient(180deg, var(--bg0), var(--bg1));
      overflow-x: hidden;
    }

    a { color: inherit; text-decoration: none; }
    button, input { font-family: inherit; }

    /* Subtle animated noise effect (lightweight) */
    .noise:before{
      content:"";
      position: fixed;
      inset:0;
      pointer-events:none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='.12'/%3E%3C/svg%3E");
      mix-blend-mode: overlay;
      opacity:.22;
    }
  `}</style>
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <GlobalStyles />
    <div className="noise">
      <App />
    </div>
  </React.StrictMode>
);
