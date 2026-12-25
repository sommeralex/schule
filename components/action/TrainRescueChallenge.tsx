"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  Gift,
  HelpCircle,
  LineChart,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Unlock,
  XCircle,
} from "lucide-react";
import CrossingScene from "./CrossingScene";
import FormulaTriangle, { type FormulaTarget } from "./FormulaTriangle";
import { DiagramCheatSheet, VtDiagramSvg } from "./MotionDiagramHint";
import {
  CAR_ROLL_SECONDS,
  TRAIN_SCENARIOS,
  computeAcceleratedTrainPhysics,
  computeBrakingPhysics,
  computeMultiSegmentPhysics,
  computeTrainPhysics,
  formatDe,
  parseGermanNumber,
  type HintDoorId,
  type MissionPhase,
  type OptionKey,
} from "./scenarios";
import { TrainAudioEngine } from "./trainAudioEngine";
import "./train-rescue.css";

interface FeedbackState {
  tone: "error" | "hint";
  message: string;
}

export default function TrainRescueChallenge() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = TRAIN_SCENARIOS[scenarioIdx];

  const [phase, setPhase] = useState<MissionPhase>("briefing");
  const [noTimerMode, setNoTimerMode] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(
    TRAIN_SCENARIOS[0].countdownSeconds,
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [showScene, setShowScene] = useState(false);
  const [showTaskDetails, setShowTaskDetails] = useState(false);

  // Advent calendar doors
  const [unlockedDoors, setUnlockedDoors] = useState<HintDoorId[]>([]);
  const [usedDoors, setUsedDoors] = useState<HintDoorId[]>([]);
  const [openDoors, setOpenDoors] = useState<HintDoorId[]>([]);

  // Answer state
  const [timeInput, setTimeInput] = useState("");
  const [selectedOption, setSelectedOption] = useState<OptionKey | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [feedbackShake, setFeedbackShake] = useState(false);
  const [solveTimeSec, setSolveTimeSec] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);

  // Post-mission "What if?" physics lab
  const [labSpeedKmh, setLabSpeedKmh] = useState(scenario.speedKmh ?? 108);
  const [labAccelMs2, setLabAccelMs2] = useState(scenario.accelerationMs2 ?? 0.5);
  const [labBrakingDecel, setLabBrakingDecel] = useState(scenario.brakingDecelMs2 ?? 1);
  const [labDistanceKm, setLabDistanceKm] = useState(scenario.distanceKm);
  const [labThresholdSec, setLabThresholdSec] = useState(scenario.decisionThresholdSec);
  const [labFormulaTarget, setLabFormulaTarget] = useState<FormulaTarget>("t");
  // Multi-segment lab (Stages 5 & 6)
  const [labVMax, setLabVMax] = useState(30);
  const [labVEnd, setLabVEnd] = useState(scenario.motionType === "avg_trapezoid" ? 10 : 0);
  const [labT1, setLabT1] = useState(20);
  const [labT2, setLabT2] = useState(scenario.motionType === "avg_trapezoid" ? 40 : 60);
  const [labT3, setLabT3] = useState(scenario.motionType === "avg_trapezoid" ? 40 : 20);

  const audioRef = useRef<TrainAudioEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const unlockedRef = useRef<Set<HintDoorId>>(new Set());
  const phaseRef = useRef<MissionPhase>("briefing");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new TrainAudioEngine();
    }
    return audioRef.current;
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const resetForScenario = useCallback(
    (nextIndex: number) => {
      stopLoop();
      audioRef.current?.stop();
      const target = TRAIN_SCENARIOS[nextIndex];
      setScenarioIdx(nextIndex);
      setPhase("briefing");
      setNoTimerMode(false);
      setShowScene(false);
      setShowTaskDetails(false);
      setRemainingSeconds(target.countdownSeconds);
      setElapsedSeconds(0);
      setUnlockedDoors([]);
      setUsedDoors([]);
      setOpenDoors([]);
      unlockedRef.current = new Set();
      setTimeInput("");
      setSelectedOption(null);
      setFeedback(null);
      setFeedbackShake(false);
      setSolveTimeSec(null);
      setAttempts(0);
      setLabSpeedKmh(target.speedKmh ?? 108);
      setLabAccelMs2(target.accelerationMs2 ?? 0.5);
      setLabBrakingDecel(target.brakingDecelMs2 ?? 1);
      setLabDistanceKm(target.distanceKm);
      setLabThresholdSec(target.decisionThresholdSec);
      setLabVMax(30);
      setLabVEnd(target.motionType === "avg_trapezoid" ? 10 : 0);
      setLabT1(20);
      setLabT2(target.motionType === "avg_trapezoid" ? 40 : 60);
      setLabT3(target.motionType === "avg_trapezoid" ? 40 : 20);
    },
    [stopLoop],
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      ensureAudio().setMuted(next);
      return next;
    });
  }, [ensureAudio]);

  const startMission = useCallback(
    (practiceMode: boolean) => {
      stopLoop();
      setNoTimerMode(practiceMode);
      setShowScene(false);
      setShowTaskDetails(false);
      setPhase("running");
      setRemainingSeconds(scenario.countdownSeconds);
      setElapsedSeconds(0);
      setUnlockedDoors(practiceMode ? [1, 2, 3, 4] : []);
      setUsedDoors([]);
      setOpenDoors([]);
      unlockedRef.current = new Set(practiceMode ? [1, 2, 3, 4] : []);
      setTimeInput("");
      setSelectedOption(null);
      setFeedback(null);
      setSolveTimeSec(null);
      setAttempts(0);
      setLabSpeedKmh(scenario.speedKmh ?? 108);
      setLabAccelMs2(scenario.accelerationMs2 ?? 0.5);
      setLabBrakingDecel(scenario.brakingDecelMs2 ?? 1);
      setLabDistanceKm(scenario.distanceKm);
      setLabThresholdSec(scenario.decisionThresholdSec);
      setLabVMax(30);
      setLabVEnd(scenario.motionType === "avg_trapezoid" ? 10 : 0);
      setLabT1(20);
      setLabT2(scenario.motionType === "avg_trapezoid" ? 40 : 60);
      setLabT3(scenario.motionType === "avg_trapezoid" ? 40 : 20);

      const audio = ensureAudio();
      audio.setMuted(muted);
      if (!practiceMode) {
        audio.start().catch(() => {});
      }

      startTimeRef.current = performance.now();

      if (!practiceMode) {
        const tick = (now: number) => {
          if (phaseRef.current !== "running") return;
          const elapsed = (now - startTimeRef.current) / 1000;
          const remaining = Math.max(0, scenario.countdownSeconds - elapsed);
          const progress = Math.min(1, elapsed / scenario.countdownSeconds);

          setElapsedSeconds(elapsed);
          setRemainingSeconds(remaining);
          audio.updateProgress(progress);

          scenario.hintUnlockSeconds.forEach((sec, idx) => {
            const doorId = (idx + 1) as HintDoorId;
            if (elapsed >= sec && !unlockedRef.current.has(doorId)) {
              unlockedRef.current.add(doorId);
              setUnlockedDoors((prev) =>
                prev.includes(doorId) ? prev : [...prev, doorId],
              );
              audio.playDoorUnlock();
            }
          });

          if (remaining <= 0) {
            setPhase("timeout");
            setShowScene(true);
            audio.playCrash();
            return;
          }

          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      }

      window.requestAnimationFrame(() => {
        containerRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
        inputRef.current?.focus({ preventScroll: true });
      });
    },
    [
      ensureAudio,
      muted,
      scenario.accelerationMs2,
      scenario.brakingDecelMs2,
      scenario.countdownSeconds,
      scenario.decisionThresholdSec,
      scenario.distanceKm,
      scenario.hintUnlockSeconds,
      scenario.speedKmh,
      stopLoop,
    ],
  );

  const toggleDoor = (doorId: HintDoorId) => {
    const isUnlocked = noTimerMode || unlockedDoors.includes(doorId);
    if (!isUnlocked) return;
    if (openDoors.includes(doorId)) {
      setOpenDoors((prev) => prev.filter((id) => id !== doorId));
    } else {
      ensureAudio().playDoorOpen();
      setOpenDoors((prev) => [...prev, doorId]);
      setUsedDoors((prev) => (prev.includes(doorId) ? prev : [...prev, doorId]));
    }
  };

  const triggerShake = () => {
    setFeedbackShake(false);
    window.requestAnimationFrame(() => {
      setFeedbackShake(true);
      window.setTimeout(() => setFeedbackShake(false), 450);
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (phase !== "running") return;

    const isMultiSeg =
      scenario.motionType === "avg_stop" || scenario.motionType === "avg_trapezoid";
    const parsed = parseGermanNumber(timeInput);
    if (parsed === null) {
      setFeedback({
        tone: "hint",
        message: isMultiSeg
          ? "Gib zuerst die Durchschnittsgeschwindigkeit in m/s ein."
          : scenario.motionType === "braking"
            ? "Gib zuerst den berechneten Bremsweg in Metern ein."
            : "Gib zuerst die berechnete Zugzeit in Sekunden ein.",
      });
      triggerShake();
      ensureAudio().playWrong();
      return;
    }

    if (selectedOption === null) {
      setFeedback({
        tone: "hint",
        message: `Wähle noch deine Entscheidung: ${scenario.optionA.label} oder ${scenario.optionB.label}.`,
      });
      triggerShake();
      ensureAudio().playWrong();
      return;
    }

    setAttempts((a) => a + 1);

    const valueCorrect =
      Math.abs(parsed - scenario.targetMetric.value) <= scenario.targetMetric.tolerance;
    const optionCorrect = selectedOption === scenario.correctOption;

    if (valueCorrect && optionCorrect) {
      stopLoop();
      const used = noTimerMode
        ? Math.max(0, (performance.now() - startTimeRef.current) / 1000)
        : Math.min(scenario.countdownSeconds, elapsedSeconds);
      setSolveTimeSec(used);
      setPhase("solved");
      setShowScene(true);
      setFeedback(null);
      ensureAudio().playSuccess();
      return;
    }

    const audio = ensureAudio();
    audio.playWrong();
    triggerShake();

    if (valueCorrect && !optionCorrect) {
      if (isMultiSeg) {
        const goal = scenario.avgTargetSpeedMs ?? 20;
        setFeedback({
          tone: "error",
          message: `Dein Durchschnitt (${formatDe(parsed)} m/s) stimmt! Vergleiche mit dem Ziel (${goal} m/s): ${formatDe(scenario.targetMetric.value)} ${scenario.targetMetric.value >= goal ? "≥" : "<"} ${goal} m/s!`,
        });
      } else if (scenario.motionType === "braking") {
        setFeedback({
          tone: "error",
          message: `Dein Bremsweg (${formatDe(parsed)} m) stimmt! Vergleiche mit dem Abstand (${scenario.distanceM} m): ${formatDe(scenario.targetMetric.value)} m > ${scenario.distanceM} m!`,
        });
      } else if (scenario.level === 2) {
        setFeedback({
          tone: "error",
          message: `Zugzeit (${formatDe(parsed)} s) stimmt! Denk dran: Beide Erwachsenen retten gleichzeitig je 1 Kind → 10 s + 15 s = 25 s!`,
        });
      } else {
        setFeedback({
          tone: "error",
          message: `Zugzeit (${formatDe(parsed)} s) stimmt! Vergleiche mit den ${CAR_ROLL_SECONDS} s fürs Wegrollen.`,
        });
      }
      return;
    }

    if (isMultiSeg) {
      if (Math.abs(parsed - scenario.distanceM) <= 25) {
        setFeedback({
          tone: "error",
          message: `Das ist der Gesamtweg (${scenario.distanceM} m)! Teile noch durch die Gesamtzeit (100 s): v̄ = s ÷ t.`,
        });
        return;
      }
      if (scenario.motionType === "avg_trapezoid" && Math.abs(parsed - 19) <= 0.6) {
        setFeedback({
          tone: "error",
          message:
            "Fast! Im letzten Abschnitt bremst der Zug nur auf 10 m/s (nicht auf 0) – vergiss das Rechteck unter dem Dreieck nicht (10 · 40 = 400 m)!",
        });
        return;
      }
      if (
        Math.abs(parsed - 15) <= 0.5 ||
        Math.abs(parsed - 20) <= 0.5 ||
        Math.abs(parsed - 10) <= 0.5
      ) {
        setFeedback({
          tone: "error",
          message:
            "Nicht einfach Geschwindigkeiten mitteln! Berechne zuerst die gesamte Fläche (Gesamtweg s) und teile dann durch 100 s.",
        });
        return;
      }
      setFeedback({
        tone: "error",
        message:
          "Berechne jede Teilfläche im v-t-Diagramm (Dreieck = v·t ÷ 2, Rechteck = v·t), addiere sie zum Gesamtweg s und teile durch 100 s.",
      });
      return;
    }

    if (scenario.motionType === "braking") {
      const decel = scenario.brakingDecelMs2 ?? 1;
      const vKmh = scenario.speedKmh ?? 144;
      const vMs = scenario.speedMs ?? 40;
      const forgotConversion = (vKmh * vKmh) / (2 * decel);
      const forgotFactorTwo = (vMs * vMs) / decel;
      const brakingTime = vMs / decel;

      if (Math.abs(parsed - forgotConversion) <= 80) {
        setFeedback({
          tone: "error",
          message: "Fast! Rechne erst 144 km/h in m/s um (÷ 3,6)!",
        });
        return;
      }
      if (Math.abs(parsed - forgotFactorTwo) <= 20) {
        setFeedback({
          tone: "error",
          message: "Fast! Vergiss die 2 im Nenner nicht: s = v² ÷ (2 · a).",
        });
        return;
      }
      if (Math.abs(parsed - brakingTime) <= 1) {
        setFeedback({
          tone: "error",
          message:
            "40 s ist die Bremszeit! Gesucht ist der Bremsweg in Metern: s = v² ÷ (2 · a) (oder ½ · v · t).",
        });
        return;
      }
      setFeedback({
        tone: "error",
        message: "Erst km/h → m/s (÷ 3,6), dann s_Brems = v² ÷ (2 · a) berechnen.",
      });
      return;
    }

    if (scenario.motionType === "accelerated" && scenario.accelerationMs2) {
      const noFactorTwo = Math.sqrt(scenario.distanceM / scenario.accelerationMs2);
      const forgotRoot = (2 * scenario.distanceM) / scenario.accelerationMs2;
      const simpleDiv = scenario.distanceM / scenario.accelerationMs2;

      if (Math.abs(parsed - noFactorTwo) <= 0.8) {
        setFeedback({
          tone: "error",
          message: "Fast! Vergiss die 2 nicht: t = √(2 · s ÷ a).",
        });
        return;
      }
      if (Math.abs(parsed - forgotRoot) <= 5 || Math.abs(parsed - simpleDiv) <= 5) {
        setFeedback({
          tone: "error",
          message: "Du hast t² berechnet – zieh am Ende noch die Quadratwurzel!",
        });
        return;
      }
      setFeedback({
        tone: "error",
        message: "Erst km → m (× 1000), dann t = √(2 · s ÷ a) berechnen.",
      });
      return;
    }

    const speedKmh = scenario.speedKmh ?? 1;
    const speedMs = scenario.speedMs ?? 1;
    const forgotMsConversion = scenario.distanceM / speedKmh;
    const inHours = scenario.distanceKm / speedKmh;
    const flippedFormula = speedMs / scenario.distanceM;
    const forgotKmToM = scenario.distanceKm / speedMs;

    if (Math.abs(parsed - forgotMsConversion) <= 0.5) {
      setFeedback({
        tone: "error",
        message: "Fast! Rechne km/h noch in m/s um (÷ 3,6).",
      });
      return;
    }

    if (parsed < 0.1 || Math.abs(parsed - inHours) <= 0.01) {
      setFeedback({
        tone: "error",
        message: "Das sind Stunden! Erst km → m (× 1000) und km/h → m/s (÷ 3,6).",
      });
      return;
    }

    if (Math.abs(parsed - flippedFormula) <= 0.05 || Math.abs(parsed - forgotKmToM) <= 0.02) {
      setFeedback({
        tone: "error",
        message: "Formel verdreht: Zeit = Weg ÷ Geschwindigkeit (t = s ÷ v).",
      });
      return;
    }

    setFeedback({
      tone: "error",
      message: "Noch nicht ganz – prüfe Einheiten (m, m/s) und rechne s ÷ v.",
    });
  };

  const progress =
    phase === "briefing"
      ? 0
      : phase === "timeout"
        ? 1
        : phase === "solved"
          ? Math.min(1, (solveTimeSec ?? elapsedSeconds) / scenario.countdownSeconds)
          : noTimerMode
            ? 0.25
            : Math.min(1, elapsedSeconds / scenario.countdownSeconds);

  const labConstantPhysics = useMemo(
    () => computeTrainPhysics(labSpeedKmh, labDistanceKm, labThresholdSec),
    [labDistanceKm, labSpeedKmh, labThresholdSec],
  );

  const labAccelPhysics = useMemo(
    () => computeAcceleratedTrainPhysics(labAccelMs2, labDistanceKm, labThresholdSec),
    [labAccelMs2, labDistanceKm, labThresholdSec],
  );

  const labBrakingPhysics = useMemo(
    () => computeBrakingPhysics(labSpeedKmh, labBrakingDecel, labDistanceKm),
    [labBrakingDecel, labDistanceKm, labSpeedKmh],
  );

  const labMultiSegPhysics = useMemo(
    () =>
      computeMultiSegmentPhysics(
        labVMax,
        labVEnd,
        labT1,
        labT2,
        labT3,
        scenario.avgTargetSpeedMs ?? 20,
      ),
    [labT1, labT2, labT3, labVEnd, labVMax, scenario.avgTargetSpeedMs],
  );

  const labMultiSegSegments = useMemo(
    () => [
      { tStart: 0, tEnd: labT1, vStart: 0, vEnd: labVMax },
      { tStart: labT1, tEnd: labT1 + labT2, vStart: labVMax, vEnd: labVMax },
      {
        tStart: labT1 + labT2,
        tEnd: labT1 + labT2 + labT3,
        vStart: labVMax,
        vEnd: Math.min(labVMax, labVEnd),
      },
    ],
    [labT1, labT2, labT3, labVEnd, labVMax],
  );

  const isMultiSegScenario =
    scenario.motionType === "avg_stop" || scenario.motionType === "avg_trapezoid";

  const nextScenarioIdx = (scenarioIdx + 1) % TRAIN_SCENARIOS.length;
  const nextScenario = TRAIN_SCENARIOS[nextScenarioIdx];
  const correctMeta =
    scenario.correctOption === "optionA" ? scenario.optionA : scenario.optionB;

  const doorTitles: Record<HintDoorId, string> =
    scenario.motionType === "avg_trapezoid"
      ? {
          1: "Formel-Dreieck",
          2: "v-t & s-t Diagramme",
          3: "Trapez-Tipp",
          4: "Teilflächen",
        }
      : scenario.motionType === "avg_stop"
        ? {
            1: "Formel-Dreieck",
            2: "v-t & s-t Diagramme",
            3: "Flächen-Tipp",
            4: "Teilflächen",
          }
        : scenario.motionType === "braking"
          ? {
              1: "Bremsweg-Formel",
              2: "v-t & s-t Diagramme",
              3: "Umrechnung",
              4: "Zwischenwerte",
            }
          : scenario.motionType === "accelerated"
            ? {
                1: "Beschleunigungs-Formel",
                2: "v-t & s-t Diagramme",
                3: "Rechen-Tipp",
                4: "Zwischenwerte",
              }
            : scenario.level === 2
              ? {
                  1: "Formel-Dreieck",
                  2: "v-t & s-t Diagramme",
                  3: "Parallel-Tipp & Umrechnung",
                  4: "Zwischenwerte",
                }
              : {
                  1: "Formel-Dreieck",
                  2: "v-t & s-t Diagramme",
                  3: "Umrechnung",
                  4: "Zwischenwerte",
                };

  return (
    <div className="train-challenge" ref={containerRef}>
      {/* Compact 1-row level selector */}
      {(phase === "briefing" || phase === "solved" || phase === "timeout") && (
        <div className="scenario-tabs" role="tablist" aria-label="Schwierigkeitsstufe wählen">
          {TRAIN_SCENARIOS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === scenarioIdx}
              className={idx === scenarioIdx ? "is-active" : ""}
              onClick={() => resetForScenario(idx)}
            >
              {item.tabLabel}
            </button>
          ))}
        </div>
      )}

      {/* Scene: visual strip above solid briefing card; slim crash bar while running */}
      <CrossingScene
        scenario={scenario}
        phase={phase}
        remainingSeconds={remainingSeconds}
        progress={progress}
        noTimerMode={noTimerMode}
        muted={muted}
        onToggleMute={handleToggleMute}
        feedbackShake={feedbackShake}
        showScene={showScene}
        onToggleScene={() => setShowScene((s) => !s)}
        briefingOverlay={
          phase === "briefing" ? (
            <div className="briefing-hero-inner">
              {/* 3-Beat Scroll-Story: Lage → Problem → Frage */}
              <div className="story-beats" aria-label="Aufgabe in 3 Schritten">
                <article className="story-beat">
                  <span className="story-beat-num">01</span>
                  <div className="story-beat-body">
                    <span className="story-beat-label">Die Lage</span>
                    <p>{scenario.storyBeats.situation}</p>
                  </div>
                </article>
                <article className="story-beat">
                  <span className="story-beat-num">02</span>
                  <div className="story-beat-body">
                    <span className="story-beat-label">Das Problem</span>
                    <p>{scenario.storyBeats.problem}</p>
                  </div>
                </article>
                <article className="story-beat is-question">
                  <span className="story-beat-num">03</span>
                  <div className="story-beat-body">
                    <span className="story-beat-label">Deine Frage</span>
                    <p>{scenario.storyBeats.question}</p>
                  </div>
                </article>
              </div>

              {isMultiSegScenario && scenario.vtSegments && (
                <div className="vt-diagram-card is-briefing">
                  <VtDiagramSvg
                    segments={scenario.vtSegments}
                    compact
                    title="v-t-Diagramm der 100-Sekunden-Etappe"
                  />
                </div>
              )}

              <div className="fact-pills" aria-label="Gegebene Werte">
                {scenario.factChips.map((chip) => (
                  <span
                    key={chip.label}
                    className={chip.accent ? "is-accent" : ""}
                  >
                    {chip.label} <strong>{chip.value}</strong>
                  </span>
                ))}
              </div>

              <div className="time-window-pill">
                <Clock3 size={15} aria-hidden="true" />
                <span>{scenario.timeWindowReason}</span>
              </div>

              <div className="briefing-actions">
                <button
                  type="button"
                  className="btn-mission-start"
                  onClick={() => startMission(false)}
                >
                  <Play size={18} />
                  Start ({scenario.countdownLabel} + Sound)
                </button>
                <button
                  type="button"
                  className="btn-mission-practice"
                  onClick={() => startMission(true)}
                >
                  Ohne Zeitdruck
                </button>
              </div>
              <p className="briefing-note">
                {isMultiSegScenario
                  ? `Durchschnittsgeschwindigkeit v̄ (in m/s) berechnen · alle ${scenario.hintIntervalLabel} ein Hinweis-Türchen.`
                  : scenario.motionType === "braking"
                    ? `Bremsweg (in m) berechnen und entscheiden · alle ${scenario.hintIntervalLabel} ein Hinweis-Türchen.`
                    : `Zugzeit t (in s) berechnen und entscheiden · alle ${scenario.hintIntervalLabel} ein Hinweis-Türchen.`}
              </p>
            </div>
          ) : undefined
        }
      />

      {/* PHASE 2: ACTIVE FOCUS MISSION */}
      {phase === "running" && (
        <div className="mission-live-grid">
          <section className="action-panel mission-console" aria-label="Eingabe">
            {/* Permanent 1-line Question + Collapsible Full Task Drawer */}
            <div className={`mission-question-box ${showTaskDetails ? "is-open" : ""}`}>
              <div className="mq-row">
                <div className="mq-text">
                  <span className="mq-tag">FRAGE</span>
                  <p>{scenario.activeQuestion}</p>
                </div>
                <button
                  type="button"
                  className="mq-toggle-btn"
                  aria-expanded={showTaskDetails}
                  onClick={() => setShowTaskDetails((open) => !open)}
                >
                  <HelpCircle size={15} aria-hidden="true" />
                  <span>Aufgabe</span>
                  {showTaskDetails ? (
                    <ChevronUp size={15} aria-hidden="true" />
                  ) : (
                    <ChevronDown size={15} aria-hidden="true" />
                  )}
                </button>
              </div>

              {showTaskDetails && (
                <div className="mission-details-drawer">
                  <div>
                    <strong>01 Lage:</strong> {scenario.storyBeats.situation}
                  </div>
                  <div>
                    <strong>02 Problem:</strong> {scenario.storyBeats.problem}
                  </div>
                  <div>
                    <strong>03 Frage:</strong> {scenario.storyBeats.question}
                  </div>
                </div>
              )}
            </div>

            <div className="given-strip">
              {isMultiSegScenario ? (
                <>
                  <div>
                    <span>Gesamtzeit</span>
                    <strong>{scenario.arrivalSeconds} s</strong>
                  </div>
                  <div>
                    <span>Abschnitt 3 Ende</span>
                    <strong>
                      {scenario.motionType === "avg_trapezoid" ? "10 m/s" : "0 m/s"}
                    </strong>
                  </div>
                  <div className="is-rescue">
                    <span>Ziel v̄</span>
                    <strong>≥ {scenario.avgTargetSpeedMs} m/s</strong>
                  </div>
                </>
              ) : scenario.motionType === "accelerated" ? (
                <>
                  <div>
                    <span>a (v₀ = 0)</span>
                    <strong>{formatDe(scenario.accelerationMs2 ?? 0.5, 1)} m/s²</strong>
                  </div>
                  <div>
                    <span>s (Abstand)</span>
                    <strong>{formatDe(scenario.distanceKm, 3)} km</strong>
                  </div>
                  <div className="is-rescue">
                    <span>Zeiten</span>
                    <strong>15 s / 40 s</strong>
                  </div>
                </>
              ) : scenario.motionType === "braking" ? (
                <>
                  <div>
                    <span>v (Tempo)</span>
                    <strong>{scenario.speedKmh} km/h</strong>
                  </div>
                  <div>
                    <span>a (Bremsung)</span>
                    <strong>{formatDe(scenario.brakingDecelMs2 ?? 1, 1)} m/s²</strong>
                  </div>
                  <div className="is-rescue">
                    <span>Abstand</span>
                    <strong>{formatDe(scenario.distanceKm, 2)} km</strong>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <span>v (Tempo)</span>
                    <strong>{scenario.speedKmh} km/h</strong>
                  </div>
                  <div>
                    <span>s (Abstand)</span>
                    <strong>{formatDe(scenario.distanceKm, 3)} km</strong>
                  </div>
                  <div className="is-rescue">
                    <span>{scenario.level === 2 ? "2 Erw. · 2 K." : "Zeiten"}</span>
                    <strong>{scenario.level === 2 ? "10 s + 15 s" : "15 s / 40 s"}</strong>
                  </div>
                </>
              )}
            </div>

            {isMultiSegScenario && scenario.vtSegments && (
              <div className="vt-diagram-card">
                <VtDiagramSvg
                  segments={scenario.vtSegments}
                  compact
                  title="Fläche unter der Kurve = Gesamtweg s"
                />
              </div>
            )}

            <form className="answer-deck" onSubmit={handleSubmit}>
              <div className="answer-field">
                <label htmlFor="arrival-time-input">
                  {scenario.targetMetric.inputLabel}
                </label>
                <div className="input-with-unit">
                  <input
                    ref={inputRef}
                    id="arrival-time-input"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder={scenario.targetMetric.placeholder}
                    value={timeInput}
                    onChange={(e) => {
                      setTimeInput(e.target.value);
                      if (feedback) setFeedback(null);
                    }}
                  />
                  <span>{scenario.targetMetric.unit}</span>
                </div>
              </div>

              <div className="decision-group">
                <span className="decision-label">Deine Entscheidung</span>
                <div className="decision-buttons" role="group" aria-label="Entscheidung wählen">
                  <button
                    type="button"
                    className={`decision-btn is-yes ${selectedOption === "optionA" ? "is-selected" : ""}`}
                    aria-pressed={selectedOption === "optionA"}
                    onClick={() => {
                      setSelectedOption("optionA");
                      if (feedback) setFeedback(null);
                    }}
                  >
                    <ShieldCheck size={17} />
                    <span>
                      <strong>{scenario.optionA.label}</strong>
                      <small>{scenario.optionA.shortCond}</small>
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`decision-btn is-no ${selectedOption === "optionB" ? "is-selected" : ""}`}
                    aria-pressed={selectedOption === "optionB"}
                    onClick={() => {
                      setSelectedOption("optionB");
                      if (feedback) setFeedback(null);
                    }}
                  >
                    <ShieldAlert size={17} />
                    <span>
                      <strong>{scenario.optionB.label}</strong>
                      <small>{scenario.optionB.shortCond}</small>
                    </span>
                  </button>
                </div>
              </div>

              {feedback && (
                <div className={`mission-feedback is-${feedback.tone}`} role="alert">
                  <XCircle size={17} />
                  <span>{feedback.message}</span>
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
              <span className="calendar-badge">{usedDoors.length} / 4</span>
            </div>

            <div className="door-list">
              {([1, 2, 3, 4] as HintDoorId[]).map((doorId) => {
                const unlockAt = scenario.hintUnlockSeconds[doorId - 1];
                const isUnlocked = noTimerMode || unlockedDoors.includes(doorId);
                const isOpen = openDoors.includes(doorId);
                const secondsLeft = Math.max(0, Math.ceil(unlockAt - elapsedSeconds));
                const title = doorTitles[doorId];

                return (
                  <div
                    key={doorId}
                    className={[
                      "hint-door",
                      isOpen ? "is-open" : isUnlocked ? "is-unlocked" : "is-locked",
                    ].join(" ")}
                  >
                    {!isOpen ? (
                      <button
                        type="button"
                        className="door-cover"
                        disabled={!isUnlocked}
                        onClick={() => toggleDoor(doorId)}
                      >
                        <span className="door-number">0{doorId}</span>
                        <div className="door-cover-text">
                          <strong>{title}</strong>
                          <span>
                            {isUnlocked ? "Öffnen" : `in ${secondsLeft} s`}
                          </span>
                        </div>
                        <span className="door-icon">
                          {isUnlocked ? <Unlock size={17} /> : <Lock size={17} />}
                        </span>
                      </button>
                    ) : (
                      <div className="door-inside">
                        <button
                          type="button"
                          className="door-inside-head"
                          onClick={() => toggleDoor(doorId)}
                          aria-expanded="true"
                        >
                          <span className="door-number is-open">0{doorId}</span>
                          <strong>{title}</strong>
                          <ChevronUp size={16} className="door-collapse-icon" />
                        </button>

                        {doorId === 1 && (
                          <div className="door-body">
                            {scenario.motionType === "braking" ? (
                              <div className="accel-formula-card">
                                <span>Bremsweg-Formel</span>
                                <strong>s_Brems = v² ÷ (2 · a)</strong>
                                <small>oder: t = v ÷ a, dann s = ½ · v · t</small>
                              </div>
                            ) : scenario.motionType === "accelerated" ? (
                              <div className="accel-formula-card">
                                <span>Aus dem Stand (v₀ = 0)</span>
                                <strong>s = ½ · a · t²  ⇒  t = √(2 · s ÷ a)</strong>
                              </div>
                            ) : (
                              <FormulaTriangle compact />
                            )}
                          </div>
                        )}

                        {doorId === 2 && (
                          <div className="door-body">
                            <DiagramCheatSheet variant={scenario.motionType} />
                          </div>
                        )}

                        {doorId === 3 && (
                          <div className="door-body">
                            {scenario.motionType === "avg_trapezoid" ? (
                              <div className="door-stack">
                                <div className="conversion-box">
                                  <div>
                                    <span>Trapez = 2 Teile</span>
                                    <strong>Rechteck + Dreieck</strong>
                                  </div>
                                  <div>
                                    <span>Dann Durchschnitt</span>
                                    <strong>v̄ = s_ges ÷ 100 s</strong>
                                  </div>
                                </div>
                                <p className="door-tip-line">
                                  Unten von 0 bis 10 m/s: <strong>10 · 40 = 400 m</strong>.
                                  Oben von 10 bis 30 m/s: <strong>20 · 40 ÷ 2 = 400 m</strong>.
                                </p>
                              </div>
                            ) : scenario.motionType === "avg_stop" ? (
                              <div className="conversion-box">
                                <div>
                                  <span>3 Teilflächen</span>
                                  <strong>Dreieck + Rechteck + Dreieck</strong>
                                </div>
                                <div>
                                  <span>Dann Durchschnitt</span>
                                  <strong>v̄ = s_ges ÷ 100 s</strong>
                                </div>
                              </div>
                            ) : scenario.motionType === "braking" ? (
                              <div className="conversion-box">
                                <div>
                                  <span>Tempo</span>
                                  <strong>{scenario.speedKmh} km/h ÷ 3,6 = m/s</strong>
                                </div>
                                <div>
                                  <span>Abstand</span>
                                  <strong>{formatDe(scenario.distanceKm, 2)} km × 1000 = m</strong>
                                </div>
                              </div>
                            ) : scenario.motionType === "accelerated" ? (
                              <div className="conversion-box">
                                <div>
                                  <span>Erst Meter</span>
                                  <strong>{formatDe(scenario.distanceKm, 3)} km × 1000</strong>
                                </div>
                                <div>
                                  <span>Dann Wurzel</span>
                                  <strong>√(2 · s ÷ a)</strong>
                                </div>
                              </div>
                            ) : scenario.level === 2 ? (
                              <div className="door-stack">
                                <div className="conversion-box">
                                  <div>
                                    <span>Weg</span>
                                    <strong>km × 1000 = m</strong>
                                  </div>
                                  <div>
                                    <span>Tempo</span>
                                    <strong>km/h ÷ 3,6 = m/s</strong>
                                  </div>
                                </div>
                                <p className="door-tip-line">
                                  <strong>Parallel!</strong> 2 Erwachsene retten gleichzeitig je 1 Kind → <strong>10 s + 15 s = 25 s</strong> (nicht 50 s!).
                                </p>
                              </div>
                            ) : (
                              <div className="conversion-box">
                                <div>
                                  <span>Weg</span>
                                  <strong>km × 1000 = m</strong>
                                </div>
                                <div>
                                  <span>Tempo</span>
                                  <strong>km/h ÷ 3,6 = m/s</strong>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {doorId === 4 && (
                          <div className="door-body">
                            {scenario.motionType === "avg_trapezoid" ? (
                              <div className="conversion-box is-values">
                                <div>
                                  <span>A₁ (Dreieck)</span>
                                  <strong>30 · 20 ÷ 2 = 300 m</strong>
                                </div>
                                <div>
                                  <span>A₂ (Rechteck)</span>
                                  <strong>30 · 40 = 1200 m</strong>
                                </div>
                                <div className="span-two">
                                  <span>A₃ (Trapez: 400 + 400)</span>
                                  <strong>800 m → s_ges = 2300 m (÷ 100 s!)</strong>
                                </div>
                              </div>
                            ) : scenario.motionType === "avg_stop" ? (
                              <div className="conversion-box is-values">
                                <div>
                                  <span>A₁ &amp; A₃ (Dreiecke)</span>
                                  <strong>je 300 m (zus. 600 m)</strong>
                                </div>
                                <div>
                                  <span>A₂ (Rechteck)</span>
                                  <strong>30 · 60 = 1800 m</strong>
                                </div>
                                <div className="span-two">
                                  <span>Letzter Schritt</span>
                                  <strong>2400 m ÷ 100 s</strong>
                                </div>
                              </div>
                            ) : scenario.motionType === "braking" ? (
                              <div className="conversion-box is-values">
                                <div>
                                  <span>Tempo</span>
                                  <strong>v = {scenario.speedMs} m/s</strong>
                                </div>
                                <div>
                                  <span>Bremsung / Abstand</span>
                                  <strong>
                                    a = {formatDe(scenario.brakingDecelMs2 ?? 1, 1)} m/s² · {scenario.distanceM} m
                                  </strong>
                                </div>
                                <div className="span-two">
                                  <span>Letzter Schritt</span>
                                  <strong>
                                    {scenario.speedMs}² ÷ (2 · {formatDe(scenario.brakingDecelMs2 ?? 1, 1)})
                                  </strong>
                                </div>
                              </div>
                            ) : scenario.motionType === "accelerated" ? (
                              <div className="conversion-box is-values">
                                <div>
                                  <span>2 · s ÷ a</span>
                                  <strong>
                                    2 · {scenario.distanceM} ÷ {formatDe(scenario.accelerationMs2 ?? 0.5, 1)} ={" "}
                                    {Math.round((2 * scenario.distanceM) / (scenario.accelerationMs2 ?? 0.5))}
                                  </strong>
                                </div>
                                <div>
                                  <span>Letzter Schritt</span>
                                  <strong>
                                    Wurzel aus{" "}
                                    {Math.round((2 * scenario.distanceM) / (scenario.accelerationMs2 ?? 0.5))}
                                  </strong>
                                </div>
                              </div>
                            ) : (
                              <div className="conversion-box is-values">
                                <div>
                                  <span>Weg</span>
                                  <strong>s = {scenario.distanceM} m</strong>
                                </div>
                                <div>
                                  <span>Tempo</span>
                                  <strong>v = {scenario.speedMs} m/s</strong>
                                </div>
                                {scenario.level === 2 && (
                                  <div className="span-two">
                                    <span>Rettungszeit (parallel)</span>
                                    <strong>10 s + 15 s = 25 s</strong>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {/* PHASE 3: RESULT, WALKTHROUGH & PHYSICS LAB */}
      {(phase === "solved" || phase === "timeout") && (
        <div className="post-mission-wrap">
          <section
            className={`action-panel result-banner ${
              phase === "solved" ? "is-win" : "is-timeout"
            }`}
          >
            <div className="result-top">
              <div className="result-title-group">
                {phase === "solved" ? (
                  <CheckCircle2 size={28} className="result-icon is-win" />
                ) : (
                  <AlertTriangle size={28} className="result-icon is-timeout" />
                )}
                <div>
                  <h2>
                    {phase === "solved"
                      ? correctMeta.winTitle
                      : "Diesmal war der Zug schneller."}
                  </h2>
                </div>
              </div>

              <div className="result-stats">
                {phase === "solved" && solveTimeSec !== null && (
                  <div>
                    <span>ZEIT</span>
                    <strong>{formatDe(solveTimeSec, 1)} s</strong>
                  </div>
                )}
                <div>
                  <span>TÜRCHEN</span>
                  <strong>{usedDoors.length} / 4</strong>
                </div>
                <div>
                  <span>VERSUCHE</span>
                  <strong>{attempts}</strong>
                </div>
              </div>
            </div>

            {phase === "solved" && usedDoors.length === 0 && (
              <p className="pro-badge">
                <Sparkles size={14} /> Ohne Hinweise gelöst!
              </p>
            )}

            <div className="result-actions">
              <button
                type="button"
                className="btn-mission-start"
                onClick={() => resetForScenario(nextScenarioIdx)}
              >
                {nextScenario.tabLabel} <ArrowRight size={17} />
              </button>
              <button
                type="button"
                className="btn-mission-practice"
                onClick={() => startMission(false)}
              >
                <RotateCcw size={16} /> Nochmal
              </button>
            </div>
          </section>

          <section className="action-panel solution-walkthrough">
            <div className="section-mini-head">
              <Calculator size={17} />
              <h3>Rechenweg ({scenario.code})</h3>
            </div>
            {isMultiSegScenario && scenario.vtSegments && (
              <div className="vt-diagram-card is-walkthrough">
                <VtDiagramSvg
                  segments={scenario.vtSegments}
                  showAreaLabels
                  splitTrapezoid={scenario.motionType === "avg_trapezoid"}
                  title="Lösungs-Diagramm: alle Teilflächen ergeben den Gesamtweg s"
                />
              </div>
            )}
            {scenario.motionType === "avg_trapezoid" ? (
              <div className="solution-steps">
                <article>
                  <span className="sol-num">1</span>
                  <div>
                    <strong>A₁ (Dreieck 0–20 s)</strong>
                    <code>(30 · 20) ÷ 2 = 300 m</code>
                  </div>
                </article>
                <article>
                  <span className="sol-num">2</span>
                  <div>
                    <strong>A₂ (Rechteck 20–60 s)</strong>
                    <code>30 · 40 = 1200 m</code>
                  </div>
                </article>
                <article>
                  <span className="sol-num">3</span>
                  <div>
                    <strong>A₃ (Trapez 60–100 s)</strong>
                    <code>(10 · 40) + (20 · 40 ÷ 2) = 400 + 400 = 800 m</code>
                  </div>
                </article>
                <article className="is-tight">
                  <span className="sol-num">4</span>
                  <div>
                    <strong>Durchschnitt v̄ = s_ges ÷ t_ges</strong>
                    <code>
                      2300 m ÷ 100 s = 23 m/s (82,8 km/h) &lt; 25 m/s → {scenario.optionB.label}
                    </code>
                  </div>
                </article>
              </div>
            ) : scenario.motionType === "avg_stop" ? (
              <div className="solution-steps">
                <article>
                  <span className="sol-num">1</span>
                  <div>
                    <strong>A₁ (Beschleunigen 0–20 s)</strong>
                    <code>(30 · 20) ÷ 2 = 300 m</code>
                  </div>
                </article>
                <article>
                  <span className="sol-num">2</span>
                  <div>
                    <strong>A₂ (Konstant 20–80 s)</strong>
                    <code>30 · 60 = 1800 m</code>
                  </div>
                </article>
                <article>
                  <span className="sol-num">3</span>
                  <div>
                    <strong>A₃ (Bremsen auf 0, 80–100 s)</strong>
                    <code>(30 · 20) ÷ 2 = 300 m</code>
                  </div>
                </article>
                <article className="is-safe">
                  <span className="sol-num">4</span>
                  <div>
                    <strong>Durchschnitt v̄ = s_ges ÷ t_ges</strong>
                    <code>
                      2400 m ÷ 100 s = 24 m/s (86,4 km/h) ≥ 20 m/s → {scenario.optionA.label}
                    </code>
                  </div>
                </article>
              </div>
            ) : scenario.motionType === "braking" ? (
              <div className="solution-steps">
                <article>
                  <span className="sol-num">1</span>
                  <div>
                    <strong>Abstand km → m</strong>
                    <code>
                      {formatDe(scenario.distanceKm, 2)} km × 1000 = {scenario.distanceM} m
                    </code>
                  </div>
                </article>
                <article>
                  <span className="sol-num">2</span>
                  <div>
                    <strong>Tempo km/h → m/s</strong>
                    <code>
                      {scenario.speedKmh} km/h ÷ 3,6 = {scenario.speedMs} m/s
                    </code>
                  </div>
                </article>
                <article>
                  <span className="sol-num">3</span>
                  <div>
                    <strong>Bremsweg s = v² ÷ (2 · a)</strong>
                    <code>
                      {scenario.speedMs}² ÷ (2 · {formatDe(scenario.brakingDecelMs2 ?? 1, 1)}) ={" "}
                      {scenario.targetMetric.value} m (Bremszeit {scenario.arrivalSeconds} s)
                    </code>
                  </div>
                </article>
                <article className="is-tight">
                  <span className="sol-num">4</span>
                  <div>
                    <strong>Vergleich mit {scenario.distanceM} m Abstand</strong>
                    <code>
                      {scenario.targetMetric.value} m &gt; {scenario.distanceM} m →{" "}
                      {scenario.optionB.label} (50 m zu lang)
                    </code>
                  </div>
                </article>
              </div>
            ) : scenario.motionType === "accelerated" ? (
              <div className="solution-steps">
                <article>
                  <span className="sol-num">1</span>
                  <div>
                    <strong>km → m</strong>
                    <code>
                      {formatDe(scenario.distanceKm, 3)} km × 1000 = {scenario.distanceM} m
                    </code>
                  </div>
                </article>
                <article>
                  <span className="sol-num">2</span>
                  <div>
                    <strong>Formel umstellen (v₀ = 0)</strong>
                    <code>s = ½ · a · t² ⇒ t = √(2 · s ÷ a)</code>
                  </div>
                </article>
                <article>
                  <span className="sol-num">3</span>
                  <div>
                    <strong>Einsetzen &amp; Wurzel ziehen</strong>
                    <code>
                      √(2 · {scenario.distanceM} ÷ {formatDe(scenario.accelerationMs2 ?? 0.5, 1)}) = √2500 ={" "}
                      {formatDe(scenario.arrivalSeconds)} s
                    </code>
                  </div>
                </article>
                <article className="is-safe">
                  <span className="sol-num">4</span>
                  <div>
                    <strong>Vergleich mit 40 s Wegrollen</strong>
                    <code>
                      {formatDe(scenario.arrivalSeconds)} s ≥ 40 s → {scenario.optionA.label} (+
                      {formatDe(scenario.arrivalSeconds - 40)} s)
                    </code>
                  </div>
                </article>
              </div>
            ) : (
              <div className="solution-steps">
                <article>
                  <span className="sol-num">1</span>
                  <div>
                    <strong>km → m</strong>
                    <code>
                      {formatDe(scenario.distanceKm, 3)} km × 1000 = {scenario.distanceM} m
                    </code>
                  </div>
                </article>
                <article>
                  <span className="sol-num">2</span>
                  <div>
                    <strong>km/h → m/s</strong>
                    <code>
                      {scenario.speedKmh} km/h ÷ 3,6 = {scenario.speedMs} m/s
                    </code>
                  </div>
                </article>
                <article>
                  <span className="sol-num">3</span>
                  <div>
                    <strong>t = s ÷ v</strong>
                    <code>
                      {scenario.distanceM} m ÷ {scenario.speedMs} m/s ={" "}
                      {formatDe(scenario.arrivalSeconds)} s
                    </code>
                  </div>
                </article>
                <article className={scenario.correctOption === "optionA" ? "is-safe" : "is-tight"}>
                  <span className="sol-num">4</span>
                  <div>
                    <strong>
                      {scenario.level === 2
                        ? "Parallel-Rettung: 10 s + 15 s = 25 s"
                        : "Vergleich mit 40 s / 15 s"}
                    </strong>
                    <code>
                      {scenario.level === 2
                        ? `30 s ≥ 25 s → ${scenario.optionA.label} (+5 s)`
                        : `35 s < 40 s → ${scenario.optionB.label} (20 s Reserve)`}
                    </code>
                  </div>
                </article>
              </div>
            )}
            <p className="safety-note">
              <strong>Echtes Leben:</strong> Auf einem Bahnübergang gilt immer:
              sofort alle raus, weit weg von den Gleisen und 112 wählen – ein
              Auto ist ersetzbar, Menschenleben nicht.
            </p>
          </section>

          <section className="action-panel physics-lab">
            <div className="section-mini-head">
              <Sparkles size={17} />
              <h3>„Was wäre wenn?“-Labor</h3>
            </div>
            {isMultiSegScenario ? (
              <div className="lab-grid">
                <div className="lab-sliders">
                  <label className="lab-slider">
                    <div>
                      <span>Max-Tempo (v_max)</span>
                      <strong>
                        {labVMax} m/s ({formatDe(labVMax * 3.6, 0)} km/h)
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={45}
                      step={5}
                      value={labVMax}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setLabVMax(next);
                        if (labVEnd > next) setLabVEnd(next);
                      }}
                    />
                  </label>
                  <label className="lab-slider">
                    <div>
                      <span>Endtempo Abschnitt 3 (v_Ende)</span>
                      <strong>
                        {labVEnd} m/s ({formatDe(labVEnd * 3.6, 0)} km/h)
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={Math.min(20, labVMax)}
                      step={5}
                      value={labVEnd}
                      onChange={(e) => setLabVEnd(Number(e.target.value))}
                    />
                  </label>
                  <label className="lab-slider">
                    <div>
                      <span>Dauer Konstantfahrt (t₂)</span>
                      <strong>{labT2} s</strong>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={80}
                      step={10}
                      value={labT2}
                      onChange={(e) => setLabT2(Number(e.target.value))}
                    />
                  </label>
                  <div
                    className={`lab-verdict ${labMultiSegPhysics.meetsTarget ? "is-safe" : "is-tight"}`}
                  >
                    <div>
                      <span>GESAMTWEG</span>
                      <strong>{formatDe(labMultiSegPhysics.totalDistanceM, 0)} m</strong>
                    </div>
                    <div>
                      <span>Ø-TEMPO (v̄)</span>
                      <strong>
                        {formatDe(labMultiSegPhysics.avgSpeedMs, 1)} m/s (
                        {formatDe(labMultiSegPhysics.avgSpeedKmh, 1)} km/h)
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="lab-triangle-box">
                  <VtDiagramSvg
                    segments={labMultiSegSegments}
                    showAreaLabels
                    splitTrapezoid={labVEnd > 0}
                    compact
                    title="Zieh v_Ende > 0 → Dreieck wird zum Trapez!"
                  />
                </div>
              </div>
            ) : scenario.motionType === "braking" ? (
              <div className="lab-grid">
                <div className="lab-sliders">
                  <label className="lab-slider">
                    <div>
                      <span>Tempo (v₀)</span>
                      <strong>
                        {labSpeedKmh} km/h ({formatDe(labBrakingPhysics.speedMs, 1)} m/s)
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={36}
                      max={216}
                      step={9}
                      value={labSpeedKmh}
                      onChange={(e) => setLabSpeedKmh(Number(e.target.value))}
                    />
                  </label>
                  <label className="lab-slider">
                    <div>
                      <span>Bremsverzögerung (a)</span>
                      <strong>{formatDe(labBrakingDecel, 1)} m/s²</strong>
                    </div>
                    <input
                      type="range"
                      min={0.4}
                      max={1.4}
                      step={0.1}
                      value={labBrakingDecel}
                      onChange={(e) => setLabBrakingDecel(Number(e.target.value))}
                    />
                  </label>
                  <label className="lab-slider">
                    <div>
                      <span>Abstand zum Übergang</span>
                      <strong>
                        {formatDe(labDistanceKm, 2)} km ({Math.round(labBrakingPhysics.distanceM)} m)
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={1.5}
                      step={0.05}
                      value={labDistanceKm}
                      onChange={(e) => setLabDistanceKm(Number(e.target.value))}
                    />
                  </label>
                  <div
                    className={`lab-verdict ${labBrakingPhysics.stopsInTime ? "is-safe" : "is-tight"}`}
                  >
                    <div>
                      <span>BREMSWEG</span>
                      <strong>{formatDe(labBrakingPhysics.brakingDistanceM, 0)} m</strong>
                    </div>
                    <div>
                      <span>ERGEBNIS</span>
                      <strong>
                        {labBrakingPhysics.stopsInTime
                          ? `Hält rechtzeitig (+${formatDe(labBrakingPhysics.marginMeters, 0)} m)`
                          : `Zu lang! (${formatDe(labBrakingPhysics.marginMeters, 0)} m)`}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="lab-triangle-box">
                  <div className="accel-formula-card is-lab">
                    <span>Bremsweg-Formel</span>
                    <strong>s = v² ÷ (2 · a)</strong>
                    <small>
                      Bremszeit bis Stillstand:{" "}
                      <b>{formatDe(labBrakingPhysics.brakingTimeSec, 1)} s</b>
                    </small>
                  </div>
                </div>
              </div>
            ) : scenario.motionType === "accelerated" ? (
              <div className="lab-grid">
                <div className="lab-sliders">
                  <label className="lab-slider">
                    <div>
                      <span>Beschleunigung (a)</span>
                      <strong>{formatDe(labAccelMs2, 1)} m/s²</strong>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={1.5}
                      step={0.1}
                      value={labAccelMs2}
                      onChange={(e) => setLabAccelMs2(Number(e.target.value))}
                    />
                  </label>
                  <label className="lab-slider">
                    <div>
                      <span>Abstand (s)</span>
                      <strong>
                        {formatDe(labDistanceKm, 2)} km ({Math.round(labAccelPhysics.distanceM)} m)
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={1.2}
                      step={0.05}
                      value={labDistanceKm}
                      onChange={(e) => setLabDistanceKm(Number(e.target.value))}
                    />
                  </label>
                  <label className="lab-slider">
                    <div>
                      <span>Zeit fürs Wegrollen</span>
                      <strong>{labThresholdSec} s</strong>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={60}
                      step={5}
                      value={labThresholdSec}
                      onChange={(e) => setLabThresholdSec(Number(e.target.value))}
                    />
                  </label>
                  <div
                    className={`lab-verdict ${labAccelPhysics.meetsThreshold ? "is-safe" : "is-tight"}`}
                  >
                    <div>
                      <span>ZUGZEIT</span>
                      <strong>{formatDe(labAccelPhysics.arrivalSeconds, 1)} s</strong>
                    </div>
                    <div>
                      <span>ENTSCHEIDUNG</span>
                      <strong>
                        {labAccelPhysics.meetsThreshold ? "Auto wegrollen" : "Nur dich retten"} (
                        {labAccelPhysics.marginSeconds >= 0 ? "+" : ""}
                        {formatDe(labAccelPhysics.marginSeconds, 1)} s)
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="lab-triangle-box">
                  <div className="accel-formula-card is-lab">
                    <span>Formel ab Stillstand (v₀ = 0)</span>
                    <strong>t = √(2 · s ÷ a)</strong>
                    <small>
                      Zugtempo beim Eintreffen:{" "}
                      <b>{formatDe(labAccelPhysics.endSpeedMs, 1)} m/s</b> (
                      {formatDe(labAccelPhysics.endSpeedKmh, 0)} km/h)
                    </small>
                  </div>
                </div>
              </div>
            ) : (
              <div className="lab-grid">
                <div className="lab-sliders">
                  <label className="lab-slider">
                    <div>
                      <span>Tempo (v)</span>
                      <strong>
                        {labSpeedKmh} km/h ({formatDe(labConstantPhysics.speedMs, 1)} m/s)
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={36}
                      max={252}
                      step={9}
                      value={labSpeedKmh}
                      onChange={(e) => setLabSpeedKmh(Number(e.target.value))}
                    />
                  </label>
                  <label className="lab-slider">
                    <div>
                      <span>Abstand (s)</span>
                      <strong>
                        {formatDe(labDistanceKm, 2)} km ({Math.round(labConstantPhysics.distanceM)} m)
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={2.0}
                      step={0.05}
                      value={labDistanceKm}
                      onChange={(e) => setLabDistanceKm(Number(e.target.value))}
                    />
                  </label>
                  <label className="lab-slider">
                    <div>
                      <span>Benötigte Zeit</span>
                      <strong>{labThresholdSec} s</strong>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={55}
                      step={5}
                      value={labThresholdSec}
                      onChange={(e) => setLabThresholdSec(Number(e.target.value))}
                    />
                  </label>
                  <div
                    className={`lab-verdict ${labConstantPhysics.isSafe ? "is-safe" : "is-tight"}`}
                  >
                    <div>
                      <span>ZUGZEIT</span>
                      <strong>{formatDe(labConstantPhysics.arrivalSeconds, 1)} s</strong>
                    </div>
                    <div>
                      <span>ENTSCHEIDUNG</span>
                      <strong>
                        {labConstantPhysics.isSafe ? scenario.optionA.label : scenario.optionB.label} (
                        {labConstantPhysics.marginSeconds >= 0 ? "+" : ""}
                        {formatDe(labConstantPhysics.marginSeconds, 1)} s)
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="lab-triangle-box">
                  <FormulaTriangle
                    selected={labFormulaTarget}
                    onSelect={setLabFormulaTarget}
                  />
                </div>
              </div>
            )}
          </section>

          <Link href="/action-beispiele/kaefer-diagramme" className="episode-crosslink">
            <span className="ec-icon">
              <LineChart size={20} />
            </span>
            <div>
              <strong>Weiter mit Episode 02: Käfer-Radar (v-t ↔ s-t Diagramme)</strong>
              <span>
                Übe, wie man beide Diagramme ineinander überführt – mit laufendem Käfer &amp; synchroner Fläche!
              </span>
            </div>
            <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </div>
  );
}
