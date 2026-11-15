"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";

const presets = [
  { x: 3, y: 0, label: "Start: (3 | 0)" },
  { x: 2, y: 2, label: "+ / +" },
  { x: -2, y: 2, label: "− / +" },
  { x: -2, y: -2, label: "− / −" },
  { x: 2, y: -2, label: "+ / −" },
];

export default function RealPlaneBridge() {
  const [point, setPoint] = useState({ x: 3, y: 0 });
  const { x, y } = point;
  const rotated = { x: -y, y: x };
  const px = 180 + x * 34;
  const py = 135 - y * 34;
  const rx = 180 + rotated.x * 34;
  const ry = 135 - rotated.y * 34;
  const quadrant = y === 0 || x === 0 ? "auf einer Achse" : x > 0 && y > 0 ? "Quadrant I: + / +" : x < 0 && y > 0 ? "Quadrant II: − / +" : x < 0 && y < 0 ? "Quadrant III: − / −" : "Quadrant IV: + / −";

  return (
    <div className="lab real-plane-bridge">
      <div className="lab-heading"><span className="lab-tag">NOCH GANZ OHNE i</span><span>Vom Zahlenstrahl zur ebenen Bewegung</span></div>
      <div className="real-plane-intro"><strong>Zwei reelle Zahlen können einen Punkt in der Ebene beschreiben.</strong><p>Ein Ball bewegt sich nach rechts und gleichzeitig nach oben. Wir messen beide Anteile getrennt: x nach rechts/links, y nach oben/unten. Alle vier Bereiche sind gewöhnliche reelle Koordinaten.</p></div>
      <div className="real-plane-stage">
        <svg viewBox="0 0 360 280" role="img" aria-label={`Reelles Koordinatensystem mit vier Quadranten. Punkt ${x}, ${y}; nach 90 Grad Drehung ${rotated.x}, ${rotated.y}`}>
          <defs><marker id="realPlaneArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#426f5b" /></marker></defs>
          <rect x="180" y="25" width="136" height="110" className="quadrant q-one" /><rect x="44" y="25" width="136" height="110" className="quadrant q-two" /><rect x="44" y="135" width="136" height="110" className="quadrant q-three" /><rect x="180" y="135" width="136" height="110" className="quadrant q-four" />
          <text x="280" y="47" textAnchor="end" className="quadrant-label">I · +/+</text><text x="55" y="47" className="quadrant-label">II · −/+</text><text x="55" y="234" className="quadrant-label">III · −/−</text><text x="280" y="234" textAnchor="end" className="quadrant-label">IV · +/−</text>
          {[-3, -2, -1, 1, 2, 3].map((n) => <g key={n}><path d={`M${180 + n * 34} 25V245M44 ${135 + n * 34}H316`} className="real-plane-grid" /></g>)}
          <path d="M35 135H325M180 15V255" className="real-plane-axis" /><text x="322" y="154" textAnchor="end" className="real-plane-axis-label">x · reell</text><text x="190" y="23" className="real-plane-axis-label">y · reell</text>
          <path d={`M180 135L${px} ${py}`} className="real-plane-vector" markerEnd="url(#realPlaneArrow)" /><circle cx={px} cy={py} r="7" className="real-plane-point" />
          <path d={`M180 135L${rx} ${ry}`} className="real-plane-vector-rotated" /><circle cx={rx} cy={ry} r="6" className="real-plane-point-rotated" />
          <text x={Math.min(265, Math.max(48, px + 10))} y={Math.max(35, py - 14)} className="real-plane-point-label">({x} | {y})</text><text x={Math.min(265, Math.max(48, rx + 10))} y={Math.min(242, Math.max(35, ry + 20))} className="real-plane-rotated-label">90°: ({rotated.x} | {rotated.y})</text>
        </svg>
        <div className="real-plane-explanation"><span>DER PUNKT LIEGT</span><h3>{quadrant}</h3><p><strong>Kein Bereich braucht i.</strong> Auch (−2 | −2) besteht nur aus zwei reellen Zahlen.</p><div className="rotation-rule"><span>90° gegen den Uhrzeigersinn</span><strong>(x | y) → (−y | x)</strong><p>Der waagerechte Anteil wird hoch, der senkrechte Anteil geht nach links.</p></div><button type="button" onClick={() => setPoint(rotated)}><RotateCw size={16} /> Punkt wirklich um 90° drehen</button></div>
      </div>
      <div className="real-plane-presets" role="group" aria-label="Punkt oder Quadrant wählen">{presets.map((preset) => <button key={preset.label} type="button" aria-pressed={point.x === preset.x && point.y === preset.y} onClick={() => setPoint({ x: preset.x, y: preset.y })}>{preset.label}</button>)}</div>
      <div className="real-plane-controls"><label>x = {x}<input type="range" min="-3" max="3" step="1" value={x} onChange={(event) => setPoint({ x: Number(event.target.value), y })} /></label><label>y = {y}<input type="range" min="-3" max="3" step="1" value={y} onChange={(event) => setPoint({ x, y: Number(event.target.value) })} /></label></div>
      <div className="plane-to-complex"><strong>Wo entsteht dann der Bedarf?</strong><p>Die Ebene kann das schon alles darstellen. Umständlich wird erst das <strong>Rechnen mit Drehungen</strong>: Wir müssen jedes Mal zwei Koordinaten nach einer Regel verändern. In der nächsten Station verpacken wir das Paar in eine einzige Zahl. Die neue Markierung i sorgt dann dafür, dass gewöhnliches Multiplizieren genau diese 90°-Drehung ausführt.</p></div>
    </div>
  );
}
