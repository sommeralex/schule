"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, ChevronDown, RotateCcw } from "lucide-react";

export default function Stage2DeadEnd1D({
  onUnlockNext,
  onInteract,
}: {
  onUnlockNext: () => void;
  onInteract?: () => void;
}) {
  const [sign, setSign] = useState<1 | -1>(1);
  const [visualAngle, setVisualAngle] = useState<number>(0); // 0 = +3, 180 = -3
  const [challengeAngle, setChallengeAngle] = useState<number>(0);
  const [blockedHit, setBlockedHit] = useState<boolean>(false);
  const [showWhy, setShowWhy] = useState<boolean>(false);
  const [dragging, setDragging] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const animRef = useRef<number>(0);

  const targetAngle = sign === 1 ? 0 : 180;

  // Smooth springy 180° flip animation for × (-1)
  useEffect(() => {
    let start: number | null = null;
    const from = visualAngle;
    const to = targetAngle;
    if (Math.abs(from - to) < 0.5) return;

    const duration = 380;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      // Ease out back slightly for snappy flip
      const eased = 1 - Math.pow(1 - p, 3);
      setVisualAngle(from + (to - from) * eased);
      if (p < 1) {
        animRef.current = requestAnimationFrame(step);
      }
    };
    animRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetAngle]);

  const handleFlip = () => {
    setBlockedHit(false);
    setChallengeAngle(0);
    setSign((s) => (s === 1 ? -1 : 1));
    onInteract?.();
  };

  const handleTryAngle = (deg: number) => {
    setChallengeAngle(deg);
    onInteract?.();
    if (deg >= 20 && deg <= 160) {
      setBlockedHit(true);
    } else if (deg === 180) {
      setBlockedHit(false);
      setSign(-1);
    } else if (deg === 0) {
      setBlockedHit(false);
      setSign(1);
    }
  };

  const cx = 350;
  const cy = 155;
  const unit = 56; // 3 units = 168px
  const len = 3 * unit;

  // Compute arrow tip: if user is trying the challenge slider, show the attempted lift slightly before hitting the 1D ceiling
  const displayAngle =
    challengeAngle > 0 && challengeAngle < 180
      ? Math.min(challengeAngle, 18) // Physically clamped near the 1D line!
      : visualAngle;

  const rad = (displayAngle * Math.PI) / 180;
  const tipX = cx + Math.cos(rad) * len;
  const tipY = cy - Math.sin(rad) * len;

  // Ghost target at 90° when blocked
  const ghost90Y = cy - len * 0.78;

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * 700;
    const sy = ((clientY - rect.top) / rect.height) * 250;
    const dx = sx - cx;
    const dy = cy - sy;
    let deg = Math.round((Math.atan2(Math.max(0, dy), dx) * 180) / Math.PI);
    deg = Math.max(0, Math.min(180, deg));
    handleTryAngle(deg);
  };

  return (
    <div className="cj-stage">
      <div className="cj-stage-intro">
        <p className="cj-lead">
          Auf dem Zahlenstrahl gibt es nur zwei Richtungen: <strong>vorwärts (+)</strong>{" "}
          und <strong>rückwärts (−)</strong>. Was passiert, wenn du dazwischen abbiegen willst?
        </p>
      </div>

      <div className={`cj-canvas-card ${blockedHit ? "is-blocked" : ""}`}>
        <div className="cj-canvas-status">
          <div className="cj-legend">
            <span className="cj-dot mint">Aktueller Pfeil: {sign === 1 ? "+3" : "−3"}</span>
          </div>
          {blockedHit ? (
            <span className="cj-badge error">
              <AlertTriangle size={15} /> 1D-Sackgasse! Kein Platz nach oben
            </span>
          ) : (
            <span className="cj-badge neutral">
              Nur die Linie existiert (1 Dimension)
            </span>
          )}
        </div>

        <svg
          ref={svgRef}
          viewBox="0 0 700 250"
          className="cj-svg draggable"
          style={{ touchAction: "none" }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            updateAngleFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            updateAngleFromPointer(e.clientX, e.clientY);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          role="img"
          aria-label="1D-Zahlenstrahl mit Vektorpfeil – Pfeilspitze im Bild ziehen"
        >
          <defs>
            <marker
              id="cjArrowMint"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10z" fill="#1f7a58" />
            </marker>
            <marker
              id="cjArrowCoral"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10z" fill="#d85c3b" />
            </marker>
          </defs>

          {/* 1D confinement band */}
          <rect
            x="60"
            y={cy - 22}
            width="580"
            height="44"
            rx="22"
            fill={blockedHit ? "rgba(216, 92, 59, 0.1)" : "rgba(24, 45, 43, 0.04)"}
            stroke={blockedHit ? "rgba(216, 92, 59, 0.45)" : "rgba(24, 45, 43, 0.14)"}
            strokeDasharray={blockedHit ? "6 4" : "none"}
          />

          {/* Ghost 90° attempt when blocked */}
          {blockedHit && (
            <g className="cj-ghost-90">
              <line
                x1={cx}
                y1={cy}
                x2={cx}
                y2={ghost90Y}
                stroke="#fb7185"
                strokeWidth="3"
                strokeDasharray="6 5"
              />
              <circle cx={cx} cy={ghost90Y} r="7" fill="#fb7185" opacity="0.5" />
              <text x={cx} y={ghost90Y - 16} textAnchor="middle" className="cj-svg-error">
                90°? Hier ist Nichts!
              </text>
            </g>
          )}

          {/* Number line */}
          <line x1="75" y1={cy} x2="625" y2={cy} className="cj-axis-line strong" />
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => {
            const x = cx + n * unit;
            return (
              <g key={n}>
                <line
                  x1={x}
                  y1={cy - 8}
                  x2={x}
                  y2={cy + 8}
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y={cy + 36}
                  textAnchor="middle"
                  className={`cj-svg-tick ${n === 0 ? "zero" : ""}`}
                >
                  {n > 0 ? `+${n}` : n === 0 ? "0" : `−${Math.abs(n)}`}
                </text>
              </g>
            );
          })}

          {/* 180° arc hint when flipping */}
          <path
            d={`M ${cx + 50} ${cy - 6} A 50 50 0 0 0 ${cx - 50} ${cy - 6}`}
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <text x={cx} y={cy - 62} textAnchor="middle" className="cj-svg-kicker">
            {blockedHit
              ? "DIE 1D-LINIE LÄSST DICH NICHT NACH OBEN!"
              : "180° SPRUNG BEI × (−1)"}
          </text>

          {/* Active Vector Arrow */}
          <line
            x1={cx}
            y1={cy}
            x2={tipX}
            y2={tipY}
            stroke={blockedHit ? "#d85c3b" : "#1f7a58"}
            strokeWidth="6"
            strokeLinecap="round"
            markerEnd={blockedHit ? "url(#cjArrowCoral)" : "url(#cjArrowMint)"}
          />
          <circle cx={cx} cy={cy} r="6" fill="#182d2b" />
        </svg>
      </div>

      {/* Controls */}
      <div className="cj-controls-box">
        <div className="cj-action-row">
          <button
            type="button"
            className="cj-primary-action"
            onClick={handleFlip}
          >
            <RotateCcw size={18} />
            <span>Mit (−1) multiplizieren → 180° Sprung</span>
          </button>

          <button
            type="button"
            className={`cj-challenge-btn ${blockedHit ? "hit" : ""}`}
            onClick={() => handleTryAngle(90)}
          >
            <span>Challenge: Um 90° nach oben drehen!</span>
          </button>
        </div>

        <div className="cj-slider-row">
          <label htmlFor="angle-1d-slider">
            <span>Oder versuch es selbst: Winkel einstellen</span>
            <strong>{challengeAngle}°</strong>
          </label>
          <input
            id="angle-1d-slider"
            type="range"
            min={0}
            max={180}
            step={5}
            value={challengeAngle}
            onChange={(e) => handleTryAngle(Number(e.target.value))}
          />
        </div>

        {blockedHit && (
          <div className="cj-unlock-banner">
            <div>
              <strong>Sackgasse erkannt!</strong>
              <p>
                Auf einer eindimensionalen Linie gibt es zwischen + und −
                einfach keinen Platz. Wir müssen die Linie nach oben verlassen.
              </p>
            </div>
            <button
              type="button"
              className="cj-unlock-btn"
              onClick={onUnlockNext}
            >
              <span>2. Dimension freischalten</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>

      {/* Information Hiding */}
      <div className="cj-disclosure">
        <button
          type="button"
          className="cj-disclosure-trigger"
          aria-expanded={showWhy}
          onClick={() => setShowWhy((v) => !v)}
        >
          <span>Was hat das mit „Wurzel aus −1“ zu tun?</span>
          <ChevronDown
            size={18}
            className={showWhy ? "rotated" : ""}
            aria-hidden="true"
          />
        </button>
        {showWhy && (
          <div className="cj-disclosure-body">
            <p>
              In der Schule fragt man oft: „Welche Zahl ergibt mit sich selbst
              malgenommen −1?“ Auf dem Zahlenstrahl gibt es keine: (+1)·(+1) = +1
              und (−1)·(−1) = +1. Geometrisch heißt das: Du suchst einen{" "}
              <strong>halben 180°-Sprung</strong> – also eine{" "}
              <strong>90°-Drehung</strong>!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
