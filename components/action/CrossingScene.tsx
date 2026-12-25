"use client";

import type { ReactNode } from "react";
import {
  AlertTriangle,
  Car,
  Eye,
  EyeOff,
  ShieldCheck,
  Timer,
  TrainFront,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  formatCountdown,
  formatDe,
  type MissionPhase,
  type TrainScenario,
} from "./scenarios";

interface CrossingSceneProps {
  scenario: TrainScenario;
  phase: MissionPhase;
  remainingSeconds: number;
  progress: number; // 0..1
  noTimerMode: boolean;
  muted: boolean;
  onToggleMute: () => void;
  feedbackShake: boolean;
  showScene: boolean;
  onToggleScene: () => void;
  briefingOverlay?: ReactNode;
}

export default function CrossingScene({
  scenario,
  phase,
  remainingSeconds,
  progress,
  noTimerMode,
  muted,
  onToggleMute,
  feedbackShake,
  showScene,
  onToggleScene,
  briefingOverlay,
}: CrossingSceneProps) {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const trainDepth = Math.pow(clampedProgress, 1.8);
  const trainScale =
    phase === "briefing"
      ? 0.22
      : phase === "solved"
        ? 0.65
        : phase === "timeout"
          ? 1.15
          : 0.2 + trainDepth * 0.95;

  const trainX = 480;
  const trainY =
    phase === "briefing"
      ? 148
      : phase === "solved"
        ? 192
        : phase === "timeout"
          ? 248
          : 145 + trainDepth * 105;

  const beamSpread = 95 + trainDepth * 420;
  const beamOpacity =
    phase === "timeout" ? 0.85 : 0.18 + trainDepth * 0.52;

  const liveDistanceM = Math.max(
    0,
    Math.round(scenario.distanceM * (1 - clampedProgress)),
  );
  const isCritical = phase === "running" && !noTimerMode && remainingSeconds <= 15;
  const warnThreshold = Math.min(35, scenario.countdownSeconds * 0.3);
  const isWarning =
    phase === "running" &&
    !noTimerMode &&
    remainingSeconds > 15 &&
    remainingSeconds <= warnThreshold;
  const isSolved = phase === "solved";
  const isCrashed = phase === "timeout";

  const isRollCar = isSolved && scenario.visualEscapeType === "roll_car";
  const isRunSolo = isSolved && scenario.visualEscapeType === "run_solo";
  const isRunFamily = isSolved && scenario.visualEscapeType === "run_family";
  const isAnyoneOnFootSafe = isRunSolo || isRunFamily;

  const solvedPillLabel =
    scenario.visualEscapeType === "roll_car"
      ? "Auto frei"
      : scenario.visualEscapeType === "run_family"
        ? "Alle 4 sicher"
        : "In Deckung";

  const correctMeta =
    scenario.correctOption === "optionA" ? scenario.optionA : scenario.optionB;

  const trainLeftPct =
    phase === "timeout"
      ? 78
      : isSolved
        ? 58
        : clampedProgress * 78;

  const isBriefingHero = phase === "briefing" && Boolean(briefingOverlay);
  const sceneSvg = (
    <svg
      viewBox="80 115 800 250"
      preserveAspectRatio="xMidYMid slice"
      className="crossing-svg"
      role="img"
      aria-label={`Nachtszene am Bahnübergang: ${scenario.title}`}
    >
      <defs>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#070b14" />
          <stop offset="52%" stopColor="#121e33" />
          <stop offset="100%" stopColor="#261b29" />
        </linearGradient>
        <radialGradient id="horizonGlow" cx="50%" cy="38%" r="48%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity={0.12 + trainDepth * 0.35} />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity={0.05 + trainDepth * 0.14} />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#151b24" />
          <stop offset="100%" stopColor="#0c1017" />
        </linearGradient>
        <linearGradient id="beamCone" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#fff7d6" stopOpacity={beamOpacity} />
          <stop offset="55%" stopColor="#fde047" stopOpacity={beamOpacity * 0.35} />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="redGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff3b3b" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ff3b3b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hazardGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#facc15" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="crashFlash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7ed" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0.6" />
        </linearGradient>
      </defs>

      <rect width="960" height="400" fill="url(#nightSky)" />
      <rect width="960" height="240" fill="url(#horizonGlow)" />
      <path
        d="M0 150 L55 124 L95 142 L150 112 L210 138 L275 118 L345 140 L400 132 L440 144 L520 144 L560 128 L620 140 L690 112 L755 136 L825 116 L895 138 L960 122 L960 165 L0 165 Z"
        fill="#0b1320"
      />
      <rect y="148" width="960" height="252" fill="url(#groundGrad)" />
      <polygon points="0,248 960,248 960,336 0,336" fill="#1e242e" />
      <line
        x1="0"
        y1="292"
        x2="960"
        y2="292"
        stroke="rgba(226,232,240,0.22)"
        strokeWidth="3"
        strokeDasharray="24 20"
      />
      <polygon points="452,148 508,148 770,400 190,400" fill="#252932" />

      <g stroke="#3d3129" strokeLinecap="round">
        {[0.06, 0.12, 0.19, 0.27, 0.36, 0.47, 0.59, 0.72, 0.86, 1.0].map(
          (t, idx) => {
            const y = 148 + t * t * 245;
            const halfW = 14 + t * t * 225;
            const strokeW = 2 + t * 11;
            return (
              <line
                key={idx}
                x1={480 - halfW}
                y1={y}
                x2={480 + halfW}
                y2={y}
                strokeWidth={strokeW}
              />
            );
          },
        )}
      </g>

      <g fill="none">
        <line x1="466" y1="148" x2="295" y2="400" stroke="#94a3b8" strokeWidth="5" />
        <line x1="494" y1="148" x2="665" y2="400" stroke="#94a3b8" strokeWidth="5" />
        <line x1="467" y1="148" x2="300" y2="400" stroke="#e2e8f0" strokeWidth="1.6" opacity="0.65" />
        <line x1="493" y1="148" x2="660" y2="400" stroke="#e2e8f0" strokeWidth="1.6" opacity="0.65" />
      </g>

      <polygon
        points={`${trainX - 18 * trainScale},${trainY} ${trainX + 18 * trainScale},${trainY} ${trainX + beamSpread},400 ${trainX - beamSpread},400`}
        fill="url(#beamCone)"
        style={{ pointerEvents: "none" }}
      />

      <g
        className="scene-train"
        transform={`translate(${trainX}, ${trainY}) scale(${trainScale})`}
      >
        <ellipse cx="0" cy="0" rx="110" ry="70" fill="url(#horizonGlow)" opacity="0.6" />
        <rect x="-68" y="-108" width="136" height="122" rx="22" fill="#1f2937" stroke="#475569" strokeWidth="3" />
        <path d="M-66 -42 H66 V-8 H-66 Z" fill="#dc2626" />
        <path d="M-60 -106 Q0 -124 60 -106 L64 -84 H-64 Z" fill="#b91c1c" />
        <rect x="-46" y="-82" width="92" height="32" rx="8" fill="#0b1120" stroke="#64748b" strokeWidth="2" />
        <path d="M-24 -116 L0 -140 L24 -116 M-30 -140 H30" fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
        <circle cx="0" cy="-94" r="9" fill="#fffbeb" />
        <circle cx="-40" cy="2" r="12" fill="#fffbeb" />
        <circle cx="40" cy="2" r="12" fill="#fffbeb" />
        <circle cx="-40" cy="2" r="34" fill="#fde047" opacity="0.38" />
        <circle cx="40" cy="2" r="34" fill="#fde047" opacity="0.38" />
      </g>

      {[
        { x: 185, y: 205 },
        { x: 775, y: 205 },
      ].map((sig, i) => (
        <g key={sig.x} transform={`translate(${sig.x}, ${sig.y})`}>
          <rect x="-4" y="-12" width="8" height="105" fill="#cbd5e1" rx="2" />
          <g transform={i === 0 ? "translate(4, 24)" : "translate(-168, 24)"}>
            <rect width="164" height="9" rx="3" fill="#f8fafc" stroke="#1e293b" strokeWidth="1" />
            {[0, 32, 64, 96, 128].map((sx) => (
              <rect key={sx} x={sx} width="16" height="9" fill="#ef4444" />
            ))}
          </g>
          <g transform="translate(0, -10)">
            <rect x="-24" y="-5" width="48" height="10" fill="#f8fafc" transform="rotate(45)" rx="2" />
            <rect x="-24" y="-5" width="48" height="10" fill="#f8fafc" transform="rotate(-45)" rx="2" />
            <rect x="-20" y="-2.5" width="40" height="5" fill="#dc2626" transform="rotate(45)" rx="1" />
            <rect x="-20" y="-2.5" width="40" height="5" fill="#dc2626" transform="rotate(-45)" rx="1" />
          </g>
          <g transform="translate(0, -40)">
            <rect x="-24" y="-11" width="48" height="22" rx="11" fill="#0f172a" stroke="#475569" strokeWidth="2" />
            <circle cx="-11" cy="0" r="6" fill="#ff2d2d" className="crossing-blink-a" />
            <circle cx="-11" cy="0" r="24" fill="url(#redGlow)" className="crossing-blink-a" />
            <circle cx="11" cy="0" r="6" fill="#ff2d2d" className="crossing-blink-b" />
            <circle cx="11" cy="0" r="24" fill="url(#redGlow)" className="crossing-blink-b" />
          </g>
        </g>
      ))}

      <g
        className="scene-car"
        transform={
          isCrashed
            ? "translate(495, 294) rotate(8)"
            : isRollCar
              ? "translate(725, 296)"
              : "translate(480, 296)"
        }
        style={{ transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)" }}
      >
        <ellipse cx="0" cy="36" rx="112" ry="15" fill="rgba(0,0,0,0.65)" />
        <g className="car-steam" transform="translate(76, -12)">
          <circle cx="0" cy="0" r="9" fill="#cbd5e1" opacity="0.28" />
          <circle cx="12" cy="-16" r="13" fill="#e2e8f0" opacity="0.2" />
        </g>
        <path
          d="M-98 24 L-94 -6 Q-90 -18 -72 -20 L-46 -46 Q-36 -56 -16 -56 H32 Q50 -56 60 -42 L80 -18 L96 -12 Q106 -6 106 8 V24 Z"
          fill="#3b82f6"
          stroke="#93c5fd"
          strokeWidth="2"
        />
        <path d="M-64 -20 L-42 -44 Q-35 -50 -20 -50 H-6 V-20 Z" fill="#0f172a" opacity="0.88" />
        <path d="M2 -50 H30 Q42 -50 50 -40 L64 -20 H2 Z" fill="#0f172a" opacity="0.88" />
        {!isAnyoneOnFootSafe && (
          <g>
            {scenario.sceneVariant === "family" ? (
              <>
                <rect x="-56" y="-36" width="17" height="16" rx="4" fill="#f59e0b" />
                <circle cx="-47" cy="-38" r="6" fill="#fde68a" />
                <rect x="-34" y="-36" width="17" height="16" rx="4" fill="#f97316" />
                <circle cx="-25" cy="-38" r="6" fill="#fed7aa" />
                <circle cx="18" cy="-39" r="7.5" fill="#e2e8f0" />
                <circle cx="42" cy="-39" r="7.5" fill="#e2e8f0" />
              </>
            ) : (
              <circle cx="30" cy="-39" r="8" fill="#e2e8f0" />
            )}
          </g>
        )}
        <circle cx="-60" cy="24" r="18" fill="#0b1120" stroke="#64748b" strokeWidth="4" />
        <circle cx="60" cy="24" r="18" fill="#0b1120" stroke="#64748b" strokeWidth="4" />
        <circle cx="-93" cy="5" r="7" fill="#facc15" className="hazard-blink" />
        <circle cx="-93" cy="5" r="22" fill="url(#hazardGlow)" className="hazard-blink" />
        <circle cx="99" cy="6" r="7" fill="#facc15" className="hazard-blink" />
        <circle cx="99" cy="6" r="22" fill="url(#hazardGlow)" className="hazard-blink" />
      </g>

      {isRunFamily && (
        <g transform="translate(170, 315)" fill="#6ee7b7">
          <circle cx="-30" cy="-32" r="8" />
          <rect x="-38" y="-22" width="16" height="28" rx="6" />
          <circle cx="-8" cy="-19" r="6" />
          <rect x="-14" y="-12" width="12" height="18" rx="5" />
          <circle cx="14" cy="-32" r="8" />
          <rect x="6" y="-22" width="16" height="28" rx="6" />
          <circle cx="34" cy="-19" r="6" />
          <rect x="28" y="-12" width="12" height="18" rx="5" />
        </g>
      )}

      {isRunSolo && (
        <g transform="translate(175, 315)" fill="#6ee7b7">
          <circle cx="0" cy="-34" r="9" />
          <rect x="-9" y="-23" width="18" height="30" rx="6" />
        </g>
      )}

      {isCrashed && (
        <g>
          <rect width="960" height="400" fill="#7f1d1d" opacity="0.48" />
          <polygon
            points="480,155 512,218 582,190 546,248 620,274 542,292 562,348 492,312 454,364 432,302 360,322 402,268 340,224 416,226 420,162 462,210"
            fill="url(#crashFlash)"
            stroke="#fef08a"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );

  return (
    <div
      className={[
        "crossing-stage",
        isBriefingHero ? "is-briefing-hero" : "",
        phase === "running" ? "is-sticky" : "",
        isCritical ? "is-critical" : "",
        isWarning ? "is-warning" : "",
        isCrashed ? "is-crashed" : "",
        isSolved ? "is-rescued" : "",
        feedbackShake ? "is-shake" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {isBriefingHero ? (
        <>
          {/* Clean visual strip — zero text overlapping the tracks or signals */}
          <div className="briefing-visual-strip">
            {sceneSvg}
            <div className="briefing-hero-top">
              <span className="briefing-hero-badge">
                {scenario.code} · {scenario.difficulty.toUpperCase()}
              </span>
              <button
                type="button"
                className={`crash-icon-btn ${muted ? "is-muted" : ""}`}
                onClick={onToggleMute}
                aria-label={muted ? "Sound einschalten" : "Sound stummschalten"}
                title={muted ? "Sound an" : "Ton aus"}
              >
                {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
              </button>
            </div>
          </div>

          {/* Solid dark high-contrast briefing content directly below */}
          <div className="briefing-hero-content">{briefingOverlay}</div>
        </>
      ) : (
        <>
          <div className="crash-bar-shell">
            <div
              className={[
                "crash-timer",
                noTimerMode ? "is-calm" : isCritical ? "is-critical" : isWarning ? "is-warning" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-live="off"
            >
              <Timer size={15} aria-hidden="true" />
              <span>{noTimerMode ? "Übung" : formatCountdown(remainingSeconds)}</span>
            </div>

            <div
              className="crash-track-area"
              role="progressbar"
              aria-label={`Zug nähert sich dem Auto: noch ${liveDistanceM} m`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(clampedProgress * 100)}
            >
              <div className="crash-track-meta">
                <span>{scenario.code} · {scenario.progressMetaLabel}</span>
                <strong>
                  {phase === "timeout" ? "0 m · Aufprall" : `${liveDistanceM} m`}
                </strong>
              </div>
              <div className="crash-track">
                <div
                  className={`crash-fill ${isCritical ? "is-critical" : isSolved ? "is-safe" : ""}`}
                  style={{ width: `${Math.round(trainLeftPct)}%` }}
                />
                <span
                  className="crash-train-dot"
                  style={{ left: `${trainLeftPct}%` }}
                  aria-hidden="true"
                >
                  <TrainFront size={13} />
                </span>
                <span
                  className={`crash-car-target ${isSolved ? "is-safe" : isCrashed ? "is-crash" : ""}`}
                  aria-hidden="true"
                >
                  <i className="crash-signal-dot" />
                  {isSolved ? (
                    <span className="crash-pill is-safe">{solvedPillLabel}</span>
                  ) : isCrashed ? (
                    <span className="crash-pill is-crash">Aufprall</span>
                  ) : (
                    <Car size={14} />
                  )}
                </span>
              </div>
            </div>

            <div className="crash-actions">
              <button
                type="button"
                className={`crash-icon-btn ${muted ? "is-muted" : ""}`}
                onClick={onToggleMute}
                aria-label={muted ? "Sound einschalten" : "Sound stummschalten"}
                title={muted ? "Sound an" : "Ton aus"}
              >
                {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
              </button>

              <button
                type="button"
                className={`crash-scene-btn ${showScene ? "is-active" : ""}`}
                onClick={onToggleScene}
                aria-expanded={showScene}
                aria-label={showScene ? "2D-Szene ausblenden" : "2D-Szene einblenden"}
                title={showScene ? "Szene ausblenden" : "Szene zeigen"}
              >
                {showScene ? <EyeOff size={16} /> : <Eye size={16} />}
                <span className="crash-btn-label">{showScene ? "Aus" : "Szene"}</span>
              </button>
            </div>
          </div>

          {showScene && (
            <div className="expanded-scene-wrap">{sceneSvg}</div>
          )}

          {isCrashed && (
            <div className="scene-status-banner is-crash" role="alert">
              <AlertTriangle size={18} />
              <span>
                <strong>Zeit abgelaufen!</strong>{" "}
                {scenario.motionType === "avg_stop" || scenario.motionType === "avg_trapezoid" ? (
                  <>
                    Gesamtweg <b>{scenario.distanceM} m</b> in <b>{scenario.arrivalSeconds} s</b> →
                    Durchschnitt <b>{formatDe(scenario.targetMetric.value)} m/s</b>!
                  </>
                ) : scenario.motionType === "braking" ? (
                  <>
                    Der Bremsweg beträgt <b>{formatDe(scenario.targetMetric.value)} m</b> –{" "}
                    <b>{formatDe(scenario.targetMetric.value - scenario.distanceM)} m</b> länger als
                    der Abstand ({scenario.distanceM} m).
                  </>
                ) : (
                  <>
                    Zug hätte euch nach <b>{formatDe(scenario.arrivalSeconds)} s</b> erreicht.
                  </>
                )}
              </span>
            </div>
          )}

          {isSolved && (
            <div className="scene-status-banner is-safe" role="status">
              <ShieldCheck size={18} />
              <span>
                <strong>{correctMeta.winTitle}</strong> {correctMeta.outcomeText}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
