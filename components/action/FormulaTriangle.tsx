"use client";

import { useState } from "react";

export type FormulaTarget = "s" | "v" | "t";

interface FormulaTriangleProps {
  selected?: FormulaTarget;
  onSelect?: (target: FormulaTarget) => void;
  compact?: boolean;
}

const FORMULA_INFO: Record<
  FormulaTarget,
  { equation: string; label: string; tip: string }
> = {
  t: {
    equation: "t = s ÷ v",
    label: "Zeit = Weg ÷ Geschwindigkeit",
    tip: "t abdecken: s steht über v → also teilen!",
  },
  v: {
    equation: "v = s ÷ t",
    label: "Geschwindigkeit = Weg ÷ Zeit",
    tip: "v abdecken: s steht über t → also teilen!",
  },
  s: {
    equation: "s = v · t",
    label: "Weg = Geschwindigkeit · Zeit",
    tip: "s abdecken: v und t stehen nebeneinander → malnehmen!",
  },
};

export default function FormulaTriangle({
  selected,
  onSelect,
  compact = false,
}: FormulaTriangleProps) {
  const [internal, setInternal] = useState<FormulaTarget>("t");
  const active = selected ?? internal;

  const choose = (target: FormulaTarget) => {
    if (onSelect) {
      onSelect(target);
    } else {
      setInternal(target);
    }
  };

  const info = FORMULA_INFO[active];

  return (
    <div className={`formula-triangle-wrap ${compact ? "is-compact" : ""}`}>
      <svg
        viewBox="0 0 240 205"
        className="formula-triangle-svg"
        role="group"
        aria-label="Interaktives s-v-t Formel-Dreieck"
      >
        <defs>
          <linearGradient id="ftBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>

        {/* Outer triangle */}
        <polygon
          points="120,12 226,192 14,192"
          fill="url(#ftBg)"
          stroke="rgba(248, 250, 252, 0.25)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Top zone: s */}
        <g
          className={`ft-zone ${active === "s" ? "is-selected" : ""}`}
          role="button"
          tabIndex={0}
          aria-pressed={active === "s"}
          aria-label="Weg s berechnen"
          onClick={() => choose("s")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              choose("s");
            }
          }}
        >
          <polygon points="120,16 171,103 69,103" className="ft-zone-fill" />
          <text x="120" y="70" textAnchor="middle" className="ft-symbol">
            s
          </text>
          <text x="120" y="90" textAnchor="middle" className="ft-unit">
            Weg (m)
          </text>
        </g>

        {/* Bottom-left zone: v */}
        <g
          className={`ft-zone ${active === "v" ? "is-selected" : ""}`}
          role="button"
          tabIndex={0}
          aria-pressed={active === "v"}
          aria-label="Geschwindigkeit v berechnen"
          onClick={() => choose("v")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              choose("v");
            }
          }}
        >
          <polygon points="69,105 119,105 119,189 19,189" className="ft-zone-fill" />
          <text x="79" y="148" textAnchor="middle" className="ft-symbol">
            v
          </text>
          <text x="79" y="169" textAnchor="middle" className="ft-unit">
            Tempo (m/s)
          </text>
        </g>

        {/* Bottom-right zone: t */}
        <g
          className={`ft-zone ${active === "t" ? "is-selected" : ""}`}
          role="button"
          tabIndex={0}
          aria-pressed={active === "t"}
          aria-label="Zeit t berechnen"
          onClick={() => choose("t")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              choose("t");
            }
          }}
        >
          <polygon points="121,105 171,105 221,189 121,189" className="ft-zone-fill" />
          <text x="161" y="148" textAnchor="middle" className="ft-symbol">
            t
          </text>
          <text x="161" y="169" textAnchor="middle" className="ft-unit">
            Zeit (s)
          </text>
        </g>

        {/* Divider lines */}
        <line
          x1="67"
          y1="104"
          x2="173"
          y2="104"
          stroke="#f59e0b"
          strokeWidth="3"
        />
        <line
          x1="120"
          y1="104"
          x2="120"
          y2="191"
          stroke="#38bdf8"
          strokeWidth="3"
        />

        {/* Operator badges */}
        <circle cx="120" cy="104" r="10" fill="#f59e0b" />
        <text x="120" y="108" textAnchor="middle" className="ft-op">
          ÷
        </text>
        <circle cx="120" cy="150" r="10" fill="#38bdf8" />
        <text x="120" y="155" textAnchor="middle" className="ft-op">
          ·
        </text>
      </svg>

      <div className="ft-readout" aria-live="polite">
        <div className="ft-pills" role="group" aria-label="Gesuchte Größe abdecken">
          {(["s", "v", "t"] as FormulaTarget[]).map((sym) => (
            <button
              key={sym}
              type="button"
              className={active === sym ? "is-active" : ""}
              onClick={() => choose(sym)}
            >
              {sym}
            </button>
          ))}
        </div>
        <strong className="ft-equation">{info.equation}</strong>
        <span className="ft-label">{info.label}</span>
        {!compact && <p className="ft-tip">{info.tip}</p>}
      </div>
    </div>
  );
}
