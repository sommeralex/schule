export interface FinalQuestion {
  id: string;
  category: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const SET_OPTIONS = [
  "ℕ oder ℕ₀",
  "ℤ, aber nicht natürlich",
  "ℚ, aber nicht ganzzahlig",
  "Irrational, also in ℝ \\ ℚ",
  "ℂ mit einem Imaginärteil",
  "Der Ausdruck ist nicht definiert",
];

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function choices(correct: string, wrong: string[], count = 4) {
  const options = shuffle([correct, ...Array.from(new Set(wrong.filter((item) => item !== correct))).slice(0, count - 1)]);
  return { options, correctIndex: options.indexOf(correct) };
}

function setChoices(correct: string) {
  return choices(correct, SET_OPTIONS.filter((item) => item !== correct));
}

function yesNo(correct: "Ja" | "Nein") {
  return { options: ["Ja", "Nein"], correctIndex: correct === "Ja" ? 0 : 1 };
}

function sqrtAlways(): FinalQuestion {
  return {
    id: "sqrt-positive-integer-always",
    category: "WURZELN · AUSSAGE PRÜFEN",
    prompt: "Gilt: Wenn a ∈ ℤ und a > 0, dann ist √a stets irrational?",
    ...yesNo("Nein"),
    explanation: "Nein. Ein Gegenbeispiel genügt: Für a = 9 gilt √9 = 3 ∈ ℕ. Wenn a dagegen eine nichtquadratische positive ganze Zahl wie 2 oder 3 ist, ist √a irrational. Die Voraussetzung a ∈ ℤ allein entscheidet also nicht zugunsten von „irrational“.",
  };
}

function negativeExponentGeneral(): FinalQuestion {
  const exponent = pick([-1, -2, -3]);
  const power = exponent === -1 ? "a⁻¹" : exponent === -2 ? "a⁻²" : "a⁻³";
  const reciprocal = exponent === -1 ? "1/a" : exponent === -2 ? "1/a²" : "1/a³";
  return {
    id: `negative-exponent-general-${exponent}`,
    category: "NEGATIVE EXPONENTEN",
    prompt: `Sei a ∈ ℤ und a ≠ 0. In welcher Zahlenmenge liegt ${power} auf jeden Fall stets?`,
    ...choices("ℚ (immer rational)", ["ℤ, aber nicht natürlich", "Irrational, also in ℝ \\ ℚ", "ℂ mit einem Imaginärteil"]),
    explanation: `${power} = ${reciprocal}. Weil a eine ganze Zahl ungleich 0 ist, steht im Nenner eine ganze Zahl ungleich 0. Damit ist das Ergebnis immer rational. Bei a = 1 oder −1 kann es zusätzlich ganzzahlig sein; die Aussage gilt für alle erlaubten a gemeinsam in ℚ.`,
  };
}

function cubeRootSpecific(): FinalQuestion {
  const n = pick([-64, -27, -8, -1, 1, 8, 27, 64, 2, 3, 5, 7, 12, 20]);
  const cube = Math.cbrt(n);
  const perfect = Number.isInteger(cube);
  const correct = perfect ? (cube > 0 ? "ℕ oder ℕ₀" : "ℤ, aber nicht natürlich") : "Irrational, also in ℝ \\ ℚ";
  return {
    id: `cube-root-${n}`,
    category: "DRITTE WURZELN",
    prompt: `Welche kleinste passende Kategorie beschreibt ∛(${n})?`,
    ...setChoices(correct),
    explanation: perfect
      ? `∛(${n}) = ${cube}, denn (${cube})³ = ${n}. Das Ergebnis ist ${cube > 0 ? "eine natürliche Zahl" : "eine ganze Zahl"}. Auch aus negativen Zahlen kann man im Reellen eine dritte Wurzel ziehen.`
      : `${n} ist keine Kubikzahl. Die dritte Wurzel aus einer ganzen Zahl, die kein vollständiger Kubus ist, ist irrational. Sie liegt aber auf dem reellen Zahlenstrahl.`,
  };
}

function squareRootSpecific(): FinalQuestion {
  const square = Math.random() < 0.5;
  const n = square ? pick([1, 4, 9, 16, 25, 36, 49, 64, 81, 100]) : pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13]);
  const root = Math.sqrt(n);
  const correct = square ? "ℕ oder ℕ₀" : "Irrational, also in ℝ \\ ℚ";
  return {
    id: `square-root-specific-${n}`,
    category: "QUADRATWURZELN",
    prompt: `Zu welcher kleinsten Kategorie gehört √${n}?`,
    ...setChoices(correct),
    explanation: square
      ? `√${n} = ${root}, denn ${root}² = ${n}. Die Wurzel ist also natürlich und damit auch ganzzahlig, rational, reell und komplex.`
      : `${n} ist keine Quadratzahl. Deshalb ist √${n} irrational: Die Kommazahl endet nicht und wird nicht periodisch. Trotzdem ist sie eine reelle Zahl.`,
  };
}

