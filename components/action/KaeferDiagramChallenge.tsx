"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bug,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Gift,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  DiagramCheatSheet,
  StDiagramSvg,
  VtDiagramSvg,
  type StSegment,
  type VtSegment,
} from "./MotionDiagramHint";
import { formatDe, parseGermanNumber } from "./scenarios";
import "./train-rescue.css";
import "./kaefer-diagramme.css";

interface KaeferOptionCard {
  id: string;
  label: string;
  subtitle?: string;
  vt?: VtSegment[];
  st?: StSegment[];
}

interface KaeferLevel {
  id: string;
  code: string;
  tabLabel: string;
  title: string;
  direction: "vt-to-st" | "st-to-vt" | "vt-distance";
  activeQuestion: string;
  storyBeats: { situation: string; problem: string; question: string };
  givenVt?: VtSegment[];
  givenSt?: StSegment[];
  solutionVt: VtSegment[];
  solutionSt: StSegment[];
  totalTime: number;
  maxPos: number;
  inputLabel: string;
  inputUnit: "cm" | "cm/s";
  inputPlaceholder: string;
  expectedValue: number;
  tolerance: number;
  allowZero: boolean;
  allowNegative: boolean;
  optionPrompt: string;
  options: KaeferOptionCard[];
  correctOptionId: string;
  hints: {
    tipTitle: string;
    tipBody: string;
    values: Array<{ label: string; value: string }>;
  };
  walkthrough: Array<{ title: string; math: string }>;
  takeaway: string;
}

