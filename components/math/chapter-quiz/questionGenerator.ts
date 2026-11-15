export type ChapterId =
  | "natuerlich"
  | "ganz"
  | "rational"
  | "reell"
  | "komplex";

export interface GeneratedQuestion {
  id: string;
  tag: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleWithCorrect(
  correct: string,
  wrongs: string[]
): { options: string[]; correctIndex: number } {
  const uniqueWrongs = Array.from(new Set(wrongs.filter((w) => w !== correct))).slice(0, 3);
  const all = [correct, ...uniqueWrongs];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return { options: all, correctIndex: all.indexOf(correct) };
}

// --- Formula-based generators per topic ---

function genNaturalMembership(): GeneratedQuestion {
  const isPos = Math.random() > 0.45;
  const n = isPos ? randInt(1, 49) : pick([0, -randInt(1, 18)]);
  const belongs = n >= 1;
  return {
    id: `nat-mem-${n}`,
    tag: "NATÜRLICHE ZAHLEN (ℕ)",
    prompt: `Gehört die Zahl ${n} zu den natürlichen Zahlen ℕ = { 1, 2, 3, … }?`,
    options: ["Ja, sie gehört zu ℕ", "Nein, sie gehört nicht zu ℕ"],
    correctIndex: belongs ? 0 : 1,
    explanation: belongs
      ? `Richtig! ${n} ist eine positive Zählzahl und liegt in ℕ.`
      : n === 0
        ? `0 gehört erst zu ℕ₀ (natürliche Zahlen mit Null), nicht zum reinen ℕ.`
        : `${n} ist negativ – zum Zählen von Dingen braucht man sie erst bei den ganzen Zahlen ℤ.`,
  };
}

function genNaturalArithmetic(): GeneratedQuestion {
  const a = randInt(4, 15);
  const b = a + randInt(2, 9);
  const diff = a - b;
  const { options, correctIndex } = shuffleWithCorrect(
    `Nein, ${a} − ${b} = ${diff} liegt nicht in ℕ`,
    [
      `Ja, das Ergebnis ${diff} ist natürlich`,
      `Ja, weil ${a} und ${b} beide in ℕ sind`,
      `Das Ergebnis ist 0 und liegt in ℕ`,
    ]
  );
  return {
    id: `nat-arith-${a}-${b}`,
    tag: "NATÜRLICHE ZAHLEN (ℕ)",
    prompt: `Wenn du zwei natürliche Zahlen voneinander abziehst (${a} − ${b}), bleibt das Ergebnis in ℕ?`,
    options,
    correctIndex,
    explanation: `${a} − ${b} = ${diff}. Weil das Ergebnis negativ ist, reicht ℕ hier nicht mehr aus.`,
  };
}

function genNaturalTheory(): GeneratedQuestion {
  return {
    id: "nat-theory-zero",
    tag: "THEORIE · ℕ & NULL",
    prompt: "Warum darf man zwar 0 ÷ 4 rechnen, aber niemals 4 ÷ 0?",
    options: [
      "Weil 0 ÷ 4 = 0 eindeutig ist, aber keine Zahl mal 0 wieder 4 ergibt",
      "Weil 0 keine echte Zahl ist, sondern nur ein Buchstabe",
      "Weil 4 ÷ 0 immer unendlich groß und damit eine natürliche Zahl wäre",
    ],
    correctIndex: 0,
    explanation:
      "Teilen ist die Umkehrung von Malnehmen: Bei 4 ÷ 0 müsste (? · 0 = 4) gelten – das ist unmöglich.",
  };
}

function genIntegerOpposite(): GeneratedQuestion {
  const k = randInt(3, 24);
  const start = Math.random() > 0.5 ? k : -k;
  const opp = -start;
  const { options, correctIndex } = shuffleWithCorrect(`${opp}`, [
    `${start}`,
    `0`,
    `${opp > 0 ? opp + 1 : opp - 1}`,
  ]);
  return {
    id: `int-opp-${start}`,
    tag: "GANZE ZAHLEN (ℤ)",
    prompt: `Welche Zahl ist die Gegenzahl zu ${start} auf dem Zahlenstrahl?`,
    options,
    correctIndex,
    explanation: `${start} und ${opp} haben denselben Abstand (${k}) von der Null, zeigen aber in entgegengesetzte Richtungen.`,
  };
}

function genIntegerDistance(): GeneratedQuestion {
  const a = -randInt(2, 12);
  const b = randInt(2, 14);
  const dist = b - a;
  const { options, correctIndex } = shuffleWithCorrect(`${dist}`, [
    `${b + a}`,
    `${Math.abs(a)}`,
    `${dist - 1}`,
  ]);
  return {
    id: `int-dist-${a}-${b}`,
    tag: "GANZE ZAHLEN (ℤ)",
    prompt: `Wie viele Schritte liegen auf dem Zahlenstrahl zwischen ${a} und +${b}?`,
    options,
    correctIndex,
    explanation: `Von ${a} bis 0 sind es ${Math.abs(a)} Schritte, von 0 bis +${b} noch ${b} Schritte: zusammen ${dist}.`,
  };
}

function genIntegerTheory(): GeneratedQuestion {
  return {
    id: "int-theory-minus",
    tag: "THEORIE · RICHTUNG",
    prompt: "Was bedeutet ein Minuszeichen bei Temperaturen, Schulden oder Schallwellen eigentlich?",
    options: [
      "Eine Richtung bzw. die andere Seite vom Nullpunkt (z. B. Sog statt Schub)",
      "Dass die Zahl gar nicht wirklich existiert",
      "Dass man immer etwas wegnehmen muss, weil die Natur subtrahiert",
    ],
    correctIndex: 0,
    explanation:
      "Minus beschreibt die entgegengesetzte Richtung relativ zu einem festgelegten Nullpunkt.",
  };
}

function genRationalDecimal(): GeneratedQuestion {
  const pairs = [
    { dec: "0,25", frac: "1/4", wrongs: ["1/2", "1/5", "2/5"] },
    { dec: "0,75", frac: "3/4", wrongs: ["3/5", "2/3", "7/5"] },
    { dec: "0,2", frac: "1/5", wrongs: ["1/2", "2/5", "1/20"] },
    { dec: "0,125", frac: "1/8", wrongs: ["1/4", "1/12", "3/8"] },
    { dec: "0,5", frac: "1/2", wrongs: ["1/5", "2/5", "1/4"] },
  ] as const;
  const chosen = pick(pairs);
  const { options, correctIndex } = shuffleWithCorrect(chosen.frac, [...chosen.wrongs]);
  return {
    id: `rat-dec-${chosen.dec}`,
    tag: "RATIONALE ZAHLEN (ℚ)",
    prompt: `Als welcher gekürzte Bruch lässt sich ${chosen.dec} schreiben?`,
    options,
    correctIndex,
    explanation: `${chosen.dec} entspricht exakt dem Bruch ${chosen.frac} und gehört damit zu ℚ.`,
  };
}

function genRationalBetween(): GeneratedQuestion {
  const denom = pick([3, 4, 5, 6]);
  const num = randInt(1, denom - 1);
  const neg = Math.random() > 0.5;
  const expr = `${neg ? "−" : ""}${num}/${denom}`;
  const correct = neg ? "Zwischen −1 und 0" : "Zwischen 0 und +1";
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    neg ? "Zwischen 0 und +1" : "Zwischen −1 und 0",
    "Größer als +2",
    "Genau bei 0",
  ]);
  return {
    id: `rat-bet-${expr}`,
    tag: "RATIONALE ZAHLEN (ℚ)",
    prompt: `Wo liegt der Bruch ${expr} auf dem Zahlenstrahl?`,
    options,
    correctIndex,
    explanation: `Da ${num} kleiner als ${denom} ist, liegt ${expr} ${neg ? "links von 0, aber noch vor −1" : "rechts von 0, aber noch vor +1"}.`,
  };
}

