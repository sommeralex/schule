import type { VtSegment } from "./MotionDiagramHint";

export const RESCUE_COVER_SECONDS = 15;
export const CAR_ROLL_SECONDS = 40;
export const CHILD_SEAT_SECONDS = 10;

export type MissionPhase = "briefing" | "running" | "solved" | "timeout";
export type HintDoorId = 1 | 2 | 3 | 4;
export type OptionKey = "optionA" | "optionB";
export type MotionType =
  | "constant"
  | "accelerated"
  | "braking"
  | "avg_stop"
  | "avg_trapezoid";

export interface TargetMetric {
  kind: "time" | "distance" | "speed";
  value: number;
  unit: "s" | "m" | "m/s";
  inputLabel: string;
  placeholder: string;
  tolerance: number;
}

export interface ScenarioOption {
  label: string;
  shortCond: string;
  detail: string;
  winTitle: string;
  outcomeText: string;
}

export interface StoryBeats {
  situation: string;
  problem: string;
  question: string;
}

export interface TrainScenario {
  id: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
  code: string;
  tabLabel: string;
  title: string;
  difficulty: "Einstieg" | "Mittel" | "Profi";
  motionType: MotionType;
  sceneVariant: "solo" | "family";
  visualEscapeType: "roll_car" | "run_solo" | "run_family";
  speedKmh?: number;
  speedMs?: number;
  accelerationMs2?: number;
  brakingDecelMs2?: number;
  vtSegments?: VtSegment[];
  avgTargetSpeedMs?: number;
  distanceKm: number;
  distanceM: number;
  arrivalSeconds: number;
  decisionThresholdSec: number;
  countdownSeconds: number;
  countdownLabel: string;
  hintUnlockSeconds: readonly [number, number, number, number];
  hintIntervalLabel: string;
  timeWindowReason: string;
  progressMetaLabel: string;
  targetMetric: TargetMetric;
  correctOption: OptionKey;
  activeQuestion: string;
  storyBeats: StoryBeats;
  briefingSummary: string;
  constraintLine: string;
  factChips: Array<{ label: string; value: string; accent?: boolean }>;
  optionA: ScenarioOption;
  optionB: ScenarioOption;
}

export interface TrainPhysics {
  speedMs: number;
  distanceM: number;
  arrivalSeconds: number;
  marginSeconds: number;
  isSafe: boolean;
}

export interface AcceleratedTrainPhysics {
  distanceM: number;
  arrivalSeconds: number;
  endSpeedMs: number;
  endSpeedKmh: number;
  marginSeconds: number;
  meetsThreshold: boolean;
}

export interface BrakingTrainPhysics {
  speedMs: number;
  distanceM: number;
  brakingTimeSec: number;
  brakingDistanceM: number;
  marginMeters: number;
  stopsInTime: boolean;
}

export interface MultiSegmentPhysics {
  area1: number;
  area2: number;
  area3Rect: number;
  area3Tri: number;
  area3: number;
  totalDistanceM: number;
  totalTimeSec: number;
  avgSpeedMs: number;
  avgSpeedKmh: number;
  meetsTarget: boolean;
  marginMs: number;
}

export function computeTrainPhysics(
  speedKmh: number,
  distanceKm: number,
  thresholdSeconds: number = CAR_ROLL_SECONDS,
): TrainPhysics {
  const speedMs = speedKmh / 3.6;
  const distanceM = distanceKm * 1000;
  const arrivalSeconds = speedMs > 0 ? distanceM / speedMs : Number.POSITIVE_INFINITY;
  const marginSeconds = arrivalSeconds - thresholdSeconds;
  return {
    speedMs,
    distanceM,
    arrivalSeconds,
    marginSeconds,
    isSafe: arrivalSeconds >= thresholdSeconds,
  };
}

