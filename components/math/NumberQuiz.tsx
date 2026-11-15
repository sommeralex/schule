"use client";

import { useState } from "react";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";

const questions = [
  { q: "Welche Zahl brauchst du für die Rechnung 2 − 5?", options: ["−3, also eine ganze Zahl", "3, also eine natürliche Zahl", "1/2, also nur eine rationale Zahl"], answer: 0, why: "Mit ℤ kannst du auch unter null rechnen: 2 − 5 = −3." },
  { q: "Warum ist 0,75 eine rationale Zahl?", options: ["Weil sie positiv ist", "Weil man sie als 3/4 schreiben kann", "Weil sie weniger als 1 ist"], answer: 1, why: "Rational heißt: als Bruch ganzer Zahlen darstellbar. 0,75 = 75/100 = 3/4." },
  { q: "Welche Aussage über irrationale Zahlen stimmt?", options: ["Sie liegen nicht auf dem Zahlenstrahl", "Sie sind immer negativ", "Ihre Dezimaldarstellung endet nicht und hat keine Periode"], answer: 2, why: "√2 und π haben einen genauen Platz auf dem reellen Zahlenstrahl, aber unendlich viele nichtperiodische Nachkommastellen." },
  { q: "Welche Zahlenmenge füllt den Zahlenstrahl lückenlos?", options: ["ℚ", "ℝ", "ℤ"], answer: 1, why: "Zwischen rationalen Zahlen bleiben noch Plätze für irrationale Zahlen wie √2. ℝ enthält beide." },
  { q: "Was bewirkt die Multiplikation einer komplexen Zahl mit i?", options: ["Eine Drehung um 90°", "Die Zahl wird immer null", "Der Imaginärteil verschwindet"], answer: 0, why: "In der Zahlenebene dreht i jeden Zeiger um 90° gegen den Uhrzeigersinn. Deshalb gilt i² = −1." },
];

export default function NumberQuiz() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const current = questions[index];

  const choose = (choice: number) => {
    if (selected !== null) return;
    setSelected(choice);
    if (choice === current.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (index === questions.length - 1) setFinished(true);
    else { setIndex((i) => i + 1); setSelected(null); }
  };
  const reset = () => { setIndex(0); setSelected(null); setScore(0); setFinished(false); };

  return (
    <div className="number-quiz">
      <div className="quiz-top"><span>KNOW-HOW-CHECK</span><span>{finished ? "Fertig" : `${index + 1} / ${questions.length}`}</span></div>
      <div className="quiz-progress"><i style={{ width: `${((finished ? questions.length : index) / questions.length) * 100}%` }} /></div>
      {finished ? <div className="quiz-finish"><span className="quiz-score">{score}<small>/ {questions.length}</small></span><h3>{score === 5 ? "Zahlenprofi!" : score >= 3 ? "Stark – das sitzt schon gut!" : "Guter Anfang – entdecke noch einmal!"}</h3><p>{score === 5 ? "Du kennst dich im Zahlen-Universum aus. Kannst du es jetzt auch jemand anderem erklären?" : "Spring zurück zu den Experimenten und probiere besonders die Stellen noch einmal aus, die dich überrascht haben."}</p><button type="button" className="quiz-next" onClick={reset}><RotateCcw size={17} /> Noch einmal</button></div> : <>
        <h3>{current.q}</h3>
        <div className="quiz-options">{current.options.map((option, i) => <button key={option} type="button" onClick={() => choose(i)} className={selected === null ? "" : i === current.answer ? "correct" : i === selected ? "wrong" : "dimmed"} disabled={selected !== null}><span>{String.fromCharCode(65 + i)}</span>{option}{selected !== null && i === current.answer && <Check size={18} />}{selected === i && i !== current.answer && <X size={18} />}</button>)}</div>
        {selected !== null && <div className={`quiz-feedback ${selected === current.answer ? "right" : ""}`} aria-live="polite"><strong>{selected === current.answer ? "Genau!" : "Noch nicht ganz."}</strong> {current.why}</div>}
        <button type="button" className="quiz-next" disabled={selected === null} onClick={next}>{index === questions.length - 1 ? "Ergebnis ansehen" : "Nächste Frage"}<ArrowRight size={17} /></button>
      </>}
    </div>
  );
}
