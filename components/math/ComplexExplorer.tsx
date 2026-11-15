"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import ComplexWave3D from "@/components/math/ComplexWave3D";
import SynchronizedProjections from "@/components/math/SynchronizedProjections";

export default function ComplexExplorer() {
  const [mode, setMode] = useState<"plane" | "wave">("plane");
  const [a, setA] = useState(3);
  const [b, setB] = useState(0);
  const [phase, setPhase] = useState(0.8);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let previous = performance.now();
    const animate = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      setPhase((p) => (p + delta * 1.5) % (Math.PI * 4));
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const x = 180 + a * 38;
  const y = 125 - b * 38;
  const rx = 180 - b * 38;
  const ry = 125 - a * 38;
  const format = (value: number) => value.toLocaleString("de-AT", { maximumFractionDigits: 3 });
  const choose = (real: number, imaginary: number) => { setA(real); setB(imaginary); };

  return (
    <div className="lab complex-lab">
      <div className="lab-heading"><span className="lab-tag">AUSPROBIEREN</span><span>Erst der alte Zahlenstrahl. Dann eine neue Richtung.</span></div>
      <div className="tab-switch" role="tablist" aria-label="Darstellung komplexer Zahlen"><button type="button" role="tab" aria-selected={mode === "plane"} onClick={() => { setMode("plane"); setPlaying(false); }}>Zahlenebene</button><button type="button" role="tab" aria-selected={mode === "wave"} onClick={() => setMode("wave")}>Echte 3D-Welle</button></div>
      {mode === "plane" ? <>
        <div className="plane-presets" role="group" aria-label="Beispielzahlen"><span>Zeig mir:</span><button type="button" onClick={() => choose(3, 0)}>√9 = 3</button><button type="button" onClick={() => choose(Math.SQRT2, 0)}>√2 ≈ 1,414</button><button type="button" onClick={() => choose(0, 1)}>i</button><button type="button" onClick={() => choose(2, 1)}>2 + i</button></div>
        <p className="plane-explanation">Die <strong>waagerechte Achse ist dein normaler Zahlenstrahl</strong>. Dort ist der Imaginärteil b = 0. Die Zahlen 3 und √2 brauchen also kein i. Erst Punkte oberhalb oder unterhalb nutzen die neue Achse.</p>
        <div className="complex-stage">
          <svg viewBox="0 0 360 250" role="img" aria-label={`Komplexe Zahl ${a} plus ${b} i in der Zahlenebene; die waagerechte Achse ist der reelle Zahlenstrahl`}>
            <defs><marker id="arrowCoral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ee7657" /></marker><marker id="arrowMint" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#41826c" /></marker></defs>
            {[-3, -2, -1, 0, 1, 2, 3].map((n) => <g key={n}><path d={`M${180 + n * 38} 20V230M20 ${125 + n * 38}H340`} className={n === 0 ? "complex-axis" : "complex-grid"} /></g>)}
            <text x="312" y="116" className="axis-name">Re · Zahlenstrahl</text><text x="190" y="27" className="axis-name">Im</text>
            <path d={`M180 125L${x} ${y}`} className="vector-original" markerEnd="url(#arrowCoral)" />
            <path d={`M180 125L${rx} ${ry}`} className="vector-rotated" markerEnd="url(#arrowMint)" />
            <circle cx={x} cy={y} r="5" className="point-original" /><circle cx={rx} cy={ry} r="5" className="point-rotated" />
            <text x={Math.min(285, x + 9)} y={Math.max(20, y - 8)} className="vector-label">z = {format(a)} {b < 0 ? "−" : "+"} {format(Math.abs(b))}i</text>
          </svg>
          <div className="rotation-note"><span>MIT i MULTIPLIZIEREN = 90° DREHEN</span><strong>i · z = {format(-b)} {a < 0 ? "−" : "+"} {format(Math.abs(a))}i</strong><p>Bei z = 3 zeigt der rote Zeiger nach rechts. i · 3 = 3i zeigt nach oben. Ein zweites Mal mit i multiplizieren dreht nach links: i² · 3 = −3. Deshalb muss <b>i² = −1</b> gelten.</p></div>
        </div>
        <div className="lab-controls complex-controls"><label><span>Realteil a <b>{format(a)}</b></span><input type="range" min="-3" max="3" step="0.1" value={a} onChange={(e) => setA(Number(e.target.value))} /></label><label><span>Imaginärteil b <b>{format(b)}</b></span><input type="range" min="-3" max="3" step="0.1" value={b} onChange={(e) => setB(Number(e.target.value))} /></label></div>
      </> : <>
        <ComplexWave3D phase={phase} />
        <SynchronizedProjections phase={phase} />
        <div className="wave-equation"><span>WAS DU GERADE SIEHST</span><strong>z(t) = cos(ωt) + i · sin(ωt)</strong><p><b>t</b> ist die Zeit und läuft auf der langen Achse. <b>ω</b> bestimmt die Drehgeschwindigkeit. Der violette Punkt dreht sich in der Re–Im-Ebene; mit fortlaufender Zeit entsteht die Spirale. Der <b>rote Schatten</b> behält nur den Realteil und wird zur Cosinuswelle, der <b>grüne Schatten</b> nur den Imaginärteil und wird zur Sinuswelle. <b>Beide Schatten sind gewöhnliche reelle Wellen.</b> Das i brauchen wir nicht für ihre negativen Werte, sondern um die zwei um 90° versetzten Anteile als einen Zeiger zusammenzuhalten.</p></div>
        <div className="wave-controls"><button type="button" className="play-button" onClick={() => setPlaying(!playing)}>{playing ? <Pause size={17} /> : <Play size={17} />}{playing ? "Pause" : "Zeit laufen lassen"}</button><label><span>Zeit t</span><input type="range" min="0" max={Math.PI * 4} step="0.01" value={phase} onChange={(e) => { setPlaying(false); setPhase(Number(e.target.value)); }} /></label><button type="button" className="icon-button" onClick={() => { setPlaying(false); setPhase(0); }} aria-label="Welle zurücksetzen"><RotateCcw size={17} /></button></div>
        <p className="accuracy-note">Die komplexe Zahl hat zwei Bestandteile. Die Zeit ist als dritte Achse dazugekommen, damit du ihre Veränderung sehen kannst.</p>
      </>}
      <div className="lab-formula"><span>ℂ = {'{'} a + b·i {'|'} a, b ∈ ℝ {'}'}, &nbsp; i² = −1</span><small>„Imaginär“ ist ein historischer Name. Die zweite Achse ist mathematisch genauso real wie die erste – und technisch enorm nützlich.</small></div>
    </div>
  );
}
