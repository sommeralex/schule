"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

function wave(phase: number, row: number, sum = false) {
  return Array.from({ length: 241 }, (_, i) => {
    const t = i / 240 * 0.005;
    const x = 35 + i / 240 * 610;
    const value = sum ? Math.sin(2 * Math.PI * 440 * t) + Math.sin(2 * Math.PI * 440 * t + phase) : Math.sin(2 * Math.PI * 440 * t + phase);
    const y = row - value * (sum ? 27 : 24);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

export default function SoundPhaseLab() {
  const [degrees, setDegrees] = useState(120);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const secondOscillatorRef = useRef<OscillatorNode | null>(null);
  const phase = degrees / 180 * Math.PI;
  const amplitude = Math.abs(2 * Math.cos(phase / 2));

  const stop = () => {
    setPlaying(false);
    audioRef.current?.close();
    audioRef.current = null;
    secondOscillatorRef.current = null;
  };

  useEffect(() => {
    const context = audioRef.current;
    const oscillator = secondOscillatorRef.current;
    if (!context || !oscillator || context.state === "closed") return;
    const real = new Float32Array([0, Math.sin(phase)]);
    const imaginary = new Float32Array([0, Math.cos(phase)]);
    oscillator.setPeriodicWave(context.createPeriodicWave(real, imaginary));
  }, [phase]);

  useEffect(() => () => { audioRef.current?.close(); }, []);

  const play = async () => {
    if (playing) { stop(); return; }
    const context = new AudioContext();
    audioRef.current = context;
    const real = new Float32Array([0, Math.sin(phase)]);
    const imaginary = new Float32Array([0, Math.cos(phase)]);
    const periodicWave = context.createPeriodicWave(real, imaginary);
    const first = context.createOscillator();
    const second = context.createOscillator();
    secondOscillatorRef.current = second;
    first.frequency.value = 440;
    second.frequency.value = 440;
    second.setPeriodicWave(periodicWave);
    const firstGain = context.createGain();
    const secondGain = context.createGain();
    firstGain.gain.value = 0.08;
    secondGain.gain.value = 0.08;
    first.connect(firstGain).connect(context.destination);
    second.connect(secondGain).connect(context.destination);
    first.start(); second.start();
    await context.resume();
    setPlaying(true);
  };

  const vectorX = 90 + Math.cos(phase) * 50;
  const vectorY = 95 - Math.sin(phase) * 50;
  const sumX = 140 + Math.cos(phase) * 50;
  const sumY = 95 - Math.sin(phase) * 50;

  return (
    <div className="lab sound-lab">
      <div className="lab-heading"><span className="lab-tag">HÖREN & SEHEN</span><span>Zwei Töne, eine Frequenz: 440 Hz</span></div>
      <div className="sound-intro"><strong>440 Hz bedeutet: 440 Luftdruck-Schwingungen pro Sekunde.</strong><p>Der Kammerton A ist ein Sinuston. Ton A startet normal, Ton B kann zeitlich versetzt werden. Dieser Versatz heißt <b>Phase</b>. Komplexe Zahlen packen die Stärke und Phase jedes Tons in einen einzigen Zeiger.</p></div>
      <div className="sound-visual-grid">
        <svg viewBox="0 0 680 245" role="img" aria-label={`Zwei Sinustöne mit ${degrees} Grad Phasenunterschied und ihre Summe`}>
          <path d="M35 60H645M35 120H645M35 190H645" className="sound-grid-line" />
          <text x="10" y="63">A</text><text x="10" y="123">B</text><text x="4" y="194">A+B</text>
          <path d={wave(0, 60)} className="sound-wave-a" /><path d={wave(phase, 120)} className="sound-wave-b" /><path d={wave(phase, 190, true)} className="sound-wave-sum" />
          <text x="638" y="42" textAnchor="end">5 Millisekunden</text>
        </svg>
        <div className="phasor-panel">
          <svg viewBox="0 0 250 190" role="img" aria-label="Zeiger der beiden Töne und ihre Vektorsumme">
            <defs><marker id="soundArrowA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e66f52" /></marker><marker id="soundArrowB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#4b9278" /></marker></defs>
            <path d="M20 95H230M90 15V175" className="sound-grid-line" /><text x="224" y="87">Re</text><text x="99" y="23">Im</text>
            <path d="M90 95H140" className="phasor-a" markerEnd="url(#soundArrowA)" /><path d={`M90 95L${vectorX} ${vectorY}`} className="phasor-b" markerEnd="url(#soundArrowB)" /><path d={`M140 95L${sumX} ${sumY}`} className="phasor-b" markerEnd="url(#soundArrowB)" />
            <path d={`M90 95L${sumX} ${sumY}`} className="phasor-sum" />
            <text x="143" y="114">A = 1</text><text x="100" y="35">B = 1 · (cos φ + i sin φ)</text>
          </svg>
          <span>Die Zeigerlänge ist die Amplitude der Druckschwankung, ihr Winkel die Phase. Addieren heißt: Zeiger aneinanderhängen.</span>
        </div>
      </div>
      <div className="sound-controls"><button type="button" className="play-button" onClick={play}>{playing ? <VolumeX size={17} /> : <Volume2 size={17} />}{playing ? "Ton stoppen" : "A + B hören"}</button><label><span>Phase von B <b>{degrees}°</b></span><input type="range" min="0" max="360" step="1" value={degrees} onChange={(event) => setDegrees(Number(event.target.value))} /></label><div className={`sound-result ${amplitude < 0.05 ? "silent" : ""}`}><span>Gemeinsame Stärke</span><strong>{amplitude.toLocaleString("de-AT", { maximumFractionDigits: 2 })}</strong></div></div>
      <div className="sound-explanation"><div><strong>0°: gemeinsam lauter</strong><p>Beide Wellenberge treffen gleichzeitig ein. Die Stärke wird 1 + 1 = 2.</p></div><div><strong>180°: Stille</strong><p>Der Berg von A trifft auf das Tal von B. 1 + (−1) = 0. Genau dieses Prinzip nutzt aktive Geräuschunterdrückung.</p></div><div><strong>Und die komplexen Zahlen?</strong><p>Statt jede Welle Punkt für Punkt zu addieren, addiert man ihre zwei Zeiger. Musiksoftware und Radios berechnen so, welche Frequenzen mit welcher Stärke und Phase vorkommen.</p></div></div>
    </div>
  );
}