const KAEFER_LEVELS: KaeferLevel[] = [
  {
    id: "kaefer-1-zurueck",
    code: "STUFE 1",
    tabLabel: "1 · Gleiche Fläche",
    title: "Zurück am Start (v-t → s-t)",
    direction: "vt-to-st",
    activeQuestion:
      "Wo ist der Käfer nach 12 s (in cm) – und welches s-t-Diagramm passt?",
    storyBeats: {
      situation:
        "Ein Käfer krabbelt 12 s auf einer Messschiene. Sein v-t-Diagramm zeigt oben zwei Dreiecke (+10 cm/s Spitze) und unten ein Rechteck (−10 cm/s).",
      problem:
        "Positive Fläche bedeutet vorwärts (+), negative Fläche unter der Achse bedeutet rückwärts (−)! Heben sich beide Flächen auf?",
      question:
        "Auf welcher Endposition (in cm) landet der Käfer nach 12 s? Wähle das passende s-t-Diagramm!",
    },
    givenVt: [
      { tStart: 0, tEnd: 4, vStart: 0, vEnd: 10 },
      { tStart: 4, tEnd: 8, vStart: 10, vEnd: 0 },
      { tStart: 8, tEnd: 12, vStart: -10, vEnd: -10 },
    ],
    solutionVt: [
      { tStart: 0, tEnd: 4, vStart: 0, vEnd: 10 },
      { tStart: 4, tEnd: 8, vStart: 10, vEnd: 0 },
      { tStart: 8, tEnd: 12, vStart: -10, vEnd: -10 },
    ],
    solutionSt: [
      { tStart: 0, tEnd: 4, sStart: 0, sEnd: 20, curve: "accel" },
      { tStart: 4, tEnd: 8, sStart: 20, sEnd: 40, curve: "decel" },
      { tStart: 8, tEnd: 12, sStart: 40, sEnd: 0, curve: "linear" },
    ],
    totalTime: 12,
    maxPos: 45,
    inputLabel: "Endposition nach 12 s (in cm)",
    inputUnit: "cm",
    inputPlaceholder: "Zentimeter eingeben",
    expectedValue: 0,
    tolerance: 0.2,
    allowZero: true,
    allowNegative: true,
    optionPrompt: "Welches s-t-Diagramm beschreibt dieselbe Fahrt?",
    options: [
      {
        id: "A",
        label: "Diagramm A",
        st: [
          { tStart: 0, tEnd: 4, sStart: 0, sEnd: 20, curve: "accel" },
          { tStart: 4, tEnd: 8, sStart: 20, sEnd: 40, curve: "decel" },
          { tStart: 8, tEnd: 12, sStart: 40, sEnd: 0, curve: "linear" },
        ],
      },
      {
        id: "B",
        label: "Diagramm B",
        st: [
          { tStart: 0, tEnd: 4, sStart: 0, sEnd: 20, curve: "accel" },
          { tStart: 4, tEnd: 8, sStart: 20, sEnd: 40, curve: "decel" },
          { tStart: 8, tEnd: 12, sStart: 40, sEnd: 20, curve: "linear" },
        ],
      },
      {
        id: "C",
        label: "Diagramm C",
        st: [
          { tStart: 0, tEnd: 4, sStart: 0, sEnd: 20, curve: "accel" },
          { tStart: 4, tEnd: 8, sStart: 20, sEnd: 40, curve: "decel" },
          { tStart: 8, tEnd: 12, sStart: 40, sEnd: 80, curve: "linear" },
        ],
      },
    ],
    correctOptionId: "A",
    hints: {
      tipTitle: "Vorzeichen-Regel",
      tipBody:
        "Oberhalb der t-Achse (v > 0): Käfer krabbelt vorwärts (+). Unterhalb (v < 0): Käfer krabbelt rückwärts (−).",
      values: [
        { label: "Fläche oben (0–8 s)", value: "10 · 8 ÷ 2 = +40 cm" },
        { label: "Fläche unten (8–12 s)", value: "−10 · 4 = −40 cm" },
      ],
    },
    walkthrough: [
      { title: "Fläche oben (0–8 s)", math: "(10 cm/s · 8 s) ÷ 2 = +40 cm" },
      { title: "Fläche unten (8–12 s)", math: "−10 cm/s · 4 s = −40 cm" },
      { title: "Endposition addieren", math: "+40 cm + (−40 cm) = 0 cm (zurück am Start!)" },
      { title: "Gesamtweg (Laufstrecke)", math: "40 cm + 40 cm = 80 cm (Tacho zählt beide)" },
    ],
    takeaway:
      "Gleiche Fläche über und unter der t-Achse heißt: Der Käfer ist exakt wieder am Startpunkt (0 cm)!",
  },
  {
    id: "kaefer-2-steigung",
    code: "STUFE 2",
    tabLabel: "2 · s-t → v-t",
    title: "Steigung wird zu Tempo (s-t → v-t)",
    direction: "st-to-vt",
    activeQuestion:
      "Wie schnell krabbelt der Käfer im 3. Abschnitt (8–14 s, mit Vorzeichen)?",
    storyBeats: {
      situation:
        "Diesmal kennst du das s-t-Diagramm: 0–5 s vorwärts auf 30 cm, 5–8 s Pause bei 30 cm, 8–14 s zurück auf 0 cm.",
      problem:
        "Im s-t-Diagramm steckt die Geschwindigkeit in der Steigung (v = Δs ÷ Δt). Geht es bergab, ist v negativ!",
      question:
        "Berechne v für den Rückweg (8–14 s, in cm/s mit Vorzeichen) und wähle das richtige v-t-Diagramm!",
    },
    givenSt: [
      { tStart: 0, tEnd: 5, sStart: 0, sEnd: 30, curve: "linear" },
      { tStart: 5, tEnd: 8, sStart: 30, sEnd: 30, curve: "linear" },
      { tStart: 8, tEnd: 14, sStart: 30, sEnd: 0, curve: "linear" },
    ],
    solutionSt: [
      { tStart: 0, tEnd: 5, sStart: 0, sEnd: 30, curve: "linear" },
      { tStart: 5, tEnd: 8, sStart: 30, sEnd: 30, curve: "linear" },
      { tStart: 8, tEnd: 14, sStart: 30, sEnd: 0, curve: "linear" },
    ],
    solutionVt: [
      { tStart: 0, tEnd: 5, vStart: 6, vEnd: 6 },
      { tStart: 5, tEnd: 8, vStart: 0, vEnd: 0 },
      { tStart: 8, tEnd: 14, vStart: -5, vEnd: -5 },
    ],
    totalTime: 14,
    maxPos: 35,
    inputLabel: "Tempo in Abschnitt 3 (8–14 s, in cm/s)",
    inputUnit: "cm/s",
    inputPlaceholder: "z. B. mit Minuszeichen",
    expectedValue: -5,
    tolerance: 0.2,
    allowZero: false,
    allowNegative: true,
    optionPrompt: "Welches v-t-Diagramm gehört zum s-t-Diagramm?",
    options: [
      {
        id: "A",
        label: "Diagramm A",
        vt: [
          { tStart: 0, tEnd: 5, vStart: 6, vEnd: 6 },
          { tStart: 5, tEnd: 8, vStart: 0, vEnd: 0 },
          { tStart: 8, tEnd: 14, vStart: 5, vEnd: 5 },
        ],
      },
      {
        id: "B",
        label: "Diagramm B",
        vt: [
          { tStart: 0, tEnd: 5, vStart: 6, vEnd: 6 },
          { tStart: 5, tEnd: 8, vStart: 0, vEnd: 0 },
          { tStart: 8, tEnd: 14, vStart: -5, vEnd: -5 },
        ],
      },
      {
        id: "C",
        label: "Diagramm C",
        vt: [
          { tStart: 0, tEnd: 5, vStart: 5, vEnd: 5 },
          { tStart: 5, tEnd: 8, vStart: 0, vEnd: 0 },
          { tStart: 8, tEnd: 14, vStart: -6, vEnd: -6 },
        ],
      },
    ],
    correctOptionId: "B",
    hints: {
      tipTitle: "Steigung = Δs ÷ Δt",
      tipBody:
        "Änderung der Position (Δs = Ende − Start) durch verstrichene Zeit (Δt). Beim Rückweg ist Ende < Start → Minus!",
      values: [
        { label: "Δs (8–14 s)", value: "0 − 30 = −30 cm" },
        { label: "Δt (8–14 s)", value: "14 − 8 = 6 s" },
      ],
    },
    walkthrough: [
      { title: "Abschnitt 1 (0–5 s)", math: "(30 − 0) ÷ 5 s = +6 cm/s" },
      { title: "Abschnitt 2 (5–8 s)", math: "waagrecht (Pause) → 0 cm/s" },
      { title: "Abschnitt 3 (8–14 s)", math: "(0 − 30) ÷ 6 s = −5 cm/s" },
      { title: "Flächen-Kontrolle", math: "+6·5 = +30 cm · −5·6 = −30 cm → zurück auf 0!" },
    ],
    takeaway:
      "Die Steigung im s-t-Diagramm ergibt direkt den Wert im v-t-Diagramm – und die Fläche im v-t-Diagramm führt exakt zurück zum s-t-Diagramm.",
  },
  {
    id: "kaefer-3-unterschied",
    code: "STUFE 3",
    tabLabel: "3 · Ort vs. Weg",
    title: "Endposition vs. Gesamtweg",
    direction: "vt-distance",
    activeQuestion:
      "Wo steht der Käfer nach 10 s (in cm) – und wie lang war sein Gesamtweg?",
    storyBeats: {
      situation:
        "Der Käfer läuft erst 6 s konstant mit +5 cm/s vorwärts. Von 6–10 s wird er rückwärts schneller (Dreieck: 0 bis −9 cm/s).",
      problem:
        "Achtung: Endposition (wo er steht) und Gesamtweg (wie viele cm seine Beine gelaufen sind) sind NICHT gleich!",
      question:
        "Berechne die Endposition (in cm) nach 10 s und wähle die richtige Kombination aus Ort & Gesamtweg!",
    },
    givenVt: [
      { tStart: 0, tEnd: 6, vStart: 5, vEnd: 5 },
      { tStart: 6, tEnd: 10, vStart: 0, vEnd: -9 },
    ],
    solutionVt: [
      { tStart: 0, tEnd: 6, vStart: 5, vEnd: 5 },
      { tStart: 6, tEnd: 10, vStart: 0, vEnd: -9 },
    ],
    solutionSt: [
      { tStart: 0, tEnd: 6, sStart: 0, sEnd: 30, curve: "linear" },
      { tStart: 6, tEnd: 10, sStart: 30, sEnd: 12, curve: "accel" },
    ],
    totalTime: 10,
    maxPos: 35,
    inputLabel: "Endposition nach 10 s (in cm)",
    inputUnit: "cm",
    inputPlaceholder: "Zentimeter eingeben",
    expectedValue: 12,
    tolerance: 0.2,
    allowZero: true,
    allowNegative: true,
    optionPrompt: "Welche Aussage stimmt?",
    options: [
      { id: "A", label: "Ort 12 cm · Gesamtweg 48 cm", subtitle: "Flächen einmal mit Minus, einmal mit Plus" },
      { id: "B", label: "Ort 12 cm · Gesamtweg 12 cm", subtitle: "Beides gleich" },
      { id: "C", label: "Ort 48 cm · Gesamtweg 48 cm", subtitle: "Alles vorwärts addiert" },
    ],
    correctOptionId: "A",
    hints: {
      tipTitle: "Ort vs. Gesamtweg",
      tipBody:
        "Endposition: Flächen mit Vorzeichen addieren (oben + unten −). Gesamtweg: beide Beträge zusammenzählen.",
      values: [
        { label: "Rechteck (0–6 s)", value: "5 · 6 = +30 cm" },
        { label: "Dreieck (6–10 s)", value: "(−9 · 4) ÷ 2 = −18 cm" },
      ],
    },
    walkthrough: [
      { title: "Fläche vorwärts (0–6 s)", math: "5 cm/s · 6 s = +30 cm" },
      { title: "Fläche rückwärts (6–10 s)", math: "(−9 cm/s · 4 s) ÷ 2 = −18 cm" },
      { title: "Endposition (Ort)", math: "30 cm − 18 cm = 12 cm" },
      { title: "Gesamtweg (Laufstrecke)", math: "30 cm + 18 cm = 48 cm" },
    ],
    takeaway:
      "Das v-t-Diagramm zeigt dir beides sofort: mit Vorzeichen die Endposition, ohne Vorzeichen die gesamte gelaufene Strecke.",
  },
];

