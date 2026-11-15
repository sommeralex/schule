"use client";

import { useEffect, useState } from "react";
import { Gamepad2, Wifi, Zap } from "lucide-react";

type TechTab = "wifi" | "gaming" | "power";

const QAM_PACKETS = [
  {
    bits: "00",
    emoji: "💬",
    label: "Chat-Text",
    amp: 0.55,
    angle: 45,
    color: "#34d399",
  },
  {
    bits: "01",
    emoji: "🎵",
    label: "Audio-Stream",
    amp: 1.0,
    angle: 135,
    color: "#22d3ee",
  },
  {
    bits: "10",
    emoji: "🚀",
    label: "Game-Daten",
    amp: 0.6,
    angle: 225,
    color: "#a855f7",
  },
  {
    bits: "11",
    emoji: "⚡",
    label: "HD-Video",
    amp: 1.0,
    angle: 315,
    color: "#fb7185",
  },
] as const;

export default function Stage4RealWorldPower({
  onInteract,
}: {
  onInteract?: () => void;
}) {
  const [tab, setTab] = useState<TechTab>("wifi");
  const [packetIdx, setPacketIdx] = useState<number>(1);
  const [gameAngle, setGameAngle] = useState<number>(30);
  const [showCoordMath, setShowCoordMath] = useState<boolean>(false);
  const [powerPhaseDeg, setPowerPhaseDeg] = useState<number>(30);
  const [time, setTime] = useState<number>(0);

  // 60fps clock for Wi-Fi carrier & AC power phasors
  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setTime((t) => (t + dt * 2.5) % (Math.PI * 20));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const activePacket = QAM_PACKETS[packetIdx];
  const pktRad = (activePacket.angle * Math.PI) / 180;
  const pktX = 110 + Math.cos(pktRad) * activePacket.amp * 76;
  const pktY = 110 - Math.sin(pktRad) * activePacket.amp * 76;

  // Wi-Fi wave path
  const wifiWave = Array.from({ length: 120 }, (_, i) => {
    const u = i / 119;
    const x = 18 + u * 350;
    const y =
      110 -
      Math.sin(u * Math.PI * 6 - time * 1.4 + pktRad) * activePacket.amp * 52;
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  // Gaming spacecraft vertices rotated via complex multiplication
  const shipPoints = [
    { x: 0, y: -56 },
    { x: 38, y: 34 },
    { x: 0, y: 16 },
    { x: -38, y: 34 },
  ];
  const gameRad = (gameAngle * Math.PI) / 180;
  const cosG = Math.cos(gameRad);
  const sinG = Math.sin(gameRad);
  const rotatedShip = shipPoints
    .map((pt) => {
      // Complex multiplication: (x + iy) * (cos + i sin)
      const rx = pt.x * cosG - pt.y * sinG;
      const ry = pt.x * sinG + pt.y * cosG;
      return `${(160 + rx).toFixed(1)},${(115 + ry).toFixed(1)}`;
    })
    .join(" ");

  // Power grid rotating phasors
  const uAngle = time;
  const iAngle = time - (powerPhaseDeg * Math.PI) / 180;
  const ux = 105 + Math.cos(uAngle) * 68;
  const uy = 110 - Math.sin(uAngle) * 68;
  const ix = 105 + Math.cos(iAngle) * 50;
  const iy = 110 - Math.sin(iAngle) * 50;

  const uWave = Array.from({ length: 100 }, (_, k) => {
    const u = k / 99;
    const x = 235 + u * 365;
    const y = 110 - Math.sin(uAngle - u * Math.PI * 3) * 68;
    return `${k === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  const iWave = Array.from({ length: 100 }, (_, k) => {
    const u = k / 99;
    const x = 235 + u * 365;
    const y = 110 - Math.sin(iAngle - u * Math.PI * 3) * 50;
    return `${k === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <div className="cj-stage">
      <div className="cj-stage-intro">
        <p className="cj-lead">
          Warum stehen komplexe Zahlen in keinem verstaubten Museum, sondern in
          deinem Smartphone? Wähle ein Technik-Beispiel:
        </p>
      </div>

      {/* 3 Tech Tabs */}
      <div className="cj-tech-tabs" role="tablist" aria-label="Alltags-Anwendungen">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "wifi"}
          className={tab === "wifi" ? "active" : ""}
          onClick={() => {
            setTab("wifi");
            onInteract?.();
          }}
        >
          <Wifi size={18} />
          <span>WLAN &amp; 5G-Funk</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "gaming"}
          className={tab === "gaming" ? "active" : ""}
          onClick={() => {
            setTab("gaming");
            onInteract?.();
          }}
        >
          <Gamepad2 size={18} />
          <span>3D-Gaming &amp; AR</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "power"}
          className={tab === "power" ? "active" : ""}
          onClick={() => {
            setTab("power");
            onInteract?.();
          }}
        >
          <Zap size={18} />
          <span>Stromnetz (50 Hz)</span>
        </button>
      </div>

      {/* TAB 1: WIFI QAM */}
      {tab === "wifi" && (
        <div className="cj-canvas-card">
          <div className="cj-canvas-status">
            <span className="cj-badge neutral">
              QAM-PRINZIP: STÄRKE + WINKEL = DATENPAKET
            </span>
            <span className="cj-badge success">
              Empfänger erkennt: {activePacket.bits} ({activePacket.emoji})
            </span>
          </div>

          <div className="cj-wifi-grid">
            <svg viewBox="0 0 220 220" className="cj-svg small">
              <circle
                cx="110"
                cy="110"
                r="76"
                fill="none"
                stroke="#cbd4cc"
                strokeDasharray="4 4"
              />
              <line
                x1="20"
                y1="110"
                x2="200"
                y2="110"
                stroke="#b7c2b9"
              />
              <line
                x1="110"
                y1="20"
                x2="110"
                y2="200"
                stroke="#b7c2b9"
              />
              {QAM_PACKETS.map((p, idx) => {
                const r = (p.angle * Math.PI) / 180;
                const px = 110 + Math.cos(r) * p.amp * 76;
                const py = 110 - Math.sin(r) * p.amp * 76;
                const active = idx === packetIdx;
                return (
                  <g
                    key={p.bits}
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setPacketIdx(idx);
                      onInteract?.();
                    }}
                  >
                    <circle
                      cx={px}
                      cy={py}
                      r={active ? 11 : 7}
                      fill={p.color}
                      opacity={active ? 1 : 0.45}
                    />
                    <text
                      x={px}
                      y={py - 15}
                      textAnchor="middle"
                      fill="#182d2b"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {p.bits}
                    </text>
                  </g>
                );
              })}
              <line
                x1="110"
                y1="110"
                x2={pktX}
                y2={pktY}
                stroke={activePacket.color}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>

            <svg viewBox="0 0 390 220" className="cj-svg">
              <text x="18" y="28" className="cj-svg-kicker">
                FUNKWELLE DURCH DIE LUFT (STÄRKE + PHASE)
              </text>
              <line
                x1="18"
                y1="110"
                x2="370"
                y2="110"
                stroke="#cbd4cc"
              />
              <path
                d={wifiWave}
                fill="none"
                stroke={activePacket.color}
                strokeWidth="4"
                strokeLinecap="round"
              />
              <text x="18" y="196" fill="#3f504a" fontSize="14" fontWeight="600">
                Stärke: {Math.round(activePacket.amp * 100)}% · Winkel:{" "}
                {activePacket.angle}° → Paket {activePacket.bits}
              </text>
            </svg>
          </div>

          <div className="cj-packet-buttons">
            {QAM_PACKETS.map((p, idx) => (
              <button
                key={p.bits}
                type="button"
                className={packetIdx === idx ? "active" : ""}
                onClick={() => {
                  setPacketIdx(idx);
                  onInteract?.();
                }}
              >
                <span className="emoji">{p.emoji}</span>
                <strong>Bits {p.bits}</strong>
                <small>{p.label}</small>
              </button>
            ))}
          </div>

          <p className="cj-tab-takeaway">
            <strong>Was du dir hier merkst:</strong> Mit einer einzigen Funkwelle
            schickt dein Router zwei Infos gleichzeitig: <em>Wie hoch sie schlägt</em>{" "}
            (Stärke) und <em>wann sie startet</em> (Winkel) → mehrere Bits auf einmal!
          </p>
        </div>
      )}

      {/* TAB 2: 3D GAMING & AR */}
      {tab === "gaming" && (
        <div className="cj-canvas-card">
          <div className="cj-canvas-status">
            <span className="cj-badge neutral">
              KOMPLEXE ROTATION IN SPIELEN &amp; AR
            </span>
            <button
              type="button"
              className="cj-mini-toggle"
              onClick={() => setShowCoordMath((v) => !v)}
            >
              {showCoordMath
                ? "Komplexe Abkürzung zeigen"
                : "Vergleich: Ohne komplexe Zahlen"}
            </button>
          </div>

          <div className="cj-gaming-grid">
            <svg viewBox="0 0 320 230" className="cj-svg">
              <circle
                cx="160"
                cy="115"
                r="82"
                fill="none"
                stroke="rgba(168, 85, 247, 0.2)"
                strokeDasharray="4 4"
              />
              <polygon
                points={rotatedShip}
                fill="rgba(29, 107, 138, 0.16)"
                stroke="#1d6b8a"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <circle cx="160" cy="115" r="4" fill="#182d2b" />
            </svg>

            <div className="cj-code-compare">
              {!showCoordMath ? (
                <div className="cj-code-box clean">
                  <span>MIT KOMPLEXER ZAHL (1 BEFEHL)</span>
                  <code>punkt_neu = punkt * dreh_pfeil</code>
                  <p>
                    Alle Punkte des Raumschiffs werden mit{" "}
                    <strong>einem einzigen komplexen Pfeil</strong>{" "}
                    multipliziert – ruckelfrei und ohne Rundungsfehler.
                  </p>
                </div>
              ) : (
                <div className="cj-code-box messy">
                  <span>OHNE KOMPLEXE ZAHLEN (EINZELKOORDINATEN)</span>
                  <code>
                    x&apos; = x · cos({gameAngle}°) − y · sin({gameAngle}°)
                    <br />
                    y&apos; = x · sin({gameAngle}°) + y · cos({gameAngle}°)
                  </code>
                  <p>
                    Jede Ecke muss einzeln mit 4 Winkelfunktionen verrechnet
                    werden. Bei tausenden Dreiecken pro Sekunde viel
                    umständlicher!
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="cj-controls-box inner">
            <div className="cj-slider-row">
              <label htmlFor="game-rot-slider">
                <span>Raumschiff drehen (Winkel)</span>
                <strong>{gameAngle}°</strong>
              </label>
              <input
                id="game-rot-slider"
                type="range"
                min={0}
                max={360}
                step={5}
                value={gameAngle}
                onChange={(e) => {
                  setGameAngle(Number(e.target.value));
                  onInteract?.();
                }}
              />
            </div>
            <div className="cj-quick-pills">
              <button
                type="button"
                onClick={() => {
                  setGameAngle((a) => (a + 90) % 360);
                  onInteract?.();
                }}
              >
                +90° (× i)
              </button>
              <button
                type="button"
                onClick={() => {
                  setGameAngle((a) => (a + 45) % 360);
                  onInteract?.();
                }}
              >
                +45° drehen
              </button>
            </div>
          </div>

          <p className="cj-tab-takeaway">
            <strong>Was du dir hier merkst:</strong> Statt für jede Ecke eines
            Raumschiffs mühsam X und Y einzeln auszurechnen, dreht eine einzige
            komplexe Multiplikation die ganze Figur auf einmal.
          </p>
        </div>
      )}

      {/* TAB 3: POWER GRID */}
      {tab === "power" && (
        <div className="cj-canvas-card">
          <div className="cj-canvas-status">
            <div className="cj-legend">
              <span className="cj-dot cyan">Spannung U</span>
              <span className="cj-dot coral">Stromstärke I</span>
            </div>
            <span className="cj-badge neutral">
              Phasenversatz: {powerPhaseDeg}°
            </span>
          </div>

          <svg viewBox="0 0 620 220" className="cj-svg">
            {/* Rotating phasor circle */}
            <circle
              cx="105"
              cy="110"
              r="68"
              fill="none"
              stroke="#cbd4cc"
            />
            <line
              x1="25"
              y1="110"
              x2="185"
              y2="110"
              stroke="#b7c2b9"
            />
            <line
              x1="105"
              y1="30"
              x2="105"
              y2="190"
              stroke="#b7c2b9"
            />
            <line
              x1="105"
              y1="110"
              x2={ux}
              y2={uy}
              stroke="#1d6b8a"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line
              x1="105"
              y1="110"
              x2={ix}
              y2={iy}
              stroke="#d85c3b"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx={ux} cy={uy} r="5" fill="#1d6b8a" />
            <circle cx={ix} cy={iy} r="5" fill="#d85c3b" />

            {/* Sine wave projections */}
            <line
              x1="235"
              y1="110"
              x2="600"
              y2="110"
              stroke="#b7c2b9"
            />
            <path d={uWave} fill="none" stroke="#1d6b8a" strokeWidth="3.5" />
            <path d={iWave} fill="none" stroke="#d85c3b" strokeWidth="3.5" />
          </svg>

          <div className="cj-controls-box inner">
            <div className="cj-slider-row">
              <label htmlFor="power-phase-slider">
                <span>Versatz zwischen Spannung &amp; Strom (z. B. durch Motoren)</span>
                <strong>{powerPhaseDeg}°</strong>
              </label>
              <input
                id="power-phase-slider"
                type="range"
                min={0}
                max={90}
                step={5}
                value={powerPhaseDeg}
                onChange={(e) => {
                  setPowerPhaseDeg(Number(e.target.value));
                  onInteract?.();
                }}
              />
            </div>
          </div>

          <p className="cj-tab-takeaway">
            <strong>Was du dir hier merkst:</strong> Die Steckdose schiebt
            Spannung (blau), aber Motoren ziehen den Strom (rot) oft zeitversetzt
            hinterher. Mit zwei drehenden Pfeilen sieht das Kraftwerk sofort, ob
            beide im Takt sind.
          </p>
        </div>
      )}
    </div>
  );
}
