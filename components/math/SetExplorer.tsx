"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";

const samples = [
  { label: "7", sets: ["ℕ", "ℤ", "ℚ", "ℝ", "ℂ"], note: "Eine natürliche Zahl – und damit automatisch auch ganze, rationale, reelle und komplexe Zahl." },
  { label: "0", sets: ["ℕ₀", "ℤ", "ℚ", "ℝ", "ℂ"], note: "Die Null gehört zu ℕ₀. Ob ℕ mit oder ohne Null gemeint ist, muss das Buch oder die Lehrperson festlegen." },
  { label: "−4", sets: ["ℤ", "ℚ", "ℝ", "ℂ"], note: "Negativ, aber ganzzahlig: −4 = −4/1, deshalb auch rational." },
  { label: "2/3", sets: ["ℚ", "ℝ", "ℂ"], note: "Ein echter Bruch. Als Dezimalzahl 0,666… mit einer sich wiederholenden Periode." },
  { label: "0,125", sets: ["ℚ", "ℝ", "ℂ"], note: "Sieht nach Dezimalzahl aus, ist aber auch ein Bruch: 0,125 = 1/8." },
  { label: "√2", sets: ["ℝ", "ℂ"], note: "Irrational, aber reell: ein genauer Punkt auf dem Zahlenstrahl, kein endlicher oder periodischer Bruch." },
  { label: "π", sets: ["ℝ", "ℂ"], note: "Das berühmte Verhältnis von Kreisumfang zu Durchmesser ist irrational." },
  { label: "3 + 2i", sets: ["ℂ"], note: "Ein echter Imaginärteil macht die Zahl nicht-reell. Auf dem Zahlenstrahl gibt es für sie keinen Platz." },
];
const setNames = ["ℕ", "ℤ", "ℚ", "ℝ", "ℂ"];

export default function SetExplorer() {
  const [selected, setSelected] = useState(5);
  const current = samples[selected];
  const belongs = (set: string) => current.sets.includes(set) || (set === "ℕ" && current.sets.includes("ℕ₀"));

  return (
    <div className="set-explorer">
      <div className="sample-picker" role="group" aria-label="Zahl zum Einordnen auswählen">{samples.map((sample, index) => <button key={sample.label} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>{sample.label}</button>)}</div>
      <div className="set-result" aria-live="polite">
        <div className="chosen-number"><span>Deine Zahl</span><strong>{current.label}</strong><p>{current.note}</p></div>
        <div className="membership-grid">{setNames.map((set) => <div key={set} className={belongs(set) ? "is-member" : "not-member"}><strong>{set === "ℕ" && current.label === "0" ? "ℕ₀" : set}</strong><span>{belongs(set) ? <Check size={15} /> : <X size={15} />}{belongs(set) ? "ist enthalten" : "nicht enthalten"}</span></div>)}</div>
      </div>
      <p className="set-tip"><strong>Merke:</strong> Alles links ist auch in den größeren Räumen rechts enthalten. Nur die irrationalen Zahlen bilden eine eigene Gruppe innerhalb von ℝ, neben ℚ.</p>
    </div>
  );
}
