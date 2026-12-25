"use client";

export interface VtSegment {
  tStart: number;
  tEnd: number;
  vStart: number;
  vEnd: number;
  label?: string;
}

export interface StSegment {
  tStart: number;
  tEnd: number;
  sStart: number;
  sEnd: number;
  /** Optional curvature when derived from linear v-t segment */
  curve?: "linear" | "accel" | "decel";
}

interface VtDiagramSvgProps {
  segments: VtSegment[];
  vUnit?: "m/s" | "cm/s";
  tUnit?: "s";
  showAreaLabels?: boolean;
  splitTrapezoid?: boolean;
  cursorTime?: number;
  compact?: boolean;
  title?: string;
  ariaLabel?: string;
  theme?: "dark" | "light";
}

function fmt(num: number, maxDec = 1): string {
  return num.toLocaleString("de-AT", { maximumFractionDigits: maxDec });
}

export function VtDiagramSvg({
  segments,
  vUnit = "m/s",
  tUnit = "s",
  showAreaLabels = false,
  splitTrapezoid = false,
  cursorTime,
  compact = false,
  title,
  ariaLabel,
  theme = "dark",
}: VtDiagramSvgProps) {
  const width = 460;
  const height = compact ? 185 : 220;
  const padL = 48;
  const padR = 22;
  const padT = title ? 28 : 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const tMin = Math.min(0, ...segments.map((s) => s.tStart));
  const tMax = Math.max(1, ...segments.map((s) => s.tEnd));
  const rawVMin = Math.min(0, ...segments.map((s) => Math.min(s.vStart, s.vEnd)));
  const rawVMax = Math.max(0, ...segments.map((s) => Math.max(s.vStart, s.vEnd)));
  const vPad = Math.max(2, (rawVMax - rawVMin) * 0.16);
  const vMin = rawVMin < 0 ? rawVMin - vPad * 0.5 : 0;
  const vMax = rawVMax > 0 ? rawVMax + vPad : 10;

  const sx = (t: number) => padL + ((t - tMin) / (tMax - tMin)) * plotW;
  const sy = (v: number) => padT + ((vMax - v) / (vMax - vMin)) * plotH;
  const zeroY = sy(0);

  // Collect clean tick values
  const tTicks = Array.from(
    new Set(segments.flatMap((s) => [s.tStart, s.tEnd])),
  ).sort((a, b) => a - b);
  const vTicks = Array.from(
    new Set([0, ...segments.flatMap((s) => [s.vStart, s.vEnd])]),
  ).sort((a, b) => a - b);

  const isLight = theme === "light";
  const axisColor = isLight ? "#475569" : "#94a3b8";
  const gridColor = isLight ? "rgba(71,85,105,0.16)" : "rgba(148,163,184,0.18)";
  const textColor = isLight ? "#334155" : "#cbd5e1";
  const lineColor = isLight ? "#0f766e" : "#38bdf8";
  const posFill = isLight ? "rgba(16,185,129,0.22)" : "rgba(52,211,153,0.24)";
  const posStroke = isLight ? "#059669" : "#34d399";
  const negFill = isLight ? "rgba(239,68,68,0.22)" : "rgba(248,113,113,0.26)";
  const negStroke = isLight ? "#dc2626" : "#f87171";
  const trapRectFill = isLight ? "rgba(245,158,11,0.24)" : "rgba(251,191,36,0.24)";
  const trapRectStroke = isLight ? "#b45309" : "#fbbf24";

  const distUnit = vUnit === "cm/s" ? "cm" : "m";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`diagram-svg ${isLight ? "is-light" : "is-dark"}`}
      role="img"
      aria-label={ariaLabel ?? "Geschwindigkeits-Zeit-Diagramm"}
    >
      {title && (
        <text
          x={padL}
          y={16}
          fontSize="11.5"
          fontWeight="800"
          fill={isLight ? "#0f172a" : "#e2e8f0"}
        >
          {title}
        </text>
      )}

      {/* Subtle grid */}
      {tTicks.map((t) => (
        <line
          key={`gt-${t}`}
          x1={sx(t)}
          y1={padT}
          x2={sx(t)}
          y2={height - padB}
          stroke={gridColor}
          strokeDasharray="3 4"
        />
      ))}
      {vTicks.map((v) => (
        <line
          key={`gv-${v}`}
          x1={padL}
          y1={sy(v)}
          x2={width - padR}
          y2={sy(v)}
          stroke={gridColor}
          strokeDasharray="3 4"
        />
      ))}

      {/* Area fills for each segment */}
      {segments.map((seg, i) => {
        const dt = seg.tEnd - seg.tStart;
        const avgV = (seg.vStart + seg.vEnd) / 2;
        const isNeg = avgV < 0;
        const area = Math.abs(avgV * dt);
        const x1 = sx(seg.tStart);
        const x2 = sx(seg.tEnd);
        const y1 = sy(seg.vStart);
        const y2 = sy(seg.vEnd);

        const isTrapezoid =
          splitTrapezoid &&
          seg.vStart > 0 &&
          seg.vEnd > 0 &&
          Math.abs(seg.vStart - seg.vEnd) > 0.01;

        if (isTrapezoid) {
          const minV = Math.min(seg.vStart, seg.vEnd);
          const ySplit = sy(minV);
          const rectArea = minV * dt;
          const triArea = ((Math.max(seg.vStart, seg.vEnd) - minV) * dt) / 2;
          return (
            <g key={`seg-${i}`}>
              {/* Lower rectangle */}
              <polygon
                points={`${x1},${zeroY} ${x1},${ySplit} ${x2},${ySplit} ${x2},${zeroY}`}
                fill={trapRectFill}
                stroke={trapRectStroke}
                strokeWidth="1"
              />
              {/* Upper triangle */}
              <polygon
                points={`${x1},${ySplit} ${x1},${y1} ${x2},${y2} ${x2},${ySplit}`}
                fill={posFill}
                stroke={posStroke}
                strokeWidth="1"
              />
              <line
                x1={x1}
                y1={ySplit}
                x2={x2}
                y2={ySplit}
                stroke={trapRectStroke}
                strokeWidth="1.8"
                strokeDasharray="5 4"
              />
              {showAreaLabels && (
                <>
                  <text
                    x={(x1 + x2) / 2}
                    y={(ySplit + zeroY) / 2 + 4}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="800"
                    fill={trapRectStroke}
                  >
                    {fmt(rectArea, 0)} {distUnit}
                  </text>
                  <text
                    x={seg.vStart > seg.vEnd ? x1 + (x2 - x1) * 0.3 : x2 - (x2 - x1) * 0.3}
                    y={(ySplit + sy(Math.max(seg.vStart, seg.vEnd))) / 2 + 5}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="800"
                    fill={posStroke}
                  >
                    {fmt(triArea, 0)} {distUnit}
                  </text>
                </>
              )}
            </g>
          );
        }

        const labelX =
          seg.vStart === 0 && seg.vEnd !== 0
            ? x1 + (x2 - x1) * 0.64
            : seg.vEnd === 0 && seg.vStart !== 0
              ? x1 + (x2 - x1) * 0.36
              : (x1 + x2) / 2;
        const midY = (sy(avgV) + zeroY) / 2;
        const labelY = isNeg
          ? Math.max(zeroY + 18, midY + 4)
          : Math.min(zeroY - 10, midY + 4);

        return (
          <g key={`seg-${i}`}>
            <polygon
              points={`${x1},${zeroY} ${x1},${y1} ${x2},${y2} ${x2},${zeroY}`}
              fill={isNeg ? negFill : posFill}
              stroke={isNeg ? negStroke : posStroke}
              strokeWidth="1"
            />
            {showAreaLabels && area > 0 && (
              <text
                x={labelX}
                y={labelY}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="800"
                fill={isNeg ? negStroke : posStroke}
              >
                {isNeg ? "−" : "+"}
                {fmt(area, 0)} {distUnit}
              </text>
            )}
          </g>
        );
      })}

      {/* Axes */}
      <line x1={padL} y1={padT - 4} x2={padL} y2={height - padB} stroke={axisColor} strokeWidth="1.6" />
      <line x1={padL} y1={zeroY} x2={width - padR + 4} y2={zeroY} stroke={axisColor} strokeWidth="1.8" />

      {/* Velocity polyline */}
      {segments.map((seg, i) => (
        <line
          key={`vl-${i}`}
          x1={sx(seg.tStart)}
          y1={sy(seg.vStart)}
          x2={sx(seg.tEnd)}
          y2={sy(seg.vEnd)}
          stroke={lineColor}
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}

      {/* Vertical connector lines if piecewise constant jumps */}
      {segments.slice(1).map((seg, i) => {
        const prev = segments[i];
        if (Math.abs(prev.vEnd - seg.vStart) > 0.01) {
          return (
            <line
              key={`jump-${i}`}
              x1={sx(seg.tStart)}
              y1={sy(prev.vEnd)}
              x2={sx(seg.tStart)}
              y2={sy(seg.vStart)}
              stroke={lineColor}
              strokeWidth="1.8"
              strokeDasharray="3 3"
              opacity="0.7"
            />
          );
        }
        return null;
      })}

      {/* Key points */}
      {segments.map((seg, i) => (
        <g key={`pt-${i}`}>
          <circle cx={sx(seg.tStart)} cy={sy(seg.vStart)} r="3.2" fill={lineColor} />
          <circle cx={sx(seg.tEnd)} cy={sy(seg.vEnd)} r="3.2" fill={lineColor} />
        </g>
      ))}

      {/* Playback cursor */}
      {typeof cursorTime === "number" && (
        <line
          x1={sx(cursorTime)}
          y1={padT - 2}
          x2={sx(cursorTime)}
          y2={height - padB}
          stroke="#facc15"
          strokeWidth="2.2"
        />
      )}

      {/* Axis labels & ticks */}
      {tTicks.map((t) => (
        <text
          key={`tl-${t}`}
          x={sx(t)}
          y={height - padB + 15}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="600"
          fill={textColor}
        >
          {fmt(t, 0)}
        </text>
      ))}
      {vTicks.map((v) => (
        <text
          key={`vlbl-${v}`}
          x={padL - 7}
          y={sy(v) + 3.5}
          textAnchor="end"
          fontSize="10.5"
          fontWeight="600"
          fill={textColor}
        >
          {fmt(v, 0)}
        </text>
      ))}

      <text x={width - padR + 2} y={height - 6} textAnchor="end" fontSize="10.5" fontWeight="700" fill={textColor}>
        Zeit t ({tUnit})
      </text>
      <text x={6} y={padT + 8} fontSize="10" fontWeight="700" fill={textColor}>
        v ({vUnit})
      </text>
    </svg>
  );
}