function genRationalTheory(): GeneratedQuestion {
  return {
    id: "rat-theory-dec",
    tag: "THEORIE · ℚ",
    prompt: "Woran erkennst du bei einer Kommazahl sofort, dass sie rational (in ℚ) ist?",
    options: [
      "Sie endet irgendwann (z. B. 0,25) oder wiederholt sich periodisch (z. B. 0,333…)",
      "Sie hat unendlich viele zufällige Nachkommastellen ohne Muster",
      "Sie enthält immer ein Wurzelzeichen",
    ],
    correctIndex: 0,
    explanation:
      "Endliche und periodische Kommazahlen lassen sich immer als Bruch zweier ganzer Zahlen schreiben.",
  };
}

function genRealIrrational(): GeneratedQuestion {
  const squares = [4, 9, 16, 25, 36];
  const nonSquares = [2, 3, 5, 7, 10, 11];
  const isRat = Math.random() > 0.5;
  const n = isRat ? pick(squares) : pick(nonSquares);
  const rootVal = Math.sqrt(n);
  const correct = isRat ? "Rational (und sogar natürlich)" : "Irrational (aber reell)";
  return {
    id: `real-sqrt-${n}`,
    tag: "REELLE & IRRATIONALE ZAHLEN (ℝ)",
    prompt: `Zu welcher Art gehört die Zahl √${n}?`,
    options: [
      "Rational (und sogar natürlich)",
      "Irrational (aber reell)",
      "Komplex (braucht ein i)",
    ],
    correctIndex: isRat ? 0 : 1,
    explanation: isRat
      ? `√${n} = ${rootVal}, weil ${rootVal} · ${rootVal} = ${n}. Sie ist also sogar eine natürliche Zahl!`
      : `√${n} lässt sich nicht als Bruch schreiben (unendliche, nicht-periodische Kommazahl) – sie ist irrational, hat aber einen festen Platz auf dem Strahl in ℝ.`,
  };
}

