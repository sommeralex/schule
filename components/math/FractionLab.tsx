"use client";

import { useState } from "react";

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function terminates(numerator: number, denominator: number) {
  let d = denominator / gcd(numerator || 1, denominator);
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d === 1;
}

function sector(index: number, total: number) {
  const start = (index / total) * Math.PI * 2 - Math.PI / 2;
  const end = ((index + 1) / total) * Math.PI * 2 - Math.PI / 2;
  const x1 = 100 + 82 * Math.cos(start);
  const y1 = 100 + 82 * Math.sin(start);
  const x2 = 100 + 82 * Math.cos(end);
  const y2 = 100 + 82 * Math.sin(end);
  return `M 100 100 L ${x1} ${y1} A 82 82 0 0 1 ${x2} ${y2} Z`;
}

export default function FractionLab() {
  const [numerator, setNumerator] = useState(1);
  const [denominator, setDenominator] = useState(4);
  const decimal = numerator / denominator;
  const exactDecimal = terminates(numerator, denominator);

  const changeDenominator = (value: number) => {
    setDenominator(value);
    setNumerator((n) => Math.min(n, value));
  };

  return (
    <div className="lab fraction-lab">
      <div className="lab-heading"><span className="lab-tag">AUSPROBIEREN</span><span>Teile einen Kuchen gerecht.</span></div>
      <div className="fraction-stage">
        <svg viewBox="0 0 200 200" className="fraction-pie" role="img" aria-label={`${numerator} von ${denominator} Kuchenstücken sind markiert`}>
          {Array.from({ length: denominator }, (_, i) => <path key={i} d={sector(i, denominator)} className={i < numerator ? "pie-slice filled" : "pie-slice"} />)}
          <circle cx="100" cy="100" r="82" fill="none" className="pie-outline" />
        </svg>
        <div className="fraction-readout"><span className="fraction-number"><b>{numerator}</b><i /><b>{denominator}</b></span><span className="equals">=</span><strong>{decimal.toLocaleString("de-AT", { maximumFractionDigits: 6 })}{exactDecimal ? "" : " …"}</strong><p>{exactDecimal ? "Der Dezimalbruch endet." : "Die Nachkommastellen wiederholen sich."}</p></div>
      </div>
      <div className="lab-controls fraction-controls">
        <label><span>Zähler <b>{numerator}</b><small>markierte Stücke</small></span><input type="range" min="0" max={denominator} value={numerator} onChange={(e) => setNumerator(Number(e.target.value))} /></label>
        <label><span>Nenner <b>{denominator}</b><small>Stücke insgesamt</small></span><input type="range" min="1" max="12" value={denominator} onChange={(e) => changeDenominator(Number(e.target.value))} /></label>
      </div>
      <div className="fraction-examples" aria-label="Bruchbeispiele">{[[1, 2], [1, 3], [3, 4], [5, 8]].map(([n, d]) => <button type="button" key={`${n}/${d}`} onClick={() => { setNumerator(n); setDenominator(d); }}>{n}/{d}</button>)}<button type="button" className="equivalent-button" onClick={() => { if (denominator <= 6) { setNumerator(numerator * 2); setDenominator(denominator * 2); } }} disabled={denominator > 6}>Wert verdoppeln? Nein: Bruch erweitern ×2</button></div>
      <div className="lab-formula"><span>ℚ = {'{'} a/b {'|'} a ∈ ℤ, b ∈ ℤ, b ≠ 0 {'}'}</span><small>ℚ wie „Quotient“. Jede rationale Zahl lässt sich als Bruch zweier ganzer Zahlen schreiben – durch null darf man aber nicht teilen.</small></div>
    </div>
  );
}