interface StDiagramSvgProps {
  segments: StSegment[];
  sUnit?: "m" | "cm";
  tUnit?: "s";
  cursorTime?: number;
  compact?: boolean;
  title?: string;
  ariaLabel?: string;
  theme?: "dark" | "light";
  showSlopeHint?: boolean;
}

export function StDiagramSvg({
  segments,
  sUnit = "cm",
  tUnit = "s",
  cursorTime,
  compact = false,
  title,
  ariaLabel,
  theme = "dark",
  showSlopeHint = false,
}: StDiagramSvgProps) {
  const width = 460;
  const height = compact ? 185 : 220;
  const padL = 48;
  const padR = 22;
  const padT = title ? 28 : 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const tMin = Math.min(0, ...segments.map((s) => s.tStart));
  const tMax = Math.max(1, ...segments.map((s) => s.tEnd));
  const rawSMin = Math.min(0, ...segments.map((s) => Math.min(s.sStart, s.sEnd)));
  const rawSMax = Math.max(10, ...segments.map((s) => Math.max(s.sStart, s.sEnd)));
  const sPad = Math.max(2, (rawSMax - rawSMin) * 0.14);
  const sMin = rawSMin < 0 ? rawSMin - sPad * 0.4 : 0;
  const sMax = rawSMax + sPad;

  const sx = (t: number) => padL + ((t - tMin) / (tMax - tMin)) * plotW;
  const sy = (s: number) => padT + ((sMax - s) / (sMax - sMin)) * plotH;
  const zeroY = sy(0);

  const tTicks = Array.from(
    new Set(segments.flatMap((s) => [s.tStart, s.tEnd])),
  ).sort((a, b) => a - b);
  const sTicks = Array.from(
    new Set([0, ...segments.flatMap((s) => [s.sStart, s.sEnd])]),
  ).sort((a, b) => a - b);

  const isLight = theme === "light";
  const axisColor = isLight ? "#475569" : "#94a3b8";
  const gridColor = isLight ? "rgba(71,85,105,0.16)" : "rgba(148,163,184,0.18)";
  const textColor = isLight ? "#334155" : "#cbd5e1";
  const lineColor = isLight ? "#b45309" : "#fbbf24";

  const buildPath = (seg: StSegment) => {
    const x1 = sx(seg.tStart);
    const y1 = sy(seg.sStart);
    const x2 = sx(seg.tEnd);
    const y2 = sy(seg.sEnd);
    if (seg.curve === "accel") {
      // Quadratic curve starting flat (v=0) and getting steeper
      return `M ${x1} ${y1} Q ${x1 + (x2 - x1) * 0.55} ${y1} ${x2} ${y2}`;
    }
    if (seg.curve === "decel") {
      // Quadratic curve starting steep and flattening (v=0)
      return `M ${x1} ${y1} Q ${x1 + (x2 - x1) * 0.45} ${y2} ${x2} ${y2}`;
    }
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`diagram-svg ${isLight ? "is-light" : "is-dark"}`}
      role="img"
      aria-label={ariaLabel ?? "Weg-Zeit-Diagramm"}
    >
      {title && (
        <text
          x={padL}
          y={16}
          fontSize="11.5"
          fontWeight="800"
          fill={isLight ? "#0f172a" : "#e2e8f0"}
        >
          {title}
        </text>
      )}

      {tTicks.map((t) => (
        <line
          key={`gt-${t}`}
          x1={sx(t)}
          y1={padT}
          x2={sx(t)}
          y2={height - padB}
          stroke={gridColor}
          strokeDasharray="3 4"
        />
      ))}
      {sTicks.map((s) => (
        <line
          key={`gs-${s}`}
          x1={padL}
          y1={sy(s)}
          x2={width - padR}
          y2={sy(s)}
          stroke={gridColor}
          strokeDasharray="3 4"
        />
      ))}

      {/* Axes */}
      <line x1={padL} y1={padT - 4} x2={padL} y2={height - padB} stroke={axisColor} strokeWidth="1.6" />
      <line x1={padL} y1={zeroY} x2={width - padR + 4} y2={zeroY} stroke={axisColor} strokeWidth="1.8" />

      {/* Slope triangle helper on first linear rising segment */}
      {showSlopeHint && segments[0] && (
        <g>
          <path
            d={`M ${sx(segments[0].tStart)} ${sy(segments[0].sStart)} H ${sx(segments[0].tEnd)} V ${sy(segments[0].sEnd)}`}
            fill="none"
            stroke="#34d399"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          <text
            x={(sx(segments[0].tStart) + sx(segments[0].tEnd)) / 2}
            y={sy(segments[0].sStart) + 14}
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="#34d399"
          >
            Δt
          </text>
          <text
            x={sx(segments[0].tEnd) + 6}
            y={(sy(segments[0].sStart) + sy(segments[0].sEnd)) / 2 + 3}
            fontSize="10"
            fontWeight="800"
            fill="#34d399"
          >
            Δs
          </text>
        </g>
      )}

      {/* Position curve */}
      {segments.map((seg, i) => (
        <path
          key={`st-${i}`}
          d={buildPath(seg)}
          fill="none"
          stroke={lineColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      ))}

      {segments.map((seg, i) => (
        <g key={`stp-${i}`}>
          <circle cx={sx(seg.tStart)} cy={sy(seg.sStart)} r="3.4" fill={lineColor} />
          <circle cx={sx(seg.tEnd)} cy={sy(seg.sEnd)} r="3.4" fill={lineColor} />
        </g>
      ))}

      {typeof cursorTime === "number" && (
        <line
          x1={sx(cursorTime)}
          y1={padT - 2}
          x2={sx(cursorTime)}
          y2={height - padB}
          stroke="#38bdf8"
          strokeWidth="2.2"
        />
      )}

      {tTicks.map((t) => (
        <text
          key={`tl-${t}`}
          x={sx(t)}
          y={height - padB + 15}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="600"
          fill={textColor}
        >
          {fmt(t, 0)}
        </text>
      ))}
      {sTicks.map((s) => (
        <text
          key={`sl-${s}`}
          x={padL - 7}
          y={sy(s) + 3.5}
          textAnchor="end"
          fontSize="10.5"
          fontWeight="600"
          fill={textColor}
        >
          {fmt(s, 0)}
        </text>
      ))}

      <text x={width - padR + 2} y={height - 6} textAnchor="end" fontSize="10.5" fontWeight="700" fill={textColor}>
        Zeit t ({tUnit})
      </text>
      <text x={6} y={padT + 8} fontSize="10" fontWeight="700" fill={textColor}>
        s ({sUnit})
      </text>
    </svg>
  );
}

