"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const steps = [
  { radicand: 9, title: "Ein ganz normaler Anfang", text: "Ein Quadrat hat 9 Kästchen. Weil 3 · 3 = 9, ist seine Seitenlänge 3. Die Wurzel zieht damit eine bekannte Rechnung rückwärts: Nicht „Was ist 3²?“, sondern „Welche Zahl ergibt quadriert 9?“" },
  { radicand: 4, title: "Die Wurzel ist eine Länge", text: "Vier Kästchen ergeben ein 2 × 2-Quadrat. √4 = 2. Auf dem Zahlenstrahl liegt die Antwort genau bei 2 – ganz ohne i, ganz ohne neue Achse." },
  { radicand: 2, title: "Dieselbe Frage, eine überraschende Antwort", text: "Auch eine Fläche von 2 kannst du als Quadrat zeichnen. Seine Seitenlänge ist √2 ≈ 1,414… Sie liegt eindeutig auf dem normalen Zahlenstrahl, lässt sich aber nicht als Bruch schreiben." },
  { radicand: 1, title: "Der Übergang bleibt harmlos", text: "√1 = 1. Die Seitenlänge und die Zahl auf dem Strahl sind weiterhin dieselbe Größe. Genau diese vertraute Bildidee nehmen wir gleich mit." },
  { radicand: 0, title: "Die Null funktioniert noch", text: "0² = 0, deshalb ist √0 = 0. Ein Quadrat mit Seitenlänge 0 hat keine sichtbare Fläche mehr. Doch die Rechnung bleibt eindeutig." },
  { radicand: -1, title: "Jetzt bricht der Zahlenstrahl auf", text: "Eine negative Fläche kannst du nicht als gewöhnliches Quadrat zeichnen. Und keine reelle Zahl ergibt quadriert −1. Die neue Zahl i wird genau so definiert, dass i² = −1 gilt. Ihr Platz ist einen Schritt senkrecht über der 0 – bei 1 auf der neuen imaginären Achse." },
];