export function computeAcceleratedTrainPhysics(
  accelerationMs2: number,
  distanceKm: number,
  thresholdSeconds: number = CAR_ROLL_SECONDS,
): AcceleratedTrainPhysics {
  const distanceM = distanceKm * 1000;
  const arrivalSeconds =
    accelerationMs2 > 0
      ? Math.sqrt((2 * distanceM) / accelerationMs2)
      : Number.POSITIVE_INFINITY;
  const endSpeedMs = accelerationMs2 * arrivalSeconds;
  const endSpeedKmh = endSpeedMs * 3.6;
  const marginSeconds = arrivalSeconds - thresholdSeconds;
  return {
    distanceM,
    arrivalSeconds,
    endSpeedMs,
    endSpeedKmh,
    marginSeconds,
    meetsThreshold: arrivalSeconds >= thresholdSeconds,
  };
}

export function computeBrakingPhysics(
  speedKmh: number,
  decelMs2: number,
  distanceKm: number,
): BrakingTrainPhysics {
  const speedMs = speedKmh / 3.6;
  const distanceM = distanceKm * 1000;
  const brakingTimeSec = decelMs2 > 0 ? speedMs / decelMs2 : Number.POSITIVE_INFINITY;
  const brakingDistanceM =
    decelMs2 > 0 ? (speedMs * speedMs) / (2 * decelMs2) : Number.POSITIVE_INFINITY;
  const marginMeters = distanceM - brakingDistanceM;
  return {
    speedMs,
    distanceM,
    brakingTimeSec,
    brakingDistanceM,
    marginMeters,
    stopsInTime: brakingDistanceM <= distanceM,
  };
}

export function computeMultiSegmentPhysics(
  vMaxMs: number,
  vEndMs: number,
  t1: number,
  t2: number,
  t3: number,
  targetAvgMs: number,
): MultiSegmentPhysics {
  const safeEnd = Math.min(vMaxMs, Math.max(0, vEndMs));
  const area1 = (vMaxMs * t1) / 2;
  const area2 = vMaxMs * t2;
  const area3Rect = safeEnd * t3;
  const area3Tri = ((vMaxMs - safeEnd) * t3) / 2;
  const area3 = area3Rect + area3Tri;
  const totalDistanceM = area1 + area2 + area3;
  const totalTimeSec = Math.max(1, t1 + t2 + t3);
  const avgSpeedMs = totalDistanceM / totalTimeSec;
  return {
    area1,
    area2,
    area3Rect,
    area3Tri,
    area3,
    totalDistanceM,
    totalTimeSec,
    avgSpeedMs,
    avgSpeedKmh: avgSpeedMs * 3.6,
    meetsTarget: avgSpeedMs >= targetAvgMs,
    marginMs: avgSpeedMs - targetAvgMs,
  };
}

