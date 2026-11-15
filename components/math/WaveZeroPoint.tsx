"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";

export default function WaveZeroPoint() {
  const [phase, setPhase] = useState(Math.PI / 2);
  const [playing, setPlaying] = useState(false);
  const value = Math.sin(phase);
  const status = value > 0.05 ? "Verdichtung: etwas mehr Druck" : value < -0.05 ? "Verdünnung: etwas weniger Druck" : "Ruhelage: normaler Luftdruck";

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let previous = performance.now();
    const animate = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      setPhase((p) => (p + delta * 1.7) % (Math.PI * 4));
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const curve = Array.from({ length: 201 }, (_, i) => {
    const t = i / 200 * Math.PI * 4;
    return `${i === 0 ? "M" : "L"}${335 + i / 200 * 310},${150 - Math.sin(t) * 67}`;
  }).join(" ");
  const currentX = 335 + phase / (Math.PI * 4) * 310;
  const currentY = 150 - value * 67;

  return (
    <div className="lab wave-zero-lab">
      <div className="lab-heading"><span className="lab-tag">NULLPUNKT-EXPERIMENT</span><span>Was bedeutet „minus“ bei Schall?</span></div>
      <div className="wave-zero-intro"><strong>Die Kurve zeigt nicht die Lautstärke und nicht den gesamten Luftdruck.</strong><p>Sie zeigt die winzige <b>Abweichung vom normalen Luftdruck</b>. Die Null ist der Zustand, in dem gerade keine Schwingung zusätzlich wirkt.</p></div>
      <div className="pressure-stage">
        <svg viewBox="0 0 680 290" role="img" aria-label={`Lautsprecher erzeugt Luftdruckschwankung. Aktuell ${status}, Abweichung ${value.toFixed(2)}`}>
          <text x="135" y="28" textAnchor="middle" className="pressure-title">LUFTZWISCHEN LAUTSPRECHER UND OHR</text>
          <path d="M28 90V200" className="speaker-frame" /><path d={`M42 90L${72 + value * 10} 135L42 200Z`} className="speaker-cone" /><path d={`M${79 + value * 10} 112Q${96 + value * 10} 135 ${79 + value * 10} 158M${89 + value * 10} 101Q${115 + value * 10} 135 ${89 + value * 10} 169`} className="speaker-sound" />
          {Array.from({ length: 6 }, (_, column) => Array.from({ length: 7 }, (_, row) => {
            const local = Math.sin(phase - column * 0.75);
            const x = 112 + column * 30 + local * 7;
            const y = 82 + row * 21;
            return <circle key={`${column}-${row}`} cx={x} cy={y} r={3.5 + Math.max(0, local) * 1.2} className={local > 0.1 ? "air-particle compressed" : local < -0.1 ? "air-particle rarefied" : "air-particle"} />;
          }))}
          <path d="M276 74V210" className="ear-line" /><path d="M284 106Q250 103 261 135Q246 159 279 177" className="ear-shape" />
          <text x="135" y="242" textAnchor="middle" className={value >= 0 ? "pressure-status positive" : "pressure-status negative"}>{status}</text>
          <text x="135" y="263" textAnchor="middle" className="pressure-small">Teilchen schwingen hin und her – sie fliegen nicht mit der Welle zum Ohr.</text>

          <text x="490" y="28" textAnchor="middle" className="pressure-title">ABWEICHUNG VOM RUHEZUSTAND</text>
          <rect x="335" y="83" width="310" height="67" className="pressure-positive-zone" /><rect x="335" y="150" width="310" height="67" className="pressure-negative-zone" />
          <path d="M335 150H645M335 75V225" className="pressure-axis" /><text x="326" y="154" textAnchor="end" className="pressure-zero-label">0</text><text x="642" y="139" textAnchor="end" className="pressure-zone-label">mehr Druck · +</text><text x="642" y="207" textAnchor="end" className="pressure-zone-label">weniger Druck · −</text>
          <path d={curve} className="pressure-wave" /><path d={`M${currentX} 75V225`} className="pressure-time-line" /><circle cx={currentX} cy={currentY} r="8" className={value >= 0 ? "pressure-point positive" : "pressure-point negative"} />
          <text x={Math.min(610, Math.max(365, currentX))} y={currentY - 16} textAnchor="middle" className="pressure-value">{value > 0 ? "+" : ""}{value.toLocaleString("de-AT", { maximumFractionDigits: 2 })}</text>
          <text x="640" y="248" textAnchor="end" className="pressure-small">Zeit →</text>
        </svg>
      </div>
      <div className="wave-zero-controls"><button type="button" className="play-button" onClick={() => setPlaying(!playing)}>{playing ? <Pause size={16} /> : <Play size={16} />}{playing ? "Pause" : "Luft schwingen lassen"}</button><label><span>Moment in der Schwingung</span><input type="range" min="0" max={Math.PI * 4} step="0.01" value={phase} onChange={(event) => { setPlaying(false); setPhase(Number(event.target.value)); }} /></label><div><button type="button" onClick={() => { setPlaying(false); setPhase(Math.PI / 2); }}>+ Maximum</button><button type="button" onClick={() => { setPlaying(false); setPhase(Math.PI); }}>0</button><button type="button" onClick={() => { setPlaying(false); setPhase(Math.PI * 1.5); }}>− Maximum</button></div></div>
      <div className="wave-zero-explanations">
        <div><span>01</span><h3>Warum geht die Kurve ins Minus?</h3><p>Der Lautsprecher drückt die Luft zusammen und zieht sich dann zurück. <strong>Zusammendrücken: +</strong>. <strong>Zurückziehen bzw. Verdünnen: −</strong>. Der gesamte Luftdruck bleibt positiv; nur seine Abweichung wechselt das Vorzeichen.</p></div>
        <div><span>02</span><h3>Könnten wir nur positive Zahlen verwenden?</h3><p>Ja. Wir könnten den normalen Luftdruck als großen positiven Wert darstellen und die Kurve nach oben verschieben. Aber dann wäre „keine Schwingung“ nicht mehr null. Mit Abweichungen wird die Physik klarer: <strong>+A und −A heben sich zu 0 auf.</strong></p></div>
        <div className="not-imaginary"><span>03</span><h3>Braucht Minus deshalb i?</h3><p><strong>Nein!</strong> Eine einzelne Schallwelle ist vollständig reell: p(t) = A · sin(ωt + φ). Negative Zahlen sind reell. Der Imaginärteil kommt nicht wegen des Minuszeichens ins Spiel.</p></div>
      </div>
      <div className="real-complex-distinction"><div><span className="distinction-label">EINE WELLE MESSEN</span><strong>Reelle Zahl p(t)</strong><p>Ein Mikrofon misst zu jedem Zeitpunkt einen realen Druckwert. Dafür brauchst du keine komplexen Zahlen.</p></div><i>≠</i><div><span className="distinction-label">STÄRKE UND PHASE ZUSAMMEN RECHNEN</span><strong>Zeiger A · (cos φ + i · sin φ)</strong><p>Cosinus und Sinus sind zwei um 90° versetzte, reelle Anteile. i hält sie als zwei Achsen eines Zeigers zusammen. Das macht Phasenrechnung und Überlagerung besonders übersichtlich.</p></div></div>
    </div>
  );
}