export default function RootJourney() {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const isComplex = step.radicand < 0;
  const root = Math.sqrt(Math.max(0, step.radicand));
  const side = root * 42;
  const squareX = 155 - side / 2;
  const squareY = 150 - side / 2;
  const markerX = 180 + (isComplex ? 0 : root * 36);

  return (
    <div className="lab root-journey">
      <div className="lab-heading"><span className="lab-tag">SCHRITT FÜR SCHRITT</span><span>Von einer Fläche zu einer neuen Zahl</span></div>
      <div className="root-step-tabs" role="group" aria-label="Wurzelschritte">
        {steps.map((item, i) => <button key={item.radicand} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>√{item.radicand < 0 ? "−1" : item.radicand}</button>)}
      </div>
      <div className="root-visual-grid">
        <div className="root-diagrams">
          <svg viewBox="0 0 310 300" role="img" aria-label={isComplex ? "Eine negative Fläche kann nicht als gewöhnliches Quadrat gezeichnet werden" : `Quadrat mit Fläche ${step.radicand} und Seitenlänge Wurzel ${step.radicand}`}>
            <defs><pattern id="rootGrid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="#c8d5cb" strokeWidth="1" /></pattern></defs>
            <text x="155" y="27" textAnchor="middle" className="root-column-title">{isComplex ? "KEIN GEWÖHNLICHES QUADRAT" : "FLÄCHE ALS QUADRAT"}</text>
            {!isComplex && step.radicand > 0 && <>
              <rect x={squareX} y={squareY} width={side} height={side} fill="url(#rootGrid)" className="root-square" />
              {root === 3 && <>{[1, 2].map((n) => <g key={n}><path d={`M${squareX + n * 42} ${squareY}V${squareY + side}M${squareX} ${squareY + n * 42}H${squareX + side}`} className="root-unit-line" /></g>)}</>}
              {root === 2 && <path d={`M${squareX + 42} ${squareY}V${squareY + side}M${squareX} ${squareY + 42}H${squareX + side}`} className="root-unit-line" />}
              <text x="155" y={squareY + side + 28} textAnchor="middle" className="root-side-label">Seite = √{step.radicand} = {root.toLocaleString("de-AT", { maximumFractionDigits: 4 })}{step.radicand === 2 ? " …" : ""}</text>
              <text x="155" y={squareY + side / 2 + 5} textAnchor="middle" className="root-area-label">Fläche {step.radicand}</text>
            </>}
            {step.radicand === 0 && <><circle cx="155" cy="150" r="7" className="root-zero-point" /><text x="155" y="185" textAnchor="middle" className="root-side-label">Seite = 0 · Fläche = 0</text></>}
            {isComplex && <><rect x="95" y="90" width="120" height="120" className="root-impossible-square" /><path d="M105 100L205 200M205 100L105 200" className="root-cross" /><text x="155" y="240" textAnchor="middle" className="root-side-label">Fläche −1? So nicht.</text></>}
          </svg>
          <svg viewBox="0 0 360 300" role="img" aria-label={isComplex ? "Wurzel aus minus eins hat auf der reellen Achse keinen Platz; i liegt auf der senkrechten imaginären Achse" : `Wurzel ${step.radicand} auf dem normalen reellen Zahlenstrahl`}>
            <defs><marker id="rootArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#667b70" /></marker></defs>
            <text x="180" y="27" textAnchor="middle" className="root-column-title">{isComplex ? "EINE ZWEITE ACHSE ENTSTEHT" : "DER NORMALE ZAHLENSTRAHL"}</text>
            <path d="M20 245H340" className="root-axis" markerEnd="url(#rootArrow)" />
            {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => <g key={n}><path d={`M${180 + n * 36} 239V251`} className="root-tick" /><text x={180 + n * 36} y="268" textAnchor="middle" className="root-tick-label">{n}</text></g>)}
            <text x="330" y="232" textAnchor="end" className="root-axis-label">{isComplex ? "Re" : "reelle Zahlen"}</text>
            {!isComplex ? <><circle cx={markerX} cy="245" r="9" className="root-number-point" /><text x={markerX} y="218" textAnchor="middle" className="root-number-label">√{step.radicand} = {root.toLocaleString("de-AT", { maximumFractionDigits: 4 })}{step.radicand === 2 ? " …" : ""}</text></> : <>
              <text x="190" y="217" className="root-no-place">hier gibt es keinen Platz für √−1</text>
              <path d="M180 245V65" className="root-axis imaginary-axis" markerEnd="url(#rootArrow)" />
              <path d="M174 209H186M174 173H186M174 137H186M174 101H186" className="root-tick" />
              <text x="194" y="73" className="root-axis-label">Im</text><text x="194" y="105" className="root-tick-label">i</text>
              <path d="M180 245V101" className="root-i-vector" /><circle cx="180" cy="101" r="9" className="root-i-point" /><text x="160" y="125" textAnchor="end" className="root-number-label">i² = −1</text>
            </>}
          </svg>
        </div>
        <div className="root-equation"><span>SCHRITT {index + 1} VON 6</span><h3>{step.title}</h3><strong>{isComplex ? "i · i = −1" : step.radicand === 2 ? "√2 · √2 = 2" : `${root.toLocaleString("de-AT")} · ${root.toLocaleString("de-AT")} = ${step.radicand}`}</strong><p>{step.text}</p></div>
      </div>
      <div className="root-navigation"><button type="button" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}><ArrowLeft size={16} /> Zurück</button><div>{steps.map((_, i) => <i key={i} className={i === index ? "active" : ""} />)}</div><button type="button" onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))} disabled={index === steps.length - 1}>{index === 4 ? "Und bei −1?" : "Weiter"}<ArrowRight size={16} /></button></div>
    </div>
  );
}