function negativeExponentSpecific(): FinalQuestion {
  const a = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]);
  const exponent = pick([-1, -2]);
  const denominator = exponent === -1 ? a : a * a;
  const sign = denominator < 0 ? "−" : "";
  const absDenominator = Math.abs(denominator);
  const result = `${sign}1/${absDenominator}`;
  const power = exponent === -1 ? `(${a})⁻¹` : `(${a})⁻²`;
  return {
    id: `negative-exponent-specific-${a}-${exponent}`,
    category: "NEGATIVE EXPONENTEN",
    prompt: `Welche Aussage über ${power} ist richtig?`,
    ...setChoices("ℚ, aber nicht ganzzahlig"),
    explanation: `${power} = ${result}. Ein negativer Exponent bedeutet „Kehrwert“, nicht „negatives Ergebnis“. ${result} ist ein Bruch ganzer Zahlen und daher rational. Hier ist das Ergebnis nicht ganzzahlig.`,
  };
}

function negativeRadicand(): FinalQuestion {
  const n = -pick([2, 4, 9, 16, 25]);
  const magnitude = Math.sqrt(-n);
  const result = Number.isInteger(magnitude) ? `${magnitude}i` : `√${-n} · i`;
  return {
    id: `negative-radicand-${n}`,
    category: "WURZELN · ℝ ODER ℂ?",
    prompt: `Wie muss man √(${n}) einordnen, wenn auch komplexe Zahlen erlaubt sind?`,
    ...setChoices("ℂ mit einem Imaginärteil"),
    explanation: `Keine reelle Zahl ergibt quadriert ${n}. Mit i² = −1 erhält man √(${n}) = ${result}. Der Imaginärteil ist nicht 0; deshalb liegt das Ergebnis in ℂ, aber nicht in ℝ.`,
  };
}

function cubeRootAlways(): FinalQuestion {
  return {
    id: "cube-root-always",
    category: "DRITTE WURZELN · AUSSAGE",
    prompt: "Gilt: Wenn a ∈ ℤ, dann ist ∛a stets irrational?",
    ...yesNo("Nein"),
    explanation: "Nein. Zum Beispiel ist ∛27 = 3 und ∛(−8) = −2. Nur wenn a keine Kubikzahl ist, wird die dritte Wurzel irrational. Im Gegensatz zur Quadratwurzel ist ∛a auch für negative reelle a reell definiert.",
  };
}

function rootProduct(): FinalQuestion {
  const n = pick([2, 3, 5, 6, 7, 10]);
  return {
    id: `root-product-${n}`,
    category: "WURZELN VERRECHNEN",
    prompt: `Was ergibt √${n} · √${n}, und welche Kategorie hat das Ergebnis?`,
    ...setChoices("ℕ oder ℕ₀"),
    explanation: `√${n} · √${n} = (√${n})² = ${n}. Obwohl √${n} allein irrational ist, ist das Produkt die natürliche Zahl ${n}. Die Herkunft eines Terms bleibt nicht automatisch erhalten, wenn man weiterrechnet.`,
  };
}

function terminatingDecimal(): FinalQuestion {
  const [a, b] = pick([[3, 8], [7, 20], [1, 4], [9, 25], [3, 5], [11, 40]] as const);
  const decimal = (a / b).toString().replace(".", ",");
  return {
    id: `terminating-${a}-${b}`,
    category: "BRUCH → KOMMZAHL",
    prompt: `Was geschieht mit der Dezimaldarstellung von ${a}/${b}?`,
    ...choices("Sie endet", ["Sie wird periodisch", "Sie ist unendlich und nichtperiodisch", "Man kann daraus keine Dezimalzahl machen"], 3),
    explanation: `${a}/${b} = ${decimal}. Nach dem Kürzen enthält der Nenner ${b} nur die Primfaktoren 2 und/oder 5. Deshalb lässt er sich zu einer Zehnerpotenz ergänzen und die Dezimaldarstellung endet.`,
  };
}

function periodicDecimal(): FinalQuestion {
  const [a, b] = pick([[1, 3], [2, 3], [1, 6], [5, 6], [1, 7], [2, 9], [4, 11]] as const);
  return {
    id: `periodic-${a}-${b}`,
    category: "BRUCH → PERIODE",
    prompt: `Welche Aussage über die Dezimaldarstellung von ${a}/${b} stimmt?`,
    ...choices("Sie ist unendlich und periodisch", ["Sie endet", "Sie ist unendlich und nichtperiodisch", "Sie ist deshalb irrational"], 3),
    explanation: `Beim Teilen durch ${b} gibt es nur endlich viele mögliche Reste. Sobald sich ein Rest wiederholt, wiederholen sich auch die Ziffern. Weil ${b} nach dem Kürzen noch andere Primfaktoren als 2 und 5 enthält, endet die Darstellung nicht. Der Bruch bleibt natürlich rational.`,
  };
}

