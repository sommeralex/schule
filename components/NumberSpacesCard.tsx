"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const spaces = [
  { id: "natuerlich", symbol: "ℕ", name: "Natürliche Zahlen", question: "Wie viele?", notation: "ℕ = { 1, 2, 3, … }", description: "Die Zahlen zum Zählen. Mit ℕ₀ kommt auch die Null dazu.", examples: ["1", "2", "42"], next: "Neu als Nächstes: negative ganze Zahlen.", color: "mint" },
  { id: "ganz", symbol: "ℤ", name: "Ganze Zahlen", question: "Vorwärts oder rückwärts?", notation: "ℤ = { …, −2, −1, 0, 1, 2, … }", description: "Sie erweitern den Zahlenstrahl nach links – für Kälte, Schulden und Rückschritte.", examples: ["−7", "0", "5"], next: "Neu als Nächstes: Brüche und Anteile.", color: "blue" },
  { id: "rational", symbol: "ℚ", name: "Rationale Zahlen", question: "Wie teilen wir gerecht?", notation: "ℚ = { a/b | a, b ∈ ℤ, b ≠ 0 }", description: "Alles, was sich als Bruch ganzer Zahlen schreiben lässt – auch endliche und periodische Kommazahlen.", examples: ["½", "−¾", "0,125"], next: "Neu als Nächstes: irrationale Längen.", color: "yellow" },
  { id: "reell", symbol: "ℝ", name: "Reelle Zahlen", question: "Welcher Punkt auf dem Zahlenstrahl?", notation: "ℝ = ℚ ∪ (ℝ \\ ℚ)", description: "Rationale und irrationale Zahlen füllen gemeinsam den gesamten Zahlenstrahl.", examples: ["√2", "π", "−4,5"], next: "Neu als Nächstes: eine zweite Zahlenrichtung.", color: "coral" },
  { id: "komplex", symbol: "ℂ", name: "Komplexe Zahlen", question: "Wie rechnet man mit Drehungen?", notation: "ℂ = { a + bi | a, b ∈ ℝ }", description: "Ein Realteil und ein Imaginärteil bilden einen Punkt in der Ebene. Multiplikation mit i dreht um 90°.", examples: ["i", "3 + 2i", "−i"], next: "Extra-Meile: transzendente Zahlen und Quaternionen.", color: "purple" },
] as const;

export default function NumberSpacesCard() {
  const [selected, setSelected] = useState(0);
  const current = spaces[selected];

  return (
    <article className={`number-spaces-card theme-${current.color}`}>
      <div className="spaces-card-heading"><div><span>EINE KARTE · FÜNF WERKZEUGKÄSTEN</span><h2>Alle Zahlenräume auf einen Blick.</h2></div><p>Klick dich durch. Jeder Raum beantwortet eine neue Frage.</p></div>
      <div className="spaces-card-tabs" role="tablist" aria-label="Zahlenraum auswählen">{spaces.map((space, index) => <button key={space.symbol} type="button" role="tab" aria-selected={selected === index} aria-controls="space-card-panel" onClick={() => setSelected(index)}><strong>{space.symbol}</strong><span>{space.name}</span></button>)}</div>
      <div className="spaces-card-panel" id="space-card-panel" role="tabpanel">
        <div className="spaces-card-visual" aria-hidden="true"><span className="spaces-big-symbol">{current.symbol}</span><div className="spaces-examples">{current.examples.map((example, i) => <span key={example} style={{ "--example-index": i } as React.CSSProperties}>{example}</span>)}</div><small>{current.question}</small></div>
        <div className="spaces-card-copy"><span className="spaces-card-step">0{selected + 1} / 05</span><h3>{current.name}</h3><strong className="spaces-notation">{current.notation}</strong><p>{current.description}</p><div className="spaces-next-question">{current.next}</div><Link href={`/mathematik/zahlenraeume#${current.id}`}>Zum Detailabschnitt <ArrowUpRight size={17} /></Link></div>
      </div>
      <div className="spaces-card-footer"><div className="spaces-chain">{spaces.map((space, index) => <span key={space.symbol} className={index <= selected ? "reached" : ""}>{space.symbol}{index < spaces.length - 1 && <i>⊂</i>}</span>)}</div><button type="button" onClick={() => setSelected((selected + 1) % spaces.length)}>{selected === spaces.length - 1 ? "Wieder bei ℕ beginnen" : `Weiter zu ${spaces[selected + 1].symbol}`}<ArrowRight size={16} /></button></div>
    </article>
  );
}