export type DiagramHintVariant =
  | "constant"
  | "accelerated"
  | "braking"
  | "avg_stop"
  | "avg_trapezoid"
  | "bug";

export function DiagramCheatSheet({ variant }: { variant: DiagramHintVariant }) {
  const showTriangle =
    variant === "accelerated" ||
    variant === "braking" ||
    variant === "avg_stop" ||
    variant === "avg_trapezoid" ||
    variant === "bug";
  const showTrapezoid = variant === "avg_trapezoid";

  return (
    <div className="diagram-cheatsheet">
      <div className="cheatsheet-pair">
        {/* Mini v-t diagram: Area = Distance */}
        <div className="cs-card">
          <div className="cs-card-head">
            <strong>v-t-Diagramm</strong>
            <span>Fläche = Weg (s)</span>
          </div>
          <svg viewBox="0 0 180 96" className="cs-mini-svg" aria-hidden="true">
            <line x1="20" y1="12" x2="20" y2="74" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="20" y1="74" x2="170" y2="74" stroke="#94a3b8" strokeWidth="1.5" />
            {showTrapezoid ? (
              <>
                <rect x="26" y="48" width="128" height="26" fill="rgba(251,191,36,0.28)" stroke="#fbbf24" strokeWidth="1" />
                <polygon points="26,48 26,20 154,48" fill="rgba(52,211,153,0.28)" stroke="#34d399" strokeWidth="1" />
                <line x1="26" y1="20" x2="154" y2="48" stroke="#38bdf8" strokeWidth="2.5" />
                <line x1="26" y1="48" x2="154" y2="48" stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="4 3" />
                <text x="90" y="65" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fde68a">Rechteck</text>
                <text x="64" y="42" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6ee7b7">Dreieck</text>
              </>
            ) : showTriangle ? (
              <>
                <polygon points="26,74 150,20 150,74" fill="rgba(52,211,153,0.28)" stroke="#34d399" strokeWidth="1" />
                <line x1="26" y1="74" x2="150" y2="20" stroke="#38bdf8" strokeWidth="2.5" />
                <text x="112" y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6ee7b7">s = v·t ÷ 2</text>
              </>
            ) : (
              <>
                <rect x="26" y="28" width="124" height="46" fill="rgba(52,211,153,0.28)" stroke="#34d399" strokeWidth="1" />
                <line x1="26" y1="28" x2="150" y2="28" stroke="#38bdf8" strokeWidth="2.5" />
                <text x="88" y="55" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6ee7b7">s = v · t</text>
              </>
            )}
            <text x="168" y="88" textAnchor="end" fontSize="9" fill="#94a3b8">t</text>
            <text x="8" y="16" fontSize="9" fill="#94a3b8">v</text>
          </svg>
          <p className="cs-formula">
            {showTrapezoid
              ? "Trapez = Rechteck + Dreieck"
              : showTriangle
                ? "Dreieck: s = (v · t) ÷ 2"
                : "Rechteck: s = v · t · Dreieck: ÷ 2"}
          </p>
        </div>

        {/* Mini s-t diagram: Slope = Velocity */}
        <div className="cs-card">
          <div className="cs-card-head">
            <strong>s-t-Diagramm</strong>
            <span>Steigung = Tempo (v)</span>
          </div>
          <svg viewBox="0 0 180 96" className="cs-mini-svg" aria-hidden="true">
            <line x1="20" y1="12" x2="20" y2="74" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="20" y1="74" x2="170" y2="74" stroke="#94a3b8" strokeWidth="1.5" />
            <path d="M24,74 L86,26 H116 L158,74" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M24,74 H86 V26" fill="none" stroke="#34d399" strokeWidth="1.4" strokeDasharray="3 3" />
            <text x="55" y="70" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#6ee7b7">Δt</text>
            <text x="92" y="53" fontSize="8.5" fontWeight="800" fill="#6ee7b7">Δs</text>
            <text x="101" y="20" textAnchor="middle" fontSize="8.5" fill="#fde68a">Pause</text>
            <text x="148" y="47" textAnchor="middle" fontSize="8.5" fill="#fca5a5">zurück</text>
            <text x="168" y="88" textAnchor="end" fontSize="9" fill="#94a3b8">t</text>
            <text x="8" y="16" fontSize="9" fill="#94a3b8">s</text>
          </svg>
          <p className="cs-formula">Steil = schnell · flach = Pause</p>
        </div>
      </div>

      <div className="cheatsheet-when">
        <div>
          <span className="cs-badge is-vt">v-t</span>
          <p>
            <strong>Weg über Fläche</strong> rechnen – ideal bei Beschleunigen, Bremsen &amp; Etappen.{" "}
            {variant === "bug"
              ? "Fläche unter der t-Achse = rückwärts (−)."
              : "Unten = rückwärts."}
          </p>
        </div>
        <div>
          <span className="cs-badge is-st">s-t</span>
          <p>
            <strong>Position direkt ablesen</strong> – Steigung ist das Tempo (v = Δs ÷ Δt), fallend = zurück zum Start.
          </p>
        </div>
      </div>
    </div>
  );
}