function repeatingToFraction(): FinalQuestion {
  const digit = pick([1, 2, 3, 4, 5, 6, 7, 8]);
  const correct = `${digit}/9`;
  return {
    id: `repeating-fraction-${digit}`,
    category: "PERIODE → BRUCH",
    prompt: `Welcher Bruch beschreibt 0,${digit}${digit}${digit}… mit sich wiederholender Ziffer ${digit}?`,
    ...choices(correct, [`${digit}/10`, `${digit}/90`, `1/${digit}`]),
    explanation: `Setze x = 0,${digit}${digit}${digit}… . Dann ist 10x = ${digit},${digit}${digit}${digit}… . Subtrahieren ergibt 10x − x = ${digit}, also 9x = ${digit} und x = ${correct}. Die unendliche Periode verschwindet durch diesen Trick.`,
  };
}

function nonPeriodicDecimal(): FinalQuestion {
  return {
    id: "non-periodic-pattern",
    category: "IRRATIONAL ERKENNEN",
    prompt: "Die Zahl 0,101001000100001… setzt das Muster mit jeweils einer zusätzlichen Null fort. Ist sie rational?",
    ...yesNo("Nein"),
    explanation: "Nein. Die Zahl endet nicht und besitzt keine sich wiederholende Periode: Die Blöcke aus Nullen werden immer länger. Deshalb kann sie kein Bruch ganzer Zahlen sein. Ein erkennbares Muster allein bedeutet übrigens nicht automatisch eine Periode.",
  };
}

function rationalPlusIrrational(): FinalQuestion {
  const n = pick([2, 3, 5, 7]);
  const a = pick([1, 2, 3, 4]);
  return {
    id: `rational-plus-irrational-${n}-${a}`,
    category: "RATIONAL + IRRATIONAL",
    prompt: `Welche Kategorie hat ${a} + √${n}?`,
    ...setChoices("Irrational, also in ℝ \\ ℚ"),
    explanation: `${a} + √${n} ist irrational. Wäre die Summe rational, müsste auch (√${n}) = (Summe) − ${a} rational sein. Das wäre ein Widerspruch. Die Zahl bleibt natürlich reell.`,
  };
}

function irrationalClosure(): FinalQuestion {
  return {
    id: "irrational-addition-closure",
    category: "AUSSAGE · IRRATIONALE ZAHLEN",
    prompt: "Ist die Summe zweier irrationaler Zahlen stets wieder irrational?",
    ...yesNo("Nein"),
    explanation: "Nein. Gegenbeispiel: √2 + (1 − √2) = 1. Beide Ausgangszahlen sind irrational, ihre Summe ist aber natürlich. Man muss also das konkrete Ergebnis betrachten, nicht nur die einzelnen Terme.",
  };
}

function zeroNegativeExponent(): FinalQuestion {
  const exponent = pick([-1, -2]);
  return {
    id: `zero-negative-${exponent}`,
    category: "NICHT DEFINIERT",
    prompt: `Was ist 0${exponent === -1 ? "⁻¹" : "⁻²"}?`,
    ...setChoices("Der Ausdruck ist nicht definiert"),
    explanation: `0${exponent === -1 ? "⁻¹" : "⁻²"} würde einen Kehrwert mit 0 im Nenner verlangen${exponent === -2 ? ": 1/0² = 1/0" : ": 1/0"}. Division durch 0 ist nicht definiert. Ein negativer Exponent macht aus 0 nicht plötzlich eine brauchbare Zahl.`,
  };
}

function squareInteger(): FinalQuestion {
  const a = -pick([2, 3, 4, 5, 6, 7]);
  return {
    id: `square-integer-${a}`,
    category: "QUADRATEN · VORZEICHEN",
    prompt: `Zu welcher kleinsten Kategorie gehört (${a})²?`,
    ...setChoices("ℕ oder ℕ₀"),
    explanation: `(${a})² = ${a * a}. Ein Quadrat ist nie negativ. Da ${a * a} positiv und ganzzahlig ist, liegt es sogar in ℕ.`,
  };
}

function rootOfSquare(): FinalQuestion {
  return {
    id: "root-of-square-absolute",
    category: "WURZELN · BETRAG",
    prompt: "Sei a ∈ ℤ. Welche Aussage über √(a²) ist immer richtig?",
    ...choices("√(a²) = |a| ∈ ℕ₀", ["√(a²) = a, auch wenn a negativ ist", "Das Ergebnis ist stets irrational", "Für negative a ist die Wurzel nicht definiert"]),
    explanation: "Die Quadratwurzel liefert den nichtnegativen Wert. Für a = −3 ist √(a²) = √9 = 3 = |−3|, nicht −3. Deshalb gilt √(a²) = |a|.",
  };
}

