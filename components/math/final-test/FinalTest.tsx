"use client";

import { useState } from "react";
import { ArrowRight, Check, ChevronDown, CircleHelp, RefreshCw, Sparkles, Trophy, X } from "lucide-react";
import { generateFinalTest, type FinalQuestion } from "./finalTestGenerator";
import "./final-test.css";

export default function FinalTest() {
  const [questions, setQuestions] = useState<FinalQuestion[]>([]);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const start = () => {
    setQuestions(generateFinalTest());
    setStarted(true);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  const current = questions[index];
  const choose = (option: number) => {
    if (picked !== null) return;
    setPicked(option);
    if (option === current.correctIndex) setScore((value) => value + 1);
  };
  const next = () => {
    if (index + 1 === questions.length) setFinished(true);
    else { setIndex((value) => value + 1); setPicked(null); }
  };

  if (!started) return (
    <div className="ft-start">
      <div className="ft-start-icon"><Sparkles size={28} /></div>
      <span>DYNAMISCHER ABSCHLUSSTEST</span>
      <h3>12 Formeln. 12 Entscheidungen.<br />Jede Runde anders.</h3>
      <p>Bestimme Ergebnisse und ihre kleinsten passenden Zahlenmengen. Mit Quadrat- und Kubikwurzeln, negativen Exponenten, Kommazahlen und i-Potenzen.</p>
      <div className="ft-start-tags"><span>12 Fragen</span><span>Zufällige Zahlen</span><span>Optionale Erklärungen</span></div>
      <button type="button" className="ft-primary" onClick={start}>Test starten <ArrowRight size={18} /></button>
    </div>
  );

  if (finished) return (
    <div className="ft-finish">
      <Trophy size={35} />
      <span>DEINE RUNDE IST FERTIG</span>
      <strong>{score}<small> / {questions.length}</small></strong>
      <h3>{score === 12 ? "Perfekt – Zahlenraum-Meister!" : score >= 9 ? "Sehr stark – das Prinzip sitzt!" : score >= 6 ? "Gute Basis – schau dir die Erklärungen an." : "Noch etwas Übung macht den Unterschied."}</h3>
      <p>In der nächsten Runde kommen andere Aufgabentypen und Zahlen. Ein Gegenbeispiel oder eine kleine Umformung ist oft der schnellste Weg zur Antwort.</p>
      <button type="button" className="ft-primary" onClick={start}><RefreshCw size={17} /> Neue 12 Aufgaben</button>
    </div>
  );

  return (
    <div className="ft-game">
      <div className="ft-meta"><span>{current.category}</span><strong>Frage {index + 1} / {questions.length}</strong></div>
      <div className="ft-progress" aria-hidden="true"><i style={{ width: `${((index + (picked !== null ? 1 : 0)) / questions.length) * 100}%` }} /></div>
      <h3 className="ft-prompt">{current.prompt}</h3>
      <div className="ft-options">
        {current.options.map((option, optionIndex) => {
          const correct = optionIndex === current.correctIndex;
          const selected = optionIndex === picked;
          const className = picked === null ? "" : correct ? "correct" : selected ? "wrong" : "dimmed";
          return <button key={`${current.id}-${optionIndex}`} type="button" className={className} disabled={picked !== null} onClick={() => choose(optionIndex)}><span className="ft-option-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{picked !== null && correct && <Check size={18} />}{picked !== null && selected && !correct && <X size={18} />}</button>;
        })}
      </div>
      {picked !== null && <div className={`ft-feedback ${picked === current.correctIndex ? "is-right" : "is-wrong"}`} aria-live="polite">
        <strong>{picked === current.correctIndex ? "Richtig!" : "Noch nicht – die Erklärung hilft."}</strong>
        <details className="ft-explanation"><summary><CircleHelp size={16} /> Antwort genau erklären <ChevronDown size={16} /></summary><p>{current.explanation}</p></details>
        <button type="button" className="ft-primary" onClick={next}>{index + 1 === questions.length ? "Ergebnis ansehen" : "Nächste Frage"}<ArrowRight size={17} /></button>
      </div>}
    </div>
  );
}
