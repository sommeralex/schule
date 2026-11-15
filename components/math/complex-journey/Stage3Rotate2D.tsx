"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Move, RotateCcw, RotateCw } from "lucide-react";

type PlaneMode = "step" | "drag";

const STEP_LABELS = [
  { expr: "+1", desc: "Start auf der reellen Achse (0°)" },
  { expr: "+i", desc: "1× mit i gedreht → 90° nach oben!" },
  { expr: "i² = −1", desc: "2× mit i gedreht → 180° nach links!" },
  { expr: "i³ = −i", desc: "3× mit i gedreht → 270° nach unten!" },
  { expr: "i⁴ = +1", desc: "4× mit i gedreht → 360° zurück am Start!" },
];

export default function Stage3Rotate2D({
  onInteract,
}: {
  onInteract?: () => void;
}) {
  const [mode, setMode] = useState<PlaneMode>("step");
  const [stepCount, setStepCount] = useState<number>(0);
  const [visualAngleDeg, setVisualAngleDeg] = useState<number>(0);
  const [dragVec, setDragVec] = useState<{ a: number; b: number }>({
    a: 2.0,
    b: 1.5,
  });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showWhy, setShowWhy] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const animRef = useRef<number>(0);

  const targetAngleDeg = stepCount * 90;

  // Smooth 60fps angular animation in step mode
  useEffect(() => {
    if (mode !== "step") return;
    let start: number | null = null;
    const from = visualAngleDeg;
    const to = targetAngleDeg;
    if (Math.abs(from - to) < 0.2) {
      setVisualAngleDeg(to);
      return;
    }

    const duration = 450;
    const animate = (ts: number) => {
      if (start === null) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVisualAngleDeg(from + (to - from) * eased);
      if (p < 1) {
        animRef.current = requestAnimationFrame(animate);
      }
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetAngleDeg, mode]);

  const cx = 250;
  const cy = 190;
  const unit = 56; // 1 unit = 56px in SVG

  const handleMultiplyI = () => {
    setStepCount((c) => c + 1);
    onInteract?.();
  };

  const handleResetSteps = () => {
    setStepCount(0);
    onInteract?.();
  };

  // Drag & Drop math
  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = 500 / rect.width;
    const scaleY = 380 / rect.height;
    const svgX = (clientX - rect.left) * scaleX;
    const svgY = (clientY - rect.top) * scaleY;
    const rawA = (svgX - cx) / unit;
    const rawB = (cy - svgY) / unit;
    const clampedA = Math.max(-3.2, Math.min(3.2, Math.round(rawA * 10) / 10));
    const clampedB = Math.max(-2.6, Math.min(2.6, Math.round(rawB * 10) / 10));
    setDragVec({ a: clampedA, b: clampedB });
  };

  const currentStepMod = stepCount % 4;
  const stepInfo = STEP_LABELS[stepCount === 0 ? 0 : currentStepMod === 0 ? 4 : currentStepMod];

  // Active vector coordinates in SVG
  const stepRad = (visualAngleDeg * Math.PI) / 180;
  const activeA =
    mode === "step" ? Math.cos(stepRad) * 2.2 : dragVec.a;
  const activeB =
    mode === "step" ? Math.sin(stepRad) * 2.2 : dragVec.b;

  const tipX = cx + activeA * unit;
  const tipY = cy - activeB * unit;

  // Ghost 90° rotated vector in drag mode: i * (a + bi) = -b + ai
  const rotTipX = cx + -dragVec.b * unit;
  const rotTipY = cy - dragVec.a * unit;

  const lengthR = Math.hypot(dragVec.a, dragVec.b);
  let angleDeg = (Math.atan2(dragVec.b, dragVec.a) * 180) / Math.PI;
  if (angleDeg < 0) angleDeg += 360;

  return (
    <div className="cj-stage">
      <div className="cj-stage-intro">
        <p className="cj-lead">
          Das <strong>i</strong> ist kein geheimnisvolles Gespenst – es ist der
          einfache Geometrie-Befehl:{" "}
          <strong>„Drehe den Pfeil um 90° gegen den Uhrzeigersinn.“</strong>
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="cj-toolbar">
        <div className="cj-segmented" role="tablist" aria-label="2D-Ebene Modus">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "step"}
            className={mode === "step" ? "active" : ""}
            onClick={() => {
              setMode("step");
              onInteract?.();
            }}
          >
            <RotateCw size={16} />
            <span>90°-Dreh-Befehl (× i)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "drag"}
            className={mode === "drag" ? "active" : ""}
            onClick={() => {
              setMode("drag");
              onInteract?.();
            }}
          >
            <Move size={16} />
            <span>Pfeil frei ziehen</span>
          </button>
        </div>
      </div>

      <div className="cj-plane-layout">
        {/* 2D Interactive SVG Coordinate System */}
        <div className="cj-canvas-card cj-plane-card">
          <svg
            ref={svgRef}
            viewBox="0 0 500 380"
            className={`cj-svg ${mode === "drag" ? "draggable" : ""}`}
            style={{ touchAction: mode === "drag" ? "none" : "auto" }}
            onPointerDown={(e) => {
              if (mode !== "drag") return;
              e.currentTarget.setPointerCapture(e.pointerId);
              setIsDragging(true);
              updateFromPointer(e.clientX, e.clientY);
              onInteract?.();
            }}
            onPointerMove={(e) => {
              if (mode !== "drag" || !isDragging) return;
              updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerCancel={() => setIsDragging(false)}
            role="img"
            aria-label="2D Zahlenebene mit reeller und imaginärer Achse"
          >
            <defs>
              <marker
                id="cjPlaneArrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M0 0L10 5L0 10z" fill="#a855f7" />
              </marker>
              <marker
                id="cjGhostArrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto"
              >
                <path d="M0 0L10 5L0 10z" fill="#22d3ee" />
              </marker>
            </defs>

            {/* Grid lines */}
            {[-3, -2, -1, 1, 2, 3].map((n) => (
              <g key={n}>
                <line
                  x1={cx + n * unit}
                  y1={20}
                  x2={cx + n * unit}
                  y2={360}
                  stroke="#e7ebe5"
                />
                {Math.abs(n) <= 2 && (
                  <line
                    x1={30}
                    y1={cy + n * unit}
                    x2={470}
                    y2={cy + n * unit}
                    stroke="#e7ebe5"
                  />
                )}
              </g>
            ))}

            {/* Unit circle in step mode */}
            {mode === "step" && (
              <circle
                cx={cx}
                cy={cy}
                r={2.2 * unit}
                fill="none"
                stroke="rgba(111, 63, 166, 0.25)"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
            )}

            {/* Axes */}
            <line
              x1="30"
              y1={cy}
              x2="470"
              y2={cy}
              stroke="#1f7a58"
              strokeWidth="2"
            />
            <line
              x1={cx}
              y1="20"
              x2={cx}
              y2="360"
              stroke="#6f3fa6"
              strokeWidth="2"
            />

            <text x="466" y={cy - 10} textAnchor="end" className="cj-axis-tag mint">
              Reell (Links / Rechts)
            </text>
            <text x={cx + 12} y="34" className="cj-axis-tag purple">
              Imaginär (Oben / Unten)
            </text>

            {/* Cardinal labels in step mode */}
            {mode === "step" && (
              <g className="cj-cardinals">
                <text x={cx + 2.2 * unit + 18} y={cy + 6}>
                  +1
                </text>
                <text x={cx - 2.2 * unit - 26} y={cy + 6}>
                  −1
                </text>
                <text x={cx + 14} y={cy - 2.2 * unit + 6}>
                  +i
                </text>
                <text x={cx + 14} y={cy + 2.2 * unit + 10}>
                  −i
                </text>
              </g>
            )}

            {/* Ghost 90° preview in drag mode */}
            {mode === "drag" && (
              <g opacity="0.55">
                <line
                  x1={cx}
                  y1={cy}
                  x2={rotTipX}
                  y2={rotTipY}
                  stroke="#22d3ee"
                  strokeWidth="3"
                  strokeDasharray="5 5"
                  markerEnd="url(#cjGhostArrow)"
                />
                <text
                  x={rotTipX + 10}
                  y={rotTipY - 8}
                  fill="#22d3ee"
                  fontSize="13"
                  fontWeight="700"
                >
                  i · z (90°)
                </text>
              </g>
            )}

            {/* Main Complex Vector */}
            <line
              x1={cx}
              y1={cy}
              x2={tipX}
              y2={tipY}
              stroke="#a855f7"
              strokeWidth="5.5"
              strokeLinecap="round"
              markerEnd="url(#cjPlaneArrow)"
            />

            {/* Draggable Handle */}
            <circle
              cx={tipX}
              cy={tipY}
              r={mode === "drag" ? 13 : 7}
              fill={mode === "drag" ? "rgba(111, 63, 166, 0.22)" : "#6f3fa6"}
              stroke="#6f3fa6"
              strokeWidth="2.5"
            />
            {mode === "drag" && (
              <circle cx={tipX} cy={tipY} r="5" fill="#6f3fa6" />
            )}
            <circle cx={cx} cy={cy} r="5" fill="#182d2b" />
          </svg>
        </div>

        {/* Right Side Panel */}
        <div className="cj-side-panel">
          {mode === "step" ? (
            <>
              <div className="cj-step-counter">
                <span>SCHRITTZÄHLER</span>
                <strong>{stepCount}× mit i multipliziert</strong>
              </div>

              <div className="cj-big-result purple">
                <span>Aktuelle Position</span>
                <strong>{stepInfo.expr}</strong>
                <p>{stepInfo.desc}</p>
              </div>

              {currentStepMod === 2 && stepCount > 0 && (
                <div className="cj-aha-pill">
                  Aha! <strong>i² = −1</strong> heißt nur: zweimal 90° gedreht =
                  180°!
                </div>
              )}

              <div className="cj-step-buttons">
                <button
                  type="button"
                  className="cj-primary-action full"
                  onClick={handleMultiplyI}
                >
                  <RotateCw size={18} />
                  <span>Mit i multiplizieren (90° drehen)</span>
                </button>
                <button
                  type="button"
                  className="cj-secondary-action"
                  onClick={handleResetSteps}
                  disabled={stepCount === 0}
                >
                  <RotateCcw size={16} />
                  <span>Zurück auf +1</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="cj-step-counter">
                <span>PFEIL-ZIEH-MODUS</span>
                <strong>Zieh die Spitze über die Fläche!</strong>
              </div>

              <div className="cj-big-result purple">
                <span>Komplexe Zahl z</span>
                <strong>
                  {dragVec.a.toFixed(1)} {dragVec.b < 0 ? "−" : "+"}{" "}
                  {Math.abs(dragVec.b).toFixed(1)}·i
                </strong>
              </div>

              <div className="cj-polar-grid">
                <div>
                  <span>Länge (Stärke)</span>
                  <strong>{lengthR.toFixed(2)}</strong>
                </div>
                <div>
                  <span>Winkel (Drehung)</span>
                  <strong>{Math.round(angleDeg)}°</strong>
                </div>
              </div>

              <p className="cj-side-hint">
                Der gestrichelte <strong style={{ color: "#22d3ee" }}>cyan</strong>{" "}
                Pfeil zeigt dir live, wo <strong>i · z</strong> (genau 90° weiter)
                landet.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Information Hiding */}
      <div className="cj-disclosure">
        <button
          type="button"
          className="cj-disclosure-trigger"
          aria-expanded={showWhy}
          onClick={() => setShowWhy((v) => !v)}
        >
          <span>Warum „imaginär“? Ist das überhaupt echt?</span>
          <ChevronDown
            size={18}
            className={showWhy ? "rotated" : ""}
            aria-hidden="true"
          />
        </button>
        {showWhy && (
          <div className="cj-disclosure-body">
            <p>
              Der Name „imaginär“ ist ein unglücklicher Spitzname aus dem 17.
              Jahrhundert, weil man sich damals keine Zahl „oberhalb des
              Zahlenstrahls“ vorstellen konnte. Heute wissen wir: Die zweite
              Richtung ist genauso real wie „Norden“ auf einer Landkarte, wenn
              „Osten“ schon belegt ist.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