function genRealTheory(): GeneratedQuestion {
  return {
    id: "real-theory-line",
    tag: "THEORIE · ℝ",
    prompt: "Warum reichen Brüche (ℚ) nicht für alle Längen in der Geometrie?",
    options: [
      "Weil z. B. die Diagonale eines 1×1-Quadrats (√2) nicht als Bruch darstellbar ist",
      "Weil Brüche auf dem Zahlenstrahl nicht zwischen 0 und 1 passen",
      "Weil man Brüche nicht addieren darf",
    ],
    correctIndex: 0,
    explanation:
      "Erst rationale und irrationale Zahlen zusammen (ℝ) schließen alle winzigen Lücken auf dem Zahlenstrahl.",
  };
}

function genComplexPowerI(): GeneratedQuestion {
  const exp = randInt(1, 7);
  const mod = exp % 4;
  const map: Record<number, string> = { 0: "+1", 1: "+i", 2: "−1", 3: "−i" };
  const correct = map[mod];
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    "+1",
    "+i",
    "−1",
    "−i",
  ]);
  return {
    id: `comp-pow-${exp}`,
    tag: "KOMPLEXE ZAHLEN (ℂ)",
    prompt: `Start bei +1, dann ${exp}× um 90° mit i drehen (i^${exp}). Wo landest du?`,
    options,
    correctIndex,
    explanation: `${exp}× um 90° drehen ergibt ${exp * 90}° (Rest ${mod * 90}° nach vollen 360°-Runden) → du landest bei ${correct}.`,
  };
}

function genComplexRotateVec(): GeneratedQuestion {
  const a = randInt(1, 5);
  const b = randInt(1, 5);
  // i * (a + bi) = -b + ai
  const correct = `−${b} + ${a}i`;
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    `${b} − ${a}i`,
    `${a} − ${b}i`,
    `−${a} − ${b}i`,
  ]);
  return {
    id: `comp-rot-${a}-${b}`,
    tag: "KOMPLEXE ZAHLEN (ℂ)",
    prompt: `Wohin dreht sich der Pfeil z = ${a} + ${b}i, wenn du ihn mit i multiplizierst (90° gegen den Uhrzeigersinn)?`,
    options,
    correctIndex,
    explanation: `i · (${a} + ${b}i) = ${a}i + ${b}i² = −${b} + ${a}i. Die x- und y-Richtung tauschen sich und drehen um 90°.`,
  };
}

