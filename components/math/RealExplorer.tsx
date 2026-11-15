"use client";

import { useState } from "react";

export default function RealExplorer() {
  const [mode, setMode] = useState<"root" | "pi">("root");
  const [size, setSize] = useState(1);
  const result = mode === "root" ? Math.sqrt(2) * size : Math.PI * size;
  const formatted = result.toLocaleString("de-AT", { maximumFractionDigits: 5 });

  return (
    <div className="lab real-lab">
      <div className="lab-heading"><span className="lab-tag">AUSPROBIEREN</span><span>Miss eine Länge, die nie ganz aufgeht.</span></div>
      <div className="tab-switch" role="tablist" aria-label="Geometrisches Beispiel wählen"><button type="button" role="tab" aria-selected={mode === "root"} onClick={() => setMode("root")}>Diagonale · √2</button><button type="button" role="tab" aria-selected={mode === "pi"} onClick={() => setMode("pi")}>Kreis · π</button></div>
      <div className="real-stage">
        <svg viewBox="0 0 320 230" role="img" aria-label={mode === "root" ? "Quadrat mit eingezeichneter Diagonale" : "Kreis mit Durchmesser und Umfang"}>
          {mode === "root" ? <>
            <defs><pattern id="squareGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#dce4df" strokeWidth="1" /></pattern></defs>
            <rect x="65" y="25" width="170" height="170" fill="url(#squareGrid)" />
            <rect x="65" y="25" width="170" height="170" className="geometry-shape" />
            <path d="M65 195L235 25" className="geometry-diagonal" />
            <path d="M65 211H235M48 25V195" className="measure-line" />
            <text x="150" y="224" textAnchor="middle">{size.toLocaleString("de-AT")} cm</text>
            <text x="35" y="110" textAnchor="middle" transform="rotate(-90 35 110)">{size.toLocaleString("de-AT")} cm</text>
            <text x="135" y="99" textAnchor="middle" transform="rotate(-45 135 99)" className="diagonal-label">√2 · {size.toLocaleString("de-AT")} cm</text>
          </> : <>
            <circle cx="155" cy="110" r="83" className="geometry-shape circle-shape" />
            <path d="M72 110H238" className="geometry-diagonal" />
            <path d="M72 102V118M238 102V118" className="geometry-diagonal" />
            <text x="155" y="102" textAnchor="middle">{size.toLocaleString("de-AT")} cm</text>
            <path d="M68 23C105 3 204 3 241 23" className="measure-line" />
            <text x="155" y="15" textAnchor="middle">Umfang = π · Durchmesser</text>
          </>}
        </svg>
        <div className="real-readout"><span>{mode === "root" ? "Länge der Diagonale" : "Umfang des Kreises"}</span><strong>{formatted} … <small>cm</small></strong><p>{mode === "root" ? <>Selbst beim einfachsten Quadrat taucht <b>√2</b> auf. Die Diagonale passt nicht in ein Bruchmuster.</> : <>Bei <b>jedem</b> Kreis ist Umfang ÷ Durchmesser dieselbe Zahl: <b>π</b>.</>}</p></div>
      </div>
      <div className="lab-controls"><label className="range-label"><span>{mode === "root" ? "Seitenlänge" : "Durchmesser"}<b>{size.toLocaleString("de-AT")} cm</b></span><input type="range" min="0.5" max="2.5" step="0.1" value={size} onChange={(e) => setSize(Number(e.target.value))} /></label></div>
      <div className="decimal-peek"><span>Immer genauer, nie fertig:</span><div><b>{mode === "root" ? "1" : "3"}</b><i>→</i><b>{mode === "root" ? "1,4" : "3,1"}</b><i>→</i><b>{mode === "root" ? "1,41" : "3,14"}</b><i>→</i><b>{mode === "root" ? "1,4142 …" : "3,14159 …"}</b></div><small>Kein Endes und keine feste Periode: deshalb irrational. Auf dem Zahlenstrahl hat die Zahl trotzdem einen ganz genauen Platz.</small></div>
      <div className="lab-formula"><span>ℝ = ℚ ∪ (ℝ \ ℚ)</span><small>Die reellen Zahlen füllen den Zahlenstrahl lückenlos. Sie bestehen aus rationalen und irrationalen Zahlen.</small></div>
    </div>
  );
}
