"use client";

import { useState } from "react";
import "./irrational-zoom.css";

const IRRATIONALS = {
  pi: {
    symbol: "π",
    name: "Kreiszahl Pi",
    integer: "3",
    digits: "14159265358979323846",
    value: Math.PI,
    rangeMin: 3,
    rangeMax: 4,
    hint: "Umfang eines Kreises mit Durchmesser 1",
    takeaway:
      "Egal wie viele Stellen du aufdeckst: Es gibt kein sich wiederholendes Muster und kein Ende – deshalb passt π in keinen Bruch.",
  },
  sqrt2: {
    symbol: "√2",
    name: "Wurzel aus 2",
    integer: "1",
    digits: "41421356237309504880",
    value: Math.SQRT2,
    rangeMin: 1,
    rangeMax: 2,
    hint: "Diagonale eines Quadrats mit Seitenlänge 1",
    takeaway:
      "Die Diagonale ist völlig real messbar – aber als Kommazahl läuft √2 unendlich weiter, ohne sich je zu wiederholen.",
  },
} as const;

type IrrationalKey = keyof typeof IRRATIONALS;

export default function IrrationalZoomLab() {
  const [selected, setSelected] = useState<IrrationalKey>("pi");
  const [decimals, setDecimals] = useState<number>(3);

  const item = IRRATIONALS[selected];
  const shownDigits = item.digits.slice(0, decimals);
  const previousDigits = decimals > 0 ? shownDigits.slice(0, -1) : "";
  const newestDigit = decimals > 0 ? shownDigits.slice(-1) : "";

  // Exact string-based interval [lowStr, highStr] for all 0..20 decimals
  const formatBound = (intPart: string, fracDigits: string) =>
    fracDigits.length === 0 ? intPart : `${intPart},${fracDigits}`;

  const lowStr = formatBound(item.integer, shownDigits);
  const highNumStr = (() => {
    if (decimals === 0) return String(Number(item.integer) + 1);
    const arr = shownDigits.split("").map(Number);
    let carry = 1;
    for (let i = arr.length - 1; i >= 0; i--) {
      const sum = arr[i] + carry;
      arr[i] = sum % 10;
      carry = Math.floor(sum / 10);
      if (carry === 0) break;
    }
    const intVal = Number(item.integer) + carry;
    return `${intVal},${arr.join("")}`;
  })();

  // Exact fractional position inside the current interval using the next 4 digits!
  const remaining = item.digits.slice(decimals, decimals + 4).padEnd(4, "0");
  const relPos = Number(remaining) / 10000;
  const nextDigit = Number(item.digits[decimals] ?? "0");

  // Archimedes polygon edge count for π visualization (4 -> 128 edges as slider moves)
  const polySteps = [4, 5, 6, 8, 10, 12, 16, 20, 24, 30, 36, 42, 48, 56, 64, 72, 84, 96, 108, 120, 128];
  const polySides = polySteps[Math.min(decimals, polySteps.length - 1)];
  const polyPerimeter = polySides * Math.sin(Math.PI / polySides);

  const cx = 110;
  const cy = 76;
  const r = 58;
  const polyPoints = Array.from({ length: polySides }, (_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / polySides;
    return `${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`;
  }).join(" ");

  // Highlighted right-angled triangle: center -> midpoint of first edge -> first vertex
  const a0 = -Math.PI / 2;
  const a1 = -Math.PI / 2 + (2 * Math.PI) / polySides;
  const vx0 = cx + r * Math.cos(a0);
  const vy0 = cy + r * Math.sin(a0);
  const vx1 = cx + r * Math.cos(a1);
  const vy1 = cy + r * Math.sin(a1);
  const mx = (vx0 + vx1) / 2;
  const my = (vy0 + vy1) / 2;

  return (
    <div className="iz-card">
      <div className="iz-top">
        <span className="iz-tag">ZOOM-EXPERIMENT</span>
        <span className="iz-subtitle">
          Warum hören irrationale Zahlen nie auf?
        </span>
      </div>

      {/* Selector */}
      <div className="iz-tabs" role="tablist" aria-label="Irrationale Zahl wählen">
        {(Object.keys(IRRATIONALS) as IrrationalKey[]).map((key) => {
          const entry = IRRATIONALS[key];
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected === key}
              className={selected === key ? "active" : ""}
              onClick={() => setSelected(key)}
            >
              <strong>{entry.symbol}</strong>
              <span>{entry.name}</span>
            </button>
          );
        })}
      </div>

      {/* Visual Geometry + Digits */}
      <div className="iz-stage">
        <div className="iz-geo" aria-hidden="true">
          {selected === "pi" ? (
            <svg viewBox="0 0 220 175" className="iz-svg pi-poly">
              {/* True Circle */}
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="rgba(216, 92, 59, 0.08)"
                stroke="#d85c3b"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              {/* Inscribed n-gon */}
              <polygon
                points={polyPoints}
                fill="rgba(24, 45, 43, 0.05)"
                stroke="#182d2b"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Highlighted Right Triangle (Center -> Edge Midpoint -> Vertex) */}
              <polygon
                points={`${cx},${cy} ${mx.toFixed(2)},${my.toFixed(2)} ${vx1.toFixed(2)},${vy1.toFixed(2)}`}
                fill="rgba(216, 92, 59, 0.35)"
                stroke="#d85c3b"
                strokeWidth="2"
              />
              <circle cx={cx} cy={cy} r="3" fill="#182d2b" />
              <circle cx={mx} cy={my} r="2.5" fill="#d85c3b" />
              <text x={cx} y="156" textAnchor="middle" fontSize="13" fontWeight="800" fill="#182d2b">
                {polySides}-Eck · Umfang ≈ {polyPerimeter.toLocaleString("de-AT", { minimumFractionDigits: 4, maximumFractionDigits: 4 })}
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 180 120" className="iz-svg">
              <rect
                x="45"
                y="22"
                width="74"
                height="74"
                fill="#fbe8e2"
                stroke="#182d2b"
                strokeWidth="2.5"
              />
              <line
                x1="45"
                y1="96"
                x2="119"
                y2="22"
                stroke="#d85c3b"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <text x="32" y="64" textAnchor="middle" fontSize="13" fontWeight="800" fill="#182d2b">
                1
              </text>
              <text x="82" y="112" textAnchor="middle" fontSize="13" fontWeight="800" fill="#182d2b">
                1
              </text>
              <text x="144" y="62" textAnchor="middle" fontSize="14" fontWeight="800" fill="#8c3d27">
                √2
              </text>
            </svg>
          )}
          <small>
            {selected === "pi"
              ? "Je mehr Kanten, desto schmaler wird das rechtwinkelige Dreieck und desto näher liegt der Umfang bei π"
              : item.hint}
          </small>
        </div>

        <div className="iz-digits-box">
          <span className="iz-digits-label">
            AKTUELLE GENAUIGKEIT ({decimals} {decimals === 1 ? "Stelle" : "Stellen"} nach dem Komma)
          </span>
          <div className="iz-digits-display" aria-live="polite">
            <span className="iz-int">{item.integer}</span>
            {decimals > 0 && <span className="iz-comma">,</span>}
            <span className="iz-prev">{previousDigits}</span>
            {newestDigit && <span className="iz-newest">{newestDigit}</span>}
            <span className="iz-dots">…</span>
          </div>
          <p className="iz-interval">
            Liegt exakt zwischen <strong>{lowStr}</strong> und{" "}
            <strong>{highNumStr}</strong>
          </p>
        </div>
      </div>

      {/* Zoomed Number Line with 10 tenths ticks */}
      <div className="iz-zoom-line">
        <div className="iz-zoom-labels">
          <span>{lowStr}</span>
          <span>
            Nächste Ziffer ist <strong>{nextDigit}</strong> → liegt im{" "}
            {nextDigit}. Zehntel
          </span>
          <span>{highNumStr}</span>
        </div>
        <div className="iz-track">
          {/* Highlight the 1/10th bucket that gets zoomed next */}
          <div
            className="iz-next-bucket"
            style={{ left: `${nextDigit * 10}%`, width: "10%" }}
            aria-hidden="true"
          />
          {Array.from({ length: 11 }, (_, i) => (
            <span
              key={i}
              className="iz-tick"
              style={{ left: `${i * 10}%` }}
              aria-hidden="true"
            />
          ))}
          <div
            className="iz-marker"
            style={{ left: `${relPos * 100}%` }}
          >
            <span>{item.symbol}</span>
          </div>
        </div>
      </div>

      {/* Slider */}
      <div className="iz-controls">
        <label htmlFor="iz-decimals-slider">
          <span>Nachkommastellen aufdecken (immer genauer zoomen)</span>
          <strong>{decimals} / 20</strong>
        </label>
        <input
          id="iz-decimals-slider"
          type="range"
          min={0}
          max={20}
          step={1}
          value={decimals}
          onChange={(e) => setDecimals(Number(e.target.value))}
        />
      </div>

      <p className="iz-takeaway">
        <strong>Was du dir merkst:</strong> {item.takeaway}
      </p>
    </div>
  );
}
