"use client";

import { useState } from "react";

const numbers = [
  { id: "zero", symbol: "0", name: "Die Null", space: "ℕ₀ · ℤ · ℚ · ℝ · ℂ", tag: "Das sichtbare Nichts" },
  { id: "one", symbol: "1", name: "Die Eins", space: "ℕ · ℤ · ℚ · ℝ · ℂ", tag: "Die unsichtbare Verstärkung" },
  { id: "two", symbol: "2", name: "Die Zwei", space: "ℕ · ℤ · ℚ · ℝ · ℂ", tag: "Die Sprache der Computer" },
  { id: "root", symbol: "√2", name: "Wurzel aus 2", space: "ℝ · ℂ", tag: "Der erste Bruch-Bruch" },
  { id: "phi", symbol: "φ", name: "Goldener Schnitt", space: "ℝ · ℂ", tag: "Rechteck im Rechteck" },
  { id: "pi", symbol: "π", name: "Kreiszahl", space: "ℝ · ℂ", tag: "In jedem Kreis" },
  { id: "e", symbol: "e", name: "Eulersche Zahl", space: "ℝ · ℂ", tag: "Der Takt des Wachstums" },
  { id: "i", symbol: "i", name: "Imaginäre Einheit", space: "ℂ", tag: "Eine Vierteldrehung" },
] as const;

type NumberId = (typeof numbers)[number]["id"];

function NumberVisual({ id }: { id: NumberId }) {
  const [n, setN] = useState(10);
  if (id === "zero") return <div className="special-zero-visual"><div><b>2</b><b>0</b><b>3</b></div><span>= 2 Hunderter + 0 Zehner + 3 Einer</span><p>Ohne die 0 wäre daraus 23. Die Null hält den leeren Platz – und macht unser Stellenwertsystem erst richtig praktisch.</p></div>;
  if (id === "one") return <div className="special-one-visual"><div><span>7</span><i>·</i><span>1</span><i>=</i><span>7</span></div><div><span>−4</span><i>·</i><span>1</span><i>=</i><span>−4</span></div><p>Multiplizieren mit 1 verändert nichts. Deshalb heißt 1 <b>neutrales Element der Multiplikation</b>. Beim Teilen und bei Brüchen ist sie der Maßstab für „ein Ganzes“.</p></div>;
  if (id === "two") return <div className="special-two-visual"><div className="binary-number"><span>1</span><span>1</span><span>0</span><span>1</span></div><strong>13 = 8 + 4 + 0 + 1 = 1101₂</strong><p>Computer speichern alles mit zwei Zuständen: 0 und 1. Die 2 ist außerdem die kleinste und einzige gerade Primzahl – alle anderen geraden Zahlen sind durch 2 teilbar.</p></div>;
  if (id === "root") return <div className="special-root-visual"><svg viewBox="0 0 300 190"><path d="M45 145H185V5H45Z" className="special-geometry" /><path d="M45 145L185 5" className="special-accent-line" /><text x="115" y="163">1</text><text x="32" y="80">1</text><text x="106" y="67" transform="rotate(-45 106 67)">√2</text></svg><p>√2 löst x² = 2. Sie ist irrational, aber <b>algebraisch</b>, weil sie eine Gleichung mit ganzzahligen Koeffizienten löst. Das wird bei der Extra-Meile wichtig.</p></div>;
  if (id === "phi") return <div className="special-phi-visual"><svg viewBox="0 0 300 190"><rect x="25" y="25" width="220" height="136" className="special-geometry" /><path d="M161 25V161M161 72H245" className="special-accent-line" /><text x="93" y="98">1 × 1</text><text x="203" y="53">kleineres</text><text x="203" y="67">Rechteck</text><text x="135" y="182">φ = (1 + √5) / 2 ≈ 1,618…</text></svg><p>Entferne ein Quadrat vom goldenen Rechteck: Das übrige Rechteck hat dieselben Seitenverhältnisse. φ löst x² = x + 1. Manche Pflanzen nähern sich diesem Winkel an – aber nicht jede Spirale ist automatisch „golden“.</p></div>;
  if (id === "pi") return <div className="special-pi-visual"><svg viewBox="0 0 300 190"><circle cx="150" cy="90" r="67" className="special-geometry" /><path d="M83 90H217" className="special-accent-line" /><text x="150" y="82" textAnchor="middle">Durchmesser d</text><text x="150" y="178" textAnchor="middle">Umfang = π · d</text></svg><p>π ist das Verhältnis Umfang ÷ Durchmesser – bei einem winzigen Kreis und bei einem Riesenrad. π ist nicht nur irrational, sondern sogar <b>transzendent</b>.</p></div>;
  if (id === "e") return <div className="special-e-visual"><div className="interest-formula">(1 + 1/n)ⁿ → e</div><label>n = {n}<input type="range" min="1" max="1000" value={n} onChange={(event) => setN(Number(event.target.value))} /></label><strong>{Math.pow(1 + 1 / n, n).toLocaleString("de-AT", { maximumFractionDigits: 8 })}</strong><p>Stell dir 100 % Wachstum vor, das in n kleinen Schritten gutgeschrieben wird. Je öfter, desto näher kommt das Ergebnis an e ≈ 2,71828… – es wird aber nicht unendlich groß. So beschreibt e stetiges Wachstum.</p></div>;
  return <div className="special-i-visual"><div className="i-rotation"><span>1</span><i>→</i><span>i</span><i>→</i><span>−1</span><i>→</i><span>−i</span><i>→</i><span>1</span></div><p>Jede Multiplikation mit i dreht um 90°. Nach vier Drehungen bist du zurück: i⁴ = 1. Diese Drehung ist der Schlüssel zu Schwingungen und Wechselstrom.</p></div>;
}

export default function SpecialNumbers() {
  const [selected, setSelected] = useState<NumberId>("pi");
  const current = numbers.find((number) => number.id === selected)!;
  return (
    <div className="special-numbers">
      <div className="special-number-tabs" role="tablist" aria-label="Besondere Zahl auswählen">{numbers.map((number) => <button key={number.id} type="button" role="tab" aria-selected={selected === number.id} onClick={() => setSelected(number.id)}><strong>{number.symbol}</strong><span>{number.name}</span></button>)}</div>
      <div className="special-number-detail" role="tabpanel">
        <div className="special-number-heading"><span>{current.tag}</span><h3>{current.name}</h3><small>{current.space}</small></div>
        <NumberVisual key={current.id} id={current.id} />
      </div>
    </div>
  );
}
