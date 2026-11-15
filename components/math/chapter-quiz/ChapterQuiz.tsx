"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, RefreshCw, Sparkles, XCircle } from "lucide-react";
import {
  type ChapterId,
  type GeneratedQuestion,
  generateChapterQuiz,
} from "./questionGenerator";
import "./chapter-quiz.css";

export default function ChapterQuiz({
  chapter,
  title,
}: {
  chapter: ChapterId;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>(() =>
    generateChapterQuiz(chapter)
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[index];

  const handlePick = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  };

  const handleRestart = () => {
    setQuestions(generateChapterQuiz(chapter));
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="cq-wrap">
      <button
        type="button"
        className="cq-toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <div className="cq-toggle-left">
          <Sparkles size={18} />
          <span>
            <strong>Optionaler Kurz-Check:</strong> {title} ({questions.length} Fragen)
          </span>
        </div>
        <ChevronDown
          size={18}
          className={open ? "rotated" : ""}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="cq-body">
          {!finished ? (
            <>
              <div className="cq-meta">
                <span className="cq-tag">{current.tag}</span>
                <span className="cq-count">
                  Frage {index + 1} von {questions.length}
                </span>
              </div>

              <div className="cq-bar" aria-hidden="true">
                <div
                  className="cq-bar-fill"
                  style={{ width: `${((index + 1) / questions.length) * 100}%` }}
                />
              </div>

              <h4 className="cq-prompt">{current.prompt}</h4>

              <div className="cq-options">
                {current.options.map((opt, optIdx) => {
                  const isCorrect = optIdx === current.correctIndex;
                  const isPicked = picked === optIdx;
                  let cls = "";
                  if (picked !== null) {
                    if (isCorrect) cls = "correct";
                    else if (isPicked) cls = "wrong";
                    else cls = "dimmed";
                  }
                  return (
                    <button
                      key={`${current.id}-${optIdx}`}
                      type="button"
                      className={cls}
                      disabled={picked !== null}
                      onClick={() => handlePick(optIdx)}
                    >
                      <span>{opt}</span>
                      {picked !== null && isCorrect && <CheckCircle2 size={18} />}
                      {picked !== null && isPicked && !isCorrect && <XCircle size={18} />}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div
                  className={`cq-feedback ${
                    picked === current.correctIndex ? "right" : ""
                  }`}
                >
                  <p>{current.explanation}</p>
                  <button
                    type="button"
                    className="cq-next-btn"
                    onClick={handleNext}
                  >
                    {index + 1 >= questions.length
                      ? "Auswertung ansehen"
                      : "Nächste Frage →"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="cq-finish">
              <strong>
                {score} von {questions.length} richtig!
              </strong>
              <p>
                {score === questions.length
                  ? "Perfekt – du hast das Prinzip komplett drauf."
                  : "Stark! Mit jeder Runde bekommst du frisch generierte Zahlen."}
              </p>
              <button
                type="button"
                className="cq-restart-btn"
                onClick={handleRestart}
              >
                <RefreshCw size={16} />
                <span>Neue Runde mit anderen Zahlen</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