function genComplexTheory(): GeneratedQuestion {
  return {
    id: "comp-theory-tech",
    tag: "THEORIE · ALLTAG & ℂ",
    prompt: "Warum sind komplexe Zahlen für WLAN, 5G und 3D-Spiele so praktisch?",
    options: [
      "Weil ein einziger komplexer Pfeil Stärke (Länge) und Drehwinkel gleichzeitig speichert",
      "Weil komplexe Zahlen den Akku aufladen",
      "Weil sie negative Zahlen wieder abschaffen",
    ],
    correctIndex: 0,
    explanation:
      "Stärke und Winkel in einer Zahl zu bündeln macht Funkwellen (QAM) und Drehungen (Gaming) extrem schnell berechenbar.",
  };
}

function genCumulativeMix(upTo: ChapterId): GeneratedQuestion {
  const pool: Array<{ expr: string; smallest: string; reason: string }> = [
    { expr: `${randInt(2, 30)}`, smallest: "ℕ (Natürliche Zahlen)", reason: "Eine positive Zählzahl liegt bereits in ℕ." },
    { expr: `−${randInt(2, 20)}`, smallest: "ℤ (Ganze Zahlen)", reason: "Negativ, aber ohne Nachkommastellen → kleinster Raum ist ℤ." },
    { expr: `−${randInt(1, 3)}/${pick([4, 5, 7])}`, smallest: "ℚ (Rationale Zahlen)", reason: "Ein Bruch ganzer Zahlen → liegt in ℚ (aber nicht in ℤ)." },
    { expr: `√${pick([2, 3, 5, 7])}`, smallest: "ℝ (Reelle Zahlen)", reason: "Irrationale Wurzel → erst in ℝ enthalten." },
    { expr: `${randInt(1, 4)} + ${randInt(2, 5)}i`, smallest: "ℂ (Komplexe Zahlen)", reason: "Hat einen Imaginärteil mit i → braucht ℂ." },
  ];

  const maxIdx =
    upTo === "natuerlich"
      ? 0
      : upTo === "ganz"
        ? 1
        : upTo === "rational"
          ? 2
          : upTo === "reell"
            ? 3
            : 4;

  const chosen = pool[randInt(0, maxIdx)];
  const allSets = [
    "ℕ (Natürliche Zahlen)",
    "ℤ (Ganze Zahlen)",
    "ℚ (Rationale Zahlen)",
    "ℝ (Reelle Zahlen)",
    "ℂ (Komplexe Zahlen)",
  ];
  const { options, correctIndex } = shuffleWithCorrect(
    chosen.smallest,
    allSets.filter((s) => s !== chosen.smallest)
  );

  return {
    id: `mix-${upTo}-${chosen.expr}`,
    tag: "AUFBAUEND GEMISCHT",
    prompt: `In welchen kleinsten Zahlenraum passt die Zahl ${chosen.expr} zuerst?`,
    options,
    correctIndex,
    explanation: chosen.reason,
  };
}

export function generateChapterQuiz(chapter: ChapterId): GeneratedQuestion[] {
  switch (chapter) {
    case "natuerlich":
      return [genNaturalMembership(), genNaturalArithmetic(), genNaturalTheory()];
    case "ganz":
      return [
        genIntegerOpposite(),
        genIntegerDistance(),
        genIntegerTheory(),
        genNaturalMembership(),
      ];
    case "rational":
      return [
        genRationalDecimal(),
        genRationalBetween(),
        genRationalTheory(),
        genCumulativeMix("rational"),
      ];
    case "reell":
      return [
        genRealIrrational(),
        genRealTheory(),
        genRationalDecimal(),
        genCumulativeMix("reell"),
      ];
    case "komplex":
      return [
        genComplexPowerI(),
        genComplexRotateVec(),
        genComplexTheory(),
        genRealIrrational(),
        genCumulativeMix("komplex"),
      ];
  }
}
