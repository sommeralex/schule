"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { COMPLEX_STAGES } from "./types";
import Stage1WaveMinus from "./Stage1WaveMinus";
import Stage2DeadEnd1D from "./Stage2DeadEnd1D";
import Stage3Rotate2D from "./Stage3Rotate2D";
import Stage4RealWorldPower from "./Stage4RealWorldPower";
import "./complex-journey.css";

export default function ComplexJourneyModule() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [interacted, setInteracted] = useState<Record<number, boolean>>({
    0: false,
    1: false,
    2: false,
    3: false,
  });

  const stage = COMPLEX_STAGES[activeIndex];
  const progressPct = ((activeIndex + 1) / COMPLEX_STAGES.length) * 100;

  const markInteracted = (idx: number) => {
    setInteracted((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
  };

  const goTo = (idx: number) => {
    setActiveIndex(Math.max(0, Math.min(COMPLEX_STAGES.length - 1, idx)));
  };

  return (
    <section
      className={`cj-shell theme-${stage.color}`}
      aria-label="Interaktives Lernmodul: Komplexe Zahlen intuitiv verstehen"
    >
      {/* Top Progress Bar & Stage Pills */}
      <div className="cj-topbar">
        <div className="cj-progress-track" aria-hidden="true">
          <div
            className="cj-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <nav className="cj-stepper-nav" aria-label="Stufen-Auswahl">
          {COMPLEX_STAGES.map((item, idx) => {
            const isActive = idx === activeIndex;
            const isDone = interacted[idx] && !isActive;
            return (
              <button
                key={item.id}
                type="button"
                className={`cj-step-pill ${isActive ? "active" : ""} ${
                  isDone ? "done" : ""
                }`}
                aria-current={isActive ? "step" : undefined}
                onClick={() => goTo(idx)}
              >
                <span className="cj-step-num">
                  {isDone ? <Check size={14} strokeWidth={3} /> : item.id}
                </span>
                <span className="cj-step-label">{item.shortTitle}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Stage Header */}
      <header className="cj-header">
        <span className="cj-kicker">{stage.kicker}</span>
        <h3>{stage.title}</h3>
      </header>

      {/* Active Stage Content */}
      <div className="cj-body" key={stage.id}>
        {activeIndex === 0 && (
          <Stage1WaveMinus onInteract={() => markInteracted(0)} />
        )}
        {activeIndex === 1 && (
          <Stage2DeadEnd1D
            onInteract={() => markInteracted(1)}
            onUnlockNext={() => {
              markInteracted(1);
              goTo(2);
            }}
          />
        )}
        {activeIndex === 2 && (
          <Stage3Rotate2D onInteract={() => markInteracted(2)} />
        )}
        {activeIndex === 3 && (
          <Stage4RealWorldPower onInteract={() => markInteracted(3)} />
        )}
      </div>

      {/* Aha-Satz Banner */}
      <div className="cj-aha-footer">
        <div className="cj-aha-icon" aria-hidden="true">
          <Sparkles size={20} />
        </div>
        <div>
          <span className="cj-aha-label">AHA-MOMENT · STUFE {stage.id}</span>
          <p>{stage.ahaSentence}</p>
        </div>
      </div>

      {/* Bottom Prev/Next Navigation */}
      <footer className="cj-footer-nav">
        <button
          type="button"
          className="cj-nav-btn prev"
          onClick={() => goTo(activeIndex - 1)}
          disabled={activeIndex === 0}
        >
          <ArrowLeft size={18} />
          <span>Zurück</span>
        </button>

        <span className="cj-page-indicator">
          Stufe {activeIndex + 1} von {COMPLEX_STAGES.length}
        </span>

        {activeIndex < COMPLEX_STAGES.length - 1 ? (
          <button
            type="button"
            className="cj-nav-btn next"
            onClick={() => goTo(activeIndex + 1)}
          >
            <span>Weiter zu Stufe {activeIndex + 2}</span>
            <ArrowRight size={18} />
          </button>
        ) : (
          <button
            type="button"
            className="cj-nav-btn next finish"
            onClick={() => goTo(0)}
          >
            <span>Nochmal von vorn</span>
            <ArrowRight size={18} />
          </button>
        )}
      </footer>
    </section>
  );
}