function powerOfI(): FinalQuestion {
  const exponent = pick([2, 3, 4, 5, 6, 7, 8, 9]);
  const remainder = exponent % 4;
  const result = remainder === 0 ? 1 : remainder === 1 ? "i" : remainder === 2 ? -1 : "−i";
  const category = result === 1 ? "ℕ oder ℕ₀" : result === -1 ? "ℤ, aber nicht natürlich" : "ℂ mit einem Imaginärteil";
  return {
    id: `power-i-${exponent}`,
    category: "i-POTENZEN",
    prompt: `Welchen Wert und welche kleinste Kategorie hat i^${exponent}?`,
    ...setChoices(category),
    explanation: `Die Potenzen wiederholen sich im Viererzyklus i, −1, −i, 1. Weil i^${exponent} nach vollen Viererrunden den Rest ${remainder} hat, gilt i^${exponent} = ${result}. Damit ist die passende Kategorie ${category}.`,
  };
}

function imaginaryMultiple(): FinalQuestion {
  const a = pick([-4, -2, 2, 3, 5]);
  return {
    id: `imaginary-multiple-${a}`,
    category: "REELL · IMAGINÄR",
    prompt: `Sei a = ${a}. Zu welcher Kategorie gehört i · a?`,
    ...setChoices("ℂ mit einem Imaginärteil"),
    explanation: `i · ${a} = ${a}i. Diese Zahl hat Realteil 0 und Imaginärteil ${a}. Da ${a} ≠ 0, liegt sie auf der imaginären Achse, aber nicht auf dem reellen Zahlenstrahl.`,
  };
}

function absoluteNegative(): FinalQuestion {
  const a = -pick([2, 3, 5, 7, 11, 13]);
  return {
    id: `absolute-negative-${a}`,
    category: "BETRAG · VORZEICHEN",
    prompt: `Welche kleinste Kategorie hat |${a}|?`,
    ...setChoices("ℕ oder ℕ₀"),
    explanation: `|${a}| = ${-a}. Der Betrag beschreibt den Abstand von 0 und ist hier eine positive natürliche Zahl.`,
  };
}

function integerQuotient(): FinalQuestion {
  const a = pick([2, 3, 4, 5, 7, 8]);
  const b = a * pick([2, 3, 4]);
  return {
    id: `integer-quotient-${a}-${b}`,
    category: "BRÜCHE KÜRZEN",
    prompt: `Welche kleinste Kategorie hat ${b}/${a}?`,
    ...setChoices("ℕ oder ℕ₀"),
    explanation: `${b}/${a} = ${b / a}. Ein Bruch muss nicht „unecht“ oder nicht ganzzahlig sein: Nach dem Kürzen kann eine natürliche Zahl entstehen.`,
  };
}

function rationalSum(): FinalQuestion {
  const [a, b, c, d] = pick([[1, 2, 1, 4], [1, 3, 1, 6], [2, 5, 1, 10], [1, 4, 1, 12]] as const);
  const numerator = a * d + c * b;
  const denominator = b * d;
  const divisor = gcd(numerator, denominator);
  const reduced = `${numerator / divisor}/${denominator / divisor}`;
  return {
    id: `rational-sum-${a}-${b}-${c}-${d}`,
    category: "BRÜCHE ADDIEREN",
    prompt: `Welche Kategorie hat ${a}/${b} + ${c}/${d}?`,
    ...setChoices("ℚ, aber nicht ganzzahlig"),
    explanation: `Gleichnamig machen ergibt ${a}/${b} + ${c}/${d} = ${numerator}/${denominator} = ${reduced}. Das Ergebnis ist ein Bruch ganzer Zahlen und daher rational; hier ist es nicht ganzzahlig.`,
  };
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

const CORE_GENERATORS = [sqrtAlways, negativeExponentGeneral, cubeRootSpecific];
const EXTRA_GENERATORS = [
  squareRootSpecific,
  negativeExponentSpecific,
  negativeRadicand,
  cubeRootAlways,
  rootProduct,
  terminatingDecimal,
  periodicDecimal,
  repeatingToFraction,
  nonPeriodicDecimal,
  rationalPlusIrrational,
  irrationalClosure,
  zeroNegativeExponent,
  squareInteger,
  rootOfSquare,
  powerOfI,
  imaginaryMultiple,
  absoluteNegative,
  integerQuotient,
  rationalSum,
];

export function generateFinalTest(length = 12): FinalQuestion[] {
  const core = CORE_GENERATORS.map((generator) => generator());
  const extras = shuffle(EXTRA_GENERATORS).slice(0, Math.max(0, length - core.length)).map((generator) => generator());
  return shuffle([...core, ...extras]).slice(0, length);
}