export const TRAIN_SCENARIOS: TrainScenario[] = [
  {
    id: "stufe-1-nacht",
    level: 1,
    code: "STUFE 1",
    tabLabel: "Stufe 1 · Einstieg",
    title: "Nachtfahrt: Auto oder nur du?",
    difficulty: "Einstieg",
    motionType: "constant",
    sceneVariant: "solo",
    visualEscapeType: "run_solo",
    speedKmh: 108,
    speedMs: 30,
    distanceKm: 1.05,
    distanceM: 1050,
    arrivalSeconds: 35,
    decisionThresholdSec: CAR_ROLL_SECONDS,
    countdownSeconds: 60,
    countdownLabel: "1 Min.",
    hintUnlockSeconds: [10, 20, 35, 45],
    hintIntervalLabel: "10–15 s",
    timeWindowReason:
      "60 s Denkzeit: Der Zug hält noch 1 Minute am Nachbarbahnhof – danach fährt er mit 108 km/h los.",
    progressMetaLabel: "Bis Abfahrt",
    targetMetric: {
      kind: "time",
      value: 35,
      unit: "s",
      inputLabel: "Zugzeit t (in Sekunden)",
      placeholder: "Sekunden eingeben",
      tolerance: 0.2,
    },
    correctOption: "optionB",
    activeQuestion:
      "Wie lange braucht der Zug (in s) – reicht es für Auto wegrollen (40 s) oder nur für Deckung (15 s)?",
    storyBeats: {
      situation:
        "Nachts allein auf den Gleisen, Motor aus. Der Zug hält noch 60 s am Nachbarbahnhof – dann fährt er mit 108 km/h aus 1,05 km Abstand los.",
      problem:
        "Auto wegrollen dauert 40 s. Nur dich in Deckung bringen (Explosionsabstand) dauert 15 s. Ohne Rechnung riskierst du den falschen Plan.",
      question:
        "Wie viele Sekunden (t) braucht der Zug bis zum Übergang? Reicht es zum Auto wegrollen (≥ 40 s) oder nur für Deckung (15 s)?",
    },
    briefingSummary:
      "Nachts allein im Auto auf den Gleisen, Motor aus. Vor der Abfahrt des Zugs musst du entscheiden: Auto wegrollen oder sofort in Deckung?",
    constraintLine:
      "Auto wegrollen dauert 40 s. Nur dich in Deckung bringen (vor möglicher Explosion) dauert 15 s.",
    factChips: [
      { label: "Tempo", value: "108 km/h" },
      { label: "Abstand", value: "1,05 km" },
      { label: "Deckung", value: "15 s" },
      { label: "Wegrollen", value: "40 s", accent: true },
    ],
    optionA: {
      label: "Auto wegrollen",
      shortCond: "t ≥ 40 s",
      detail: "Auto und dich retten",
      winTitle: "Auto rechtzeitig von den Gleisen!",
      outcomeText: "Zug nach 35 s – genug Zeit zum Wegrollen.",
    },
    optionB: {
      label: "Nur dich retten",
      shortCond: "t < 40 s",
      detail: "15 s in Deckung laufen",
      winTitle: "Du bist rechtzeitig in Deckung!",
      outcomeText: "Zug nach 35 s – zu knapp für 40 s Wegrollen, sicher für 15 s Deckung.",
    },
  },
  {
    id: "stufe-2-kinder",
    level: 2,
    code: "STUFE 2",
    tabLabel: "Stufe 2 · Familie",
    title: "2 Erwachsene & 2 Kinder",
    difficulty: "Mittel",
    motionType: "constant",
    sceneVariant: "family",
    visualEscapeType: "run_family",
    speedKmh: 144,
    speedMs: 40,
    distanceKm: 1.2,
    distanceM: 1200,
    arrivalSeconds: 30,
    decisionThresholdSec: CHILD_SEAT_SECONDS + RESCUE_COVER_SECONDS, // 25 s (parallel!)
    countdownSeconds: 120,
    countdownLabel: "2 Min.",
    hintUnlockSeconds: [20, 45, 70, 95],
    hintIntervalLabel: "25 s",
    timeWindowReason:
      "2 Min. Denkzeit: Erst in 2 Minuten erreicht der Express das Vorsignal 1,2 km vor dem Übergang.",
    progressMetaLabel: "Bis Signalabschnitt",
    targetMetric: {
      kind: "time",
      value: 30,
      unit: "s",
      inputLabel: "Zugzeit t (in Sekunden)",
      placeholder: "Sekunden eingeben",
      tolerance: 0.2,
    },
    correctOption: "optionA",
    activeQuestion:
      "Wie lange braucht der Zug (in s) – schaffen es 2 Erwachsene + 2 Kinder (10 s + 15 s) rechtzeitig raus?",
    storyBeats: {
      situation:
        "Im Auto sitzen 2 Erwachsene und 2 Kinder im Kindersitz. In 2 Min. erreicht der Express (144 km/h) das Vorsignal 1,2 km vor dem Übergang.",
      problem:
        "Kindersitz lösen: 10 s, in Deckung laufen: 15 s. Wichtig: Jeder Erwachsene rettet gleichzeitig 1 Kind! Panik führt sonst zur falschen Wahl.",
      question:
        "Wie viele Sekunden (t) braucht der Zug ab dem Signal? Reicht die Zeit für alle 4 raus oder musst du weiter den Motor starten?",
    },
    briefingSummary:
      "2 Erwachsene vorne, 2 Kinder im Kindersitz hinten. Gib rechtzeitig den richtigen Funkbefehl – Panik führt sonst zur falschen Wahl.",
    constraintLine:
      "Jeder Erwachsene rettet 1 Kind gleichzeitig (Kindersitz lösen: 10 s, danach 15 s in Deckung laufen).",
    factChips: [
      { label: "Tempo", value: "144 km/h" },
      { label: "Abstand", value: "1,2 km" },
      { label: "Kindersitz", value: "10 s" },
      { label: "Deckung", value: "15 s", accent: true },
    ],
    optionA: {
      label: "Alle 4 raus",
      shortCond: "t ≥ Rettungszeit",
      detail: "Kinder parallel retten",
      winTitle: "Alle 4 sicher in Deckung!",
      outcomeText: "Zug nach 30 s, Rettung dauert parallel 25 s – 5 s Reserve!",
    },
    optionB: {
      label: "Motor starten",
      shortCond: "t < Rettungszeit",
      detail: "Zu knapp zum Aussteigen",
      winTitle: "Motor springt rechtzeitig an!",
      outcomeText: "Weniger als 25 s – Aussteigen wäre zu knapp.",
    },
  },
  {
    id: "stufe-3-beschleunigung",
    level: 3,
    code: "STUFE 3",
    tabLabel: "Stufe 3 · Beschleunigung",
    title: "Zug beschleunigt ab Bahnhof",
    difficulty: "Profi",
    motionType: "accelerated",
    sceneVariant: "solo",
    visualEscapeType: "roll_car",
    accelerationMs2: 0.5,
    distanceKm: 0.625,
    distanceM: 625,
    arrivalSeconds: 50,
    decisionThresholdSec: CAR_ROLL_SECONDS,
    countdownSeconds: 180,
    countdownLabel: "3 Min.",
    hintUnlockSeconds: [25, 60, 100, 140],
    hintIntervalLabel: "35–40 s",
    timeWindowReason:
      "3 Min. Denkzeit: Der Zug wartet noch 3 Minuten vor dem roten Ausfahrsignal im Bahnhof (0,625 km entfernt).",
    progressMetaLabel: "Bis Ausfahr-Signal",
    targetMetric: {
      kind: "time",
      value: 50,
      unit: "s",
      inputLabel: "Zugzeit t (in Sekunden)",
      placeholder: "Sekunden eingeben",
      tolerance: 0.2,
    },
    correctOption: "optionA",
    activeQuestion:
      "Wie lange braucht der beschleunigende Zug ab Stillstand (in s) – Auto wegrollen (40 s) oder Deckung (15 s)?",
    storyBeats: {
      situation:
        "Allein auf den Gleisen. Der Zug wartet noch 3 Min. vor Rot im Bahnhof (0,625 km weg) – ab Grün beschleunigt er aus dem Stand (v₀ = 0) mit 0,5 m/s².",
      problem:
        "Ein beschleunigender Zug ist schwer einzuschätzen. Auto wegrollen dauert 40 s, nur selbst in Deckung laufen dauert 15 s.",
      question:
        "Wie viele Sekunden (t) braucht der beschleunigende Zug bis zum Übergang? Auto wegrollen (≥ 40 s) oder nur dich retten?",
    },
    briefingSummary:
      "Sobald das Signal auf Grün springt, beschleunigt der Zug aus dem Stand (v₀ = 0) mit 0,5 m/s². Reicht es danach zum Wegrollen?",
    constraintLine:
      "Auto wegrollen dauert 40 s. Nur dich selbst in Deckung bringen dauert 15 s.",
    factChips: [
      { label: "Start", value: "v₀ = 0" },
      { label: "Beschl. a", value: "0,5 m/s²", accent: true },
      { label: "Abstand", value: "0,625 km" },
      { label: "Wegrollen", value: "40 s" },
    ],
    optionA: {
      label: "Auto wegrollen",
      shortCond: "t ≥ 40 s",
      detail: "Auto und dich retten",
      winTitle: "Auto rechtzeitig von den Gleisen!",
      outcomeText: "Zug braucht beim Beschleunigen 50 s – 10 s Reserve zum Wegrollen!",
    },
    optionB: {
      label: "Nur dich retten",
      shortCond: "t < 40 s",
      detail: "15 s in Deckung laufen",
      winTitle: "Du bist rechtzeitig in Deckung!",
      outcomeText: "Unter 40 s – lieber das Auto zurücklassen.",
    },
  },
  {
    id: "stufe-4-bremsweg",
    level: 4,
    code: "STUFE 4",
    tabLabel: "Stufe 4 · Bremsweg",
    title: "Notbremsung: Reicht der Bremsweg?",
    difficulty: "Profi",
    motionType: "braking",
    sceneVariant: "solo",
    visualEscapeType: "run_solo",
    speedKmh: 144,
    speedMs: 40,
    brakingDecelMs2: 1,
    distanceKm: 0.75,
    distanceM: 750,
    arrivalSeconds: 40,
    decisionThresholdSec: 40,
    countdownSeconds: 180,
    countdownLabel: "3 Min.",
    hintUnlockSeconds: [25, 60, 100, 140],
    hintIntervalLabel: "35–40 s",
    timeWindowReason:
      "3 Min. Denkzeit: In 3 Minuten erreicht der Zug (144 km/h) den spätesten Bremspunkt 0,75 km vor dem Übergang.",
    progressMetaLabel: "Bis Bremspunkt",
    targetMetric: {
      kind: "distance",
      value: 800,
      unit: "m",
      inputLabel: "Bremsweg s (in Metern)",
      placeholder: "Meter eingeben",
      tolerance: 2,
    },
    correctOption: "optionB",
    activeQuestion:
      "Wie lang ist der Bremsweg (in m) – hält der Zug vor 750 m oder müssen alle sofort raus?",
    storyBeats: {
      situation:
        "Ein Schnellzug (144 km/h) erreicht in 3 Min. den spätesten Bremspunkt 0,75 km vor dem Übergang und löst dort Vollbremsung (a = 1 m/s²) aus.",
      problem:
        "Schwere Züge haben riesige Bremswege. Ist der Bremsweg länger als 750 m, darf niemand auf den Halt vertrauen – alle müssen sofort raus!",
      question:
        "Wie lang ist der Bremsweg (in Metern) bis zum Stillstand? Hält der Zug (≤ 750 m) oder sofort raus (> 750 m)?",
    },
    briefingSummary:
      "Ab dem 0,75-km-Punkt löst der Zug Vollbremsung aus (1 m/s²). Du musst vorher wissen, ob der Bremsweg überhaupt reicht.",
    constraintLine:
      "Berechne den Bremsweg (in Metern) – ist er länger als 750 m, muss der Übergang sofort geräumt werden.",
    factChips: [
      { label: "Tempo", value: "144 km/h" },
      { label: "Bremsung a", value: "1 m/s²", accent: true },
      { label: "Abstand", value: "0,75 km", accent: true },
    ],
    optionA: {
      label: "Zug hält rechtzeitig",
      shortCond: "s_Brems ≤ 750 m",
      detail: "Kein Aufprall",
      winTitle: "Zug kommt rechtzeitig zum Stehen!",
      outcomeText: "Der Bremsweg passt in den Abstand von 750 m.",
    },
    optionB: {
      label: "Sofort raus & Deckung!",
      shortCond: "s_Brems > 750 m",
      detail: "Bremsweg zu lang!",
      winTitle: "Richtig erkannt – rechtzeitig in Deckung!",
      outcomeText: "Bremsweg 800 m > 750 m Abstand (50 m zu lang)!",
    },
  },
  {
    id: "stufe-5-durchschnitt-halt",
    level: 5,
    code: "STUFE 5",
    tabLabel: "Stufe 5 · Ø-Tempo (Halt)",
    title: "Durchschnittsgeschwindigkeit über 3 Abschnitte",
    difficulty: "Mittel",
    motionType: "avg_stop",
    sceneVariant: "solo",
    visualEscapeType: "roll_car",
    speedKmh: 108,
    speedMs: 30,
    avgTargetSpeedMs: 20,
    vtSegments: [
      { tStart: 0, tEnd: 20, vStart: 0, vEnd: 30 },
      { tStart: 20, tEnd: 80, vStart: 30, vEnd: 30 },
      { tStart: 80, tEnd: 100, vStart: 30, vEnd: 0 },
    ],
    distanceKm: 2.4,
    distanceM: 2400,
    arrivalSeconds: 100,
    decisionThresholdSec: 100,
    countdownSeconds: 180,
    countdownLabel: "3 Min.",
    hintUnlockSeconds: [25, 60, 100, 140],
    hintIntervalLabel: "35–40 s",
    timeWindowReason:
      "3 Min. Denkzeit: Du prüfst vorab den Fahrplan der nächsten 100-Sekunden-Etappe.",
    progressMetaLabel: "Fahrplan-Check",
    targetMetric: {
      kind: "speed",
      value: 24,
      unit: "m/s",
      inputLabel: "Durchschnittsgeschwindigkeit v̄ (in m/s)",
      placeholder: "m/s eingeben",
      tolerance: 0.3,
    },
    correctOption: "optionA",
    activeQuestion:
      "Wie hoch ist die Durchschnittsgeschwindigkeit v̄ (in m/s) – schafft der Zug mind. 20 m/s?",
    storyBeats: {
      situation:
        "Ein Zug fährt 100 s in 3 Abschnitten: beschleunigt auf 30 m/s (0–20 s), fährt konstant (20–80 s) und bremst auf 0 m/s ab (80–100 s).",
      problem:
        "Man darf nicht einfach Geschwindigkeiten mitteln! Den Gesamtweg bekommst du über die Fläche im v-t-Diagramm (Dreieck + Rechteck + Dreieck).",
      question:
        "Wie hoch ist die Durchschnittsgeschwindigkeit v̄ (in m/s) über alle 100 s? Schafft der Zug das Fahrplan-Ziel (≥ 20 m/s)?",
    },
    briefingSummary:
      "Ein Zug beschleunigt, fährt konstant und bremst auf 0 m/s ab. Berechne die gesamte Fläche im v-t-Diagramm.",
    constraintLine:
      "Fahrplan-Ziel: mind. 20 m/s (72 km/h) im Durchschnitt über alle 100 s.",
    factChips: [
      { label: "Gesamtzeit", value: "100 s" },
      { label: "Max-Tempo", value: "30 m/s" },
      { label: "Ziel v̄", value: "≥ 20 m/s", accent: true },
    ],
    optionA: {
      label: "Fahrplan geschafft",
      shortCond: "v̄ ≥ 20 m/s",
      detail: "Pünktlich am Ziel",
      winTitle: "Fahrplan sicher gehalten!",
      outcomeText: "Gesamtweg 2400 m ÷ 100 s = 24 m/s (86,4 km/h) ≥ 20 m/s!",
    },
    optionB: {
      label: "Verspätung melden",
      shortCond: "v̄ < 20 m/s",
      detail: "Unter dem Ziel",
      winTitle: "Verspätung rechtzeitig gemeldet!",
      outcomeText: "Durchschnitt lag unter 20 m/s.",
    },
  },
  {
    id: "stufe-6-durchschnitt-trapez",
    level: 6,
    code: "STUFE 6",
    tabLabel: "Stufe 6 · Ø-Tempo (Trapez)",
    title: "Baustelle: Abbremsen auf 10 m/s (Trapez)",
    difficulty: "Profi",
    motionType: "avg_trapezoid",
    sceneVariant: "solo",
    visualEscapeType: "run_solo",
    speedKmh: 108,
    speedMs: 30,
    avgTargetSpeedMs: 25,
    vtSegments: [
      { tStart: 0, tEnd: 20, vStart: 0, vEnd: 30 },
      { tStart: 20, tEnd: 60, vStart: 30, vEnd: 30 },
      { tStart: 60, tEnd: 100, vStart: 30, vEnd: 10 },
    ],
    distanceKm: 2.3,
    distanceM: 2300,
    arrivalSeconds: 100,
    decisionThresholdSec: 100,
    countdownSeconds: 180,
    countdownLabel: "3 Min.",
    hintUnlockSeconds: [25, 60, 100, 140],
    hintIntervalLabel: "35–40 s",
    timeWindowReason:
      "3 Min. Denkzeit: Vor der Baustelle entscheidest du, ob der Zug den Anschluss schafft.",
    progressMetaLabel: "Baustellen-Check",
    targetMetric: {
      kind: "speed",
      value: 23,
      unit: "m/s",
      inputLabel: "Durchschnittsgeschwindigkeit v̄ (in m/s)",
      placeholder: "m/s eingeben",
      tolerance: 0.3,
    },
    correctOption: "optionB",
    activeQuestion:
      "Letzter Abschnitt bremst nur auf 10 m/s (Trapez!): Wie hoch ist v̄ (in m/s) – reicht es für 25 m/s?",
    storyBeats: {
      situation:
        "100 s Etappe mit Baustelle: 0→30 m/s (0–20 s), konstant 30 m/s (20–60 s), Abbremsen von 30 auf 10 m/s (= 36 km/h, nicht 0!) (60–100 s).",
      problem:
        "Die letzte Fläche ist ein Trapez! Zerlege es in ein Rechteck (unten, 0 bis 10 m/s) und ein Dreieck (oben, 10 bis 30 m/s).",
      question:
        "Wie hoch ist die Durchschnittsgeschwindigkeit v̄ (in m/s) über alle 100 s? Schafft der Zug das Anschluss-Ziel (≥ 25 m/s)?",
    },
    briefingSummary:
      "Achtung Baustelle: Der Zug bremst nicht auf 0, sondern nur auf 10 m/s (36 km/h) ab. Berechne die volle Trapez-Fläche!",
    constraintLine:
      "Anschluss-Ziel: mind. 25 m/s (90 km/h) im Durchschnitt über alle 100 s.",
    factChips: [
      { label: "Gesamtzeit", value: "100 s" },
      { label: "Ende (Baustelle)", value: "10 m/s", accent: true },
      { label: "Ziel v̄", value: "≥ 25 m/s", accent: true },
    ],
    optionA: {
      label: "Fahrplan geschafft",
      shortCond: "v̄ ≥ 25 m/s",
      detail: "Anschluss klappt",
      winTitle: "Anschluss sicher gehalten!",
      outcomeText: "Durchschnitt war mindestens 25 m/s.",
    },
    optionB: {
      label: "Verspätung melden",
      shortCond: "v̄ < 25 m/s",
      detail: "Anschluss verpasst",
      winTitle: "Richtig berechnet – Verspätung gemeldet!",
      outcomeText: "Gesamtweg 2300 m ÷ 100 s = 23 m/s (82,8 km/h) < 25 m/s!",
    },
  },
];

export function parseGermanNumber(
  raw: string,
  options?: { allowZero?: boolean; allowNegative?: boolean },
): number | null {
  const allowZero = options?.allowZero ?? false;
  const allowNegative = options?.allowNegative ?? false;
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace("−", "-")
    .replace(/\s+/g, "")
    .replace(/cm\/s$/i, "")
    .replace(/m\/s$/i, "")
    .replace(/meter$/i, "")
    .replace(/sek\.?$/i, "")
    .replace(/sec\.?$/i, "")
    .replace(/cm$/i, "")
    .replace(/s$/i, "")
    .replace(/m$/i, "")
    .replace(",", ".");
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return null;
  if (!allowNegative && num < 0) return null;
  if (!allowZero && num === 0) return null;
  return num;
}

export function formatDe(value: number, maxDecimals = 2): string {
  return value.toLocaleString("de-AT", {
    maximumFractionDigits: maxDecimals,
    minimumFractionDigits: 0,
  });
}

export function formatCountdown(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.floor((clamped - Math.floor(clamped)) * 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}
