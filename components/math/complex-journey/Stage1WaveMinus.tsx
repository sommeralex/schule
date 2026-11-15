"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Sparkles, Volume2, VolumeX } from "lucide-react";

type WaveMode = "only-plus" | "plus-minus";

export default function Stage1WaveMinus({
  onInteract,
}: {
  onInteract?: () => void;
}) {
  const [mode, setMode] = useState<WaveMode>("only-plus");
  const [wave2Enabled, setWave2Enabled] = useState<boolean>(false);
  const [phaseDeg, setPhaseDeg] = useState<number>(0);
  const [time, setTime] = useState<number>(0);
  const [soundOn, setSoundOn] = useState<boolean>(false);
  const [showWhy, setShowWhy] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; phase: number } | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainSumRef = useRef<GainNode | null>(null);

  // Smooth 60fps wave scroll
  useEffect(() => {
    let frameId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setTime((t) => (t + dt * 2.4) % (Math.PI * 2));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const phaseRad = (phaseDeg * Math.PI) / 180;
  // In Mode A: wave = 2 + 2 * sin(...) -> range [0, +4] (always positive!)
  // In Mode B: wave = 4 * sin(...)     -> range [-4, +4]
  const isCancelled =
    wave2Enabled && mode === "plus-minus" && Math.abs(phaseDeg - 180) <= 6;
  const effectivePhase = isCancelled ? Math.PI : phaseRad;
  const cancellationQuality =
    wave2Enabled && mode === "plus-minus"
      ? Math.max(0, 1 - Math.abs(phaseDeg - 180) / 180)
      : 0;

  // Normalized loudness (0..1):
  // Only Wave 1 -> 0.50 (normale Lautstärke)
  // Wave 1 + Wave 2 in Mode B -> 1.0 (0° doppelt so laut!) down to 0.0 (180° Stille!)
  // Wave 1 + Wave 2 in Mode A -> never reaches 0 (stays >= 0.45 up to 1.0!)
  const loudnessFactor = !wave2Enabled
    ? 0.5
    : mode === "plus-minus"
      ? Math.abs(Math.cos(effectivePhase / 2))
      : 0.45 + 0.55 * Math.abs(Math.cos(effectivePhase / 2));

  // Update Web Audio gain live when slider moves
  useEffect(() => {
    if (!gainSumRef.current || !audioCtxRef.current) return;
    const amp = loudnessFactor * 0.22;
    gainSumRef.current.gain.setTargetAtTime(
      amp,
      audioCtxRef.current.currentTime,
      0.03
    );
  }, [loudnessFactor]);

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close();
    };
  }, []);

  const toggleSound = async () => {
    if (soundOn) {
      audioCtxRef.current?.close();
      audioCtxRef.current = null;
      gainSumRef.current = null;
      setSoundOn(false);
      return;
    }
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 260;
      const amp = loudnessFactor * 0.22;
      gain.gain.value = amp;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      await ctx.resume();
      audioCtxRef.current = ctx;
      gainSumRef.current = gain;
      setSoundOn(true);
      onInteract?.();
    } catch {
      setSoundOn(false);
    }
  };

  // Build SVG wave paths
  const points = 160;
  const width = 620;
  const startX = 40;

  const buildPath = (
    fn: (xNorm: number) => number,
    centerY: number,
    scaleY: number
  ) => {
    let d = "";
    for (let i = 0; i <= points; i++) {
      const u = i / points;
      const x = startX + u * width;
      const val = fn(u);
      const y = centerY - val * scaleY;
      d += `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)} `;
    }
    return d;
  };

  const wave1 = (u: number) => {
    const theta = u * Math.PI * 4 - time;
    return mode === "only-plus"
      ? 2 + 2 * Math.sin(theta)
      : 4 * Math.sin(theta);
  };

  const wave2 = (u: number) => {
    const theta = u * Math.PI * 4 - time + effectivePhase;
    return mode === "only-plus"
      ? 2 + 2 * Math.sin(theta)
      : 4 * Math.sin(theta);
  };

  const waveSum = (u: number) =>
    wave2Enabled ? wave1(u) + wave2(u) : wave1(u);

  const pathA = buildPath(wave1, mode === "only-plus" ? 98 : 78, 9);
  const pathB = buildPath(wave2, mode === "only-plus" ? 98 : 78, 9);
  const pathSum = buildPath(waveSum, mode === "only-plus" ? 235 : 205, 8);

  const zeroYTop = mode === "only-plus" ? 98 : 78;
  const zeroYBottom = mode === "only-plus" ? 235 : 205;

  const sampleA = wave1(0.5);
  const sampleB = wave2Enabled ? wave2(0.5) : 0;
  const sampleSum = sampleA + sampleB;

  const handleModeChange = (next: WaveMode) => {
    setMode(next);
    onInteract?.();
  };

  const handlePhaseChange = (deg: number) => {
    setPhaseDeg(deg);
    onInteract?.();
  };

  return (
    <div className="cj-stage">
      <div className="cj-stage-intro">
        <p className="cj-lead">
          Die Natur subtrahiert nicht – sie <strong>addiert</strong> immer alle
          Wellen, die aufeinandertreffen. Teste selbst, wie Kopfhörer trotzdem
          echte Stille erzeugen:
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="cj-toolbar">
        <div className="cj-segmented" role="tablist" aria-label="Wellen-Modus">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "only-plus"}
            className={mode === "only-plus" ? "active" : ""}
            onClick={() => handleModeChange("only-plus")}
          >
            Modus A: Nur Plus-Welt (+)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "plus-minus"}
            className={mode === "plus-minus" ? "active" : ""}
            onClick={() => handleModeChange("plus-minus")}
          >
            Modus B: Plus &amp; Minus (+ / −)
          </button>
        </div>

        <div className="cj-toolbar-actions">
          <button
            type="button"
            className={`cj-toggle-wave-btn ${wave2Enabled ? "on" : ""}`}
            aria-pressed={wave2Enabled}
            onClick={() => {
              setWave2Enabled((v) => !v);
              onInteract?.();
            }}
          >
            <span>{wave2Enabled ? "✓ Welle 2 aktiv" : "+ Welle 2 dazuschalten"}</span>
          </button>

          <button
            type="button"
            className={`cj-sound-btn ${soundOn ? "on" : ""}`}
            onClick={toggleSound}
          >
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span>{soundOn ? "Ton aus" : "Ton anhören"}</span>
          </button>
        </div>
      </div>

      {/* Interactive 60fps Canvas */}
      <div className={`cj-canvas-card ${isCancelled ? "is-silent" : ""}`}>
        <div className="cj-canvas-status">
          <div className="cj-legend">
            <span className="cj-dot mint">Welle 1</span>
            {wave2Enabled && (
              <span className="cj-dot coral">Welle 2 (verschiebbar)</span>
            )}
            <span className="cj-dot white">Summe am Ohr</span>
          </div>
          {!wave2Enabled ? (
            <span className="cj-badge neutral">
              Nur Welle 1 aktiv (50 %) – schalte Welle 2 dazu!
            </span>
          ) : isCancelled ? (
            <span className="cj-badge success">
              <Sparkles size={15} /> STILLE! (+4) + (−4) = 0
            </span>
          ) : mode === "only-plus" ? (
            <span className="cj-badge warn">
              Immer positiv – wird nur lauter (bis +8)
            </span>
          ) : (
            <span className="cj-badge neutral">
              Schiebe auf 180° für Noise-Cancelling
            </span>
          )}
        </div>

        <svg
          viewBox="0 0 700 280"
          className="cj-svg draggable"
          style={{ touchAction: "none" }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            if (!wave2Enabled) setWave2Enabled(true);
            setDragStart({ x: e.clientX, phase: phaseDeg });
            onInteract?.();
          }}
          onPointerMove={(e) => {
            if (!dragStart) return;
            const dx = e.clientX - dragStart.x;
            const next = ((Math.round(dragStart.phase + dx * 0.8) % 360) + 360) % 360;
            setPhaseDeg(next);
          }}
          onPointerUp={() => setDragStart(null)}
          onPointerCancel={() => setDragStart(null)}
          role="img"
          aria-label="Zwei Schallwellen und ihre Summe – im Bild ziehen zum Verschieben"
        >
          {/* Zero lines */}
          <line
            x1="40"
            y1={zeroYTop}
            x2="660"
            y2={zeroYTop}
            className="cj-axis-line"
          />
          <text x="16" y={zeroYTop + 5} className="cj-svg-label">
            0
          </text>

          <line
            x1="40"
            y1={zeroYBottom}
            x2="660"
            y2={zeroYBottom}
            className="cj-axis-line"
          />
          <text x="16" y={zeroYBottom + 5} className="cj-svg-label">
            0
          </text>

          {/* Divider */}
          <line
            x1="40"
            y1="142"
            x2="660"
            y2="142"
            stroke="#dce2da"
            strokeDasharray="4 6"
          />
          <text x="40" y="28" className="cj-svg-kicker">
            ZWEI EINZELNE WELLEN {wave2Enabled ? "· ↔ IM BILD ZIEHEN ZUM VERSCHIEBEN" : "· KLICK INS BILD FÜR WELLE 2"}
          </text>
          <text x="40" y="160" className="cj-svg-kicker">
            ERGEBNIS AM OHR (WELLE 1 + WELLE 2)
          </text>

          {/* Waves */}
          <path d={pathA} className="cj-wave-a" />
          <path
            d={pathB}
            className={`cj-wave-b ${wave2Enabled ? "" : "off"}`}
          />
          <path
            d={pathSum}
            className={`cj-wave-sum ${isCancelled ? "silent" : ""}`}
          />

          {/* Live probe line at center */}
          <line
            x1="350"
            y1="36"
            x2="350"
            y2="262"
            stroke="#c5cfc6"
            strokeDasharray="3 4"
          />
        </svg>

        {/* Live Lautstärke-Pegel & Readout */}
        <div className="cj-loudness-meter">
          <div className="cj-loudness-head">
            <span>LAUTSTÄRKE AM OHR</span>
            <strong>
              {!wave2Enabled
                ? "50 % · Nur Welle 1"
                : isCancelled
                  ? "0 % · Stille!"
                  : `${Math.round(loudnessFactor * 100)} % ${
                      loudnessFactor > 0.85 ? "· Doppelt so laut!" : ""
                    }`}
            </strong>
          </div>
          <div className="cj-loudness-track" aria-hidden="true">
            <div
              className={`cj-loudness-fill ${
                isCancelled ? "silent" : loudnessFactor > 0.85 ? "loud" : ""
              }`}
              style={{ width: `${Math.round(loudnessFactor * 100)}%` }}
            />
          </div>
        </div>

        {/* Live numeric readout */}
        <div className="cj-readout-bar">
          <div className="cj-readout-pill mint">
            <span>Welle 1</span>
            <strong>
              {sampleA >= 0 ? "+" : ""}
              {sampleA.toFixed(1)}
            </strong>
          </div>
          <span className="cj-op">+</span>
          <div className="cj-readout-pill coral">
            <span>Welle 2</span>
            <strong>
              {!wave2Enabled
                ? "Aus"
                : `${sampleB >= 0 ? "+" : ""}${sampleB.toFixed(1)}`}
            </strong>
          </div>
          <span className="cj-op">=</span>
          <div className={`cj-readout-pill ${isCancelled ? "cyan" : "white"}`}>
            <span>Summe</span>
            <strong>
              {Math.abs(sampleSum) < 0.05
                ? "0,0 (Stille)"
                : `${sampleSum > 0 ? "+" : ""}${sampleSum.toFixed(1)}`}
            </strong>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="cj-controls-box">
        <div className="cj-slider-row">
          <label htmlFor="phase-slider">
            <span>Welle 2 verschieben (Phase)</span>
            <strong>{phaseDeg}°</strong>
          </label>
          <input
            id="phase-slider"
            type="range"
            min={0}
            max={360}
            step={1}
            value={phaseDeg}
            onChange={(e) => handlePhaseChange(Number(e.target.value))}
          />
        </div>
        <div className="cj-quick-pills">
          <button
            type="button"
            className={phaseDeg === 0 ? "active" : ""}
            onClick={() => handlePhaseChange(0)}
          >
            0° (Gleichtakt)
          </button>
          <button
            type="button"
            className={Math.abs(phaseDeg - 180) <= 6 ? "active" : ""}
            onClick={() => handlePhaseChange(180)}
          >
            180° (Gegentakt)
          </button>
          {mode === "only-plus" && (
            <button
              type="button"
              className="cj-hint-btn"
              onClick={() => handleModeChange("plus-minus")}
            >
              Zu Modus B wechseln →
            </button>
          )}
        </div>
        {mode === "plus-minus" && cancellationQuality > 0.85 && !isCancelled && (
          <p className="cj-nudge">Fast still! Zieh genau auf 180°.</p>
        )}
      </div>

      {/* Information Hiding: Expandable Deep-Dive */}
      <div className="cj-disclosure">
        <button
          type="button"
          className="cj-disclosure-trigger"
          aria-expanded={showWhy}
          onClick={() => setShowWhy((v) => !v)}
        >
          <span>Warum gibt es überhaupt „Minus“ bei Schall?</span>
          <ChevronDown
            size={18}
            className={showWhy ? "rotated" : ""}
            aria-hidden="true"
          />
        </button>
        {showWhy && (
          <div className="cj-disclosure-body">
            <p>
              Schall besteht aus winzigen Luftdruck-Schwankungen.{" "}
              <strong>+4</strong> bedeutet: Die Luft wird zusammengedrückt
              (Schub). <strong>−4</strong> bedeutet: Die Luft wird kurz
              auseinandergezogen (Sog). Wenn Schub und Sog gleichzeitig
              eintreffen, heben sie sich exakt zu <strong>0</strong> auf.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