function integratePosition(vt: VtSegment[], t: number): number {
  let pos = 0;
  for (const seg of vt) {
    if (t <= seg.tStart) break;
    const clampedEnd = Math.min(t, seg.tEnd);
    const dt = clampedEnd - seg.tStart;
    const ratio = dt / Math.max(0.0001, seg.tEnd - seg.tStart);
    const vAtEnd = seg.vStart + (seg.vEnd - seg.vStart) * ratio;
    pos += ((seg.vStart + vAtEnd) / 2) * dt;
  }
  return pos;
}

export default function KaeferDiagramChallenge() {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = KAEFER_LEVELS[levelIdx];

  const [phase, setPhase] = useState<"briefing" | "running" | "solved">("briefing");
  const [showDetails, setShowDetails] = useState(false);
  const [openHints, setOpenHints] = useState<number[]>([]);
  const [inputVal, setInputVal] = useState("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Synchronized bug playback after solving
  const [playTime, setPlayTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }
    lastFrameRef.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;
      setPlayTime((prev) => {
        const next = prev + dt * 1.6;
        if (next >= level.totalTime) {
          setIsPlaying(false);
          return level.totalTime;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, level.totalTime]);

  const bugPos = useMemo(
    () => integratePosition(level.solutionVt, playTime),
    [level.solutionVt, playTime],
  );

  const selectLevel = (idx: number) => {
    setLevelIdx(idx);
    setPhase("briefing");
    setShowDetails(false);
    setOpenHints([]);
    setInputVal("");
    setSelectedOption(null);
    setFeedback(null);
    setPlayTime(0);
    setIsPlaying(false);
  };

  const toggleHint = (id: number) => {
    setOpenHints((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseGermanNumber(inputVal, {
      allowZero: level.allowZero,
      allowNegative: level.allowNegative,
    });
    if (parsed === null) {
      setFeedback(`Gib zuerst deine Zahl in ${level.inputUnit} ein.`);
      return;
    }
    if (!selectedOption) {
      setFeedback("Wähle noch eine passende Antwortkarte aus.");
      return;
    }

    const numOk = Math.abs(parsed - level.expectedValue) <= level.tolerance;
    const optOk = selectedOption === level.correctOptionId;

    if (numOk && optOk) {
      setFeedback(null);
      setPhase("solved");
      setPlayTime(0);
      setIsPlaying(true);
      return;
    }

    if (numOk && !optOk) {
      setFeedback(
        `Dein Zahlenwert (${formatDe(parsed)} ${level.inputUnit}) stimmt! Prüfe noch die Diagramm-/Antwort-Auswahl.`,
      );
      return;
    }

    if (level.id === "kaefer-2-steigung" && Math.abs(parsed - 5) <= 0.2) {
      setFeedback(
        "Fast! 5 cm/s ist das Tempo – aber der Käfer geht zurück: vergiss das Minuszeichen (−5 cm/s) nicht!",
      );
      return;
    }

    if (level.id === "kaefer-1-zurueck" && Math.abs(parsed - 80) <= 1) {
      setFeedback(
        "80 cm ist der Gesamtweg! Gesucht ist die Endposition (Fläche oben minus Fläche unten).",
      );
      return;
    }

    if (level.id === "kaefer-3-unterschied" && Math.abs(parsed - 48) <= 1) {
      setFeedback(
        "48 cm ist der Gesamtweg! Für die Endposition musst du die Fläche unter der Achse abziehen.",
      );
      return;
    }

    setFeedback("Noch nicht ganz – öffne bei Bedarf einen Hinweis rechts.");
  };

  const nextIdx = (levelIdx + 1) % KAEFER_LEVELS.length;

  return (
    <div className="kaefer-wrap">
      <div className="scenario-tabs" role="tablist" aria-label="Stufe wählen">
        {KAEFER_LEVELS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={idx === levelIdx}
            className={idx === levelIdx ? "is-active" : ""}
            onClick={() => selectLevel(idx)}
          >
            {item.tabLabel}
          </button>
        ))}
      </div>

      {/* PHASE 1: Scroll-Story Briefing */}
      {phase === "briefing" && (
        <section className="action-panel kaefer-briefing">
          <span className="kaefer-kicker">
            <Bug size={14} /> {level.code} · {level.title}
          </span>

          <div className="story-beats">
            <article className="story-beat">
              <span className="story-beat-num">01</span>
              <div className="story-beat-body">
                <span className="story-beat-label">Die Lage</span>
                <p>{level.storyBeats.situation}</p>
              </div>
            </article>
            <article className="story-beat">
              <span className="story-beat-num">02</span>
              <div className="story-beat-body">
                <span className="story-beat-label">Das Problem</span>
                <p>{level.storyBeats.problem}</p>
              </div>
            </article>
            <article className="story-beat is-question">
              <span className="story-beat-num">03</span>
              <div className="story-beat-body">
                <span className="story-beat-label">Deine Frage</span>
                <p>{level.storyBeats.question}</p>
              </div>
            </article>
          </div>

          <div className="briefing-actions">
            <button
              type="button"
              className="btn-mission-start"
              onClick={() => setPhase("running")}
            >
              <Play size={18} /> Aufgabe starten
            </button>
          </div>
        </section>
      )}

      {/* PHASE 2: ACTIVE PUZZLE */}
      {phase === "running" && (
        <div className="mission-live-grid">
          <section className="action-panel mission-console">
            <div className={`mission-question-box ${showDetails ? "is-open" : ""}`}>
              <div className="mq-row">
                <div className="mq-text">
                  <span className="mq-tag">FRAGE</span>
                  <p>{level.activeQuestion}</p>
                </div>
                <button
                  type="button"
                  className="mq-toggle-btn"
                  aria-expanded={showDetails}
                  onClick={() => setShowDetails((o) => !o)}
                >
                  <HelpCircle size={15} />
                  <span>Aufgabe</span>
                  {showDetails ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
              </div>
              {showDetails && (
                <div className="mission-details-drawer">
                  <div><strong>01 Lage:</strong> {level.storyBeats.situation}</div>
                  <div><strong>02 Problem:</strong> {level.storyBeats.problem}</div>
                  <div><strong>03 Frage:</strong> {level.storyBeats.question}</div>
                </div>
              )}
            </div>

            {/* Given diagram */}
            <div className="vt-diagram-card">
              {level.givenVt && (
                <VtDiagramSvg
                  segments={level.givenVt}
                  vUnit="cm/s"
                  title="Gegeben: v-t-Diagramm des Käfers"
                />
              )}
              {level.givenSt && (
                <StDiagramSvg
                  segments={level.givenSt}
                  sUnit="cm"
                  showSlopeHint
                  title="Gegeben: s-t-Diagramm des Käfers"
                />
              )}
            </div>

            <form className="answer-deck" onSubmit={handleCheck}>
              <div className="answer-field">
                <label htmlFor="kaefer-input">{level.inputLabel}</label>
                <div className="input-with-unit">
                  <input
                    id="kaefer-input"
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    placeholder={level.inputPlaceholder}
                    value={inputVal}
                    onChange={(e) => {
                      setInputVal(e.target.value);
                      if (feedback) setFeedback(null);
                    }}
                  />
                  <span>{level.inputUnit}</span>
                </div>
              </div>

              <div className="decision-group">
                <span className="decision-label">{level.optionPrompt}</span>
                <div
                  className={`kaefer-options ${level.direction === "vt-distance" ? "is-text" : ""}`}
                  role="radiogroup"
                >
                  {level.options.map((opt) => {
                    const active = selectedOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`kaefer-opt-card ${active ? "is-selected" : ""}`}
                        onClick={() => {
                          setSelectedOption(opt.id);
                          if (feedback) setFeedback(null);
                        }}
                      >
                        <div className="kaefer-opt-head">
                          <span className="kaefer-opt-badge">{opt.id}</span>
                          <strong>{opt.label}</strong>
                        </div>
                        {opt.subtitle && <small>{opt.subtitle}</small>}
                        {opt.st && (
                          <StDiagramSvg segments={opt.st} sUnit="cm" compact />
                        )}
                        {opt.vt && (
                          <VtDiagramSvg segments={opt.vt} vUnit="cm/s" compact />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {feedback && (
                <div className="mission-feedback is-error" role="alert">
                  <XCircle size={17} />
                  <span>{feedback}</span>
                </div>
              )}

              <button type="submit" className="btn-lock-answer">
                Antwort prüfen <ArrowRight size={18} />
              </button>
            </form>
          </section>

          <aside className="action-panel hint-calendar" aria-label="Hinweise">
            <div className="calendar-head">
              <h3>
                <Gift size={16} /> Hinweise
              </h3>
              <span className="calendar-badge">{openHints.length} / 3</span>
            </div>

            <div className="door-list">
              {[
                { id: 1, title: "v-t & s-t Diagramme" },
                { id: 2, title: level.hints.tipTitle },
                { id: 3, title: "Zwischenwerte" },
              ].map((h) => {
                const isOpen = openHints.includes(h.id);
                return (
                  <div key={h.id} className={`hint-door ${isOpen ? "is-open" : "is-unlocked"}`}>
                    {!isOpen ? (
                      <button
                        type="button"
                        className="door-cover"
                        onClick={() => toggleHint(h.id)}
                      >
                        <span className="door-number">0{h.id}</span>
                        <div className="door-cover-text">
                          <strong>{h.title}</strong>
                          <span>Öffnen</span>
                        </div>
                      </button>
                    ) : (
                      <div className="door-inside">
                        <button
                          type="button"
                          className="door-inside-head"
                          onClick={() => toggleHint(h.id)}
                          aria-expanded="true"
                        >
                          <span className="door-number is-open">0{h.id}</span>
                          <strong>{h.title}</strong>
                          <ChevronUp size={16} className="door-collapse-icon" />
                        </button>
                        <div className="door-body">
                          {h.id === 1 && <DiagramCheatSheet variant="bug" />}
                          {h.id === 2 && (
                            <p className="door-tip-line">{level.hints.tipBody}</p>
                          )}
                          {h.id === 3 && (
                            <div className="conversion-box is-values">
                              {level.hints.values.map((v) => (
                                <div key={v.label}>
                                  <span>{v.label}</span>
                                  <strong>{v.value}</strong>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {/* PHASE 3: SOLVED + SYNCHRONIZED BUG PLAYBACK */}
      {phase === "solved" && (
        <div className="post-mission-wrap">
          <section className="action-panel result-banner is-win">
            <div className="result-top">
              <div className="result-title-group">
                <CheckCircle2 size={28} className="result-icon is-win" />
                <div>
                  <h2>Perfekt überführt!</h2>
                  <p style={{ margin: 0, fontSize: "14px", color: "#065f46" }}>
                    {level.takeaway}
                  </p>
                </div>
              </div>
            </div>
            <div className="result-actions">
              <button
                type="button"
                className="btn-mission-start"
                onClick={() => selectLevel(nextIdx)}
              >
                {KAEFER_LEVELS[nextIdx].tabLabel} <ArrowRight size={17} />
              </button>
              <button
                type="button"
                className="btn-mission-practice"
                onClick={() => selectLevel(levelIdx)}
              >
                <RotateCcw size={16} /> Nochmal
              </button>
            </div>
          </section>

          {/* Synchronized Bug Playback across BOTH diagrams */}
          <section className="action-panel kaefer-playback-panel">
            <div className="section-mini-head">
              <Sparkles size={17} />
              <h3>Live-Simulation: Beide Diagramme synchron</h3>
            </div>

            <div className="bug-rail">
              <div className="bug-rail-marks">
                <span>0 cm (Start)</span>
                <span>{Math.round(level.maxPos / 2)} cm</span>
                <span>{level.maxPos} cm</span>
              </div>
              <div className="bug-rail-track">
                <span
                  className="bug-marker"
                  style={{
                    left: `${Math.max(0, Math.min(100, (bugPos / level.maxPos) * 100))}%`,
                  }}
                >
                  <Bug size={18} />
                </span>
              </div>
              <div className="bug-controls">
                <button
                  type="button"
                  className="bug-play-btn"
                  onClick={() => {
                    if (playTime >= level.totalTime) setPlayTime(0);
                    setIsPlaying((p) => !p);
                  }}
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  {isPlaying ? "Pause" : "Abspielen"}
                </button>
                <input
                  type="range"
                  min={0}
                  max={level.totalTime}
                  step={0.1}
                  value={playTime}
                  aria-label="Zeitpunkt der Simulation"
                  onChange={(e) => {
                    setIsPlaying(false);
                    setPlayTime(Number(e.target.value));
                  }}
                />
                <strong className="bug-readout">
                  t = {formatDe(playTime, 1)} s · s = {formatDe(bugPos, 1)} cm
                </strong>
              </div>
            </div>

            <div className="kaefer-dual-diagrams">
              <div className="vt-diagram-card">
                <VtDiagramSvg
                  segments={level.solutionVt}
                  vUnit="cm/s"
                  showAreaLabels
                  cursorTime={playTime}
                  compact
                  title="v-t-Diagramm (Fläche = Weg mit + / −)"
                />
              </div>
              <div className="vt-diagram-card">
                <StDiagramSvg
                  segments={level.solutionSt}
                  sUnit="cm"
                  cursorTime={playTime}
                  compact
                  title="s-t-Diagramm (Position direkt ablesen)"
                />
              </div>
            </div>
          </section>

          <section className="action-panel solution-walkthrough">
            <div className="section-mini-head">
              <Calculator size={17} />
              <h3>Rechenweg ({level.code})</h3>
            </div>
            <div className="solution-steps">
              {level.walkthrough.map((step, i) => (
                <article key={step.title}>
                  <span className="sol-num">{i + 1}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <code>{step.math}</code>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <div className="action-panel kaefer-summary-box">
            <DiagramCheatSheet variant="bug" />
          </div>

          <Link href="/action-beispiele/bahnuebergang" className="episode-crosslink">
            <span className="ec-icon">
              <ArrowLeft size={20} />
            </span>
            <div>
              <strong>Zurück zu Episode 01: Alarm am Bahnübergang</strong>
              <span>Alle 6 Stufen inkl. Durchschnittsgeschwindigkeit &amp; Trapez-Fläche</span>
            </div>
            <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </div>
  );
}
