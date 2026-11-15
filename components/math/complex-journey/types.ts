export interface StageMeta {
  id: number;
  shortTitle: string;
  title: string;
  kicker: string;
  color: "mint" | "coral" | "purple" | "cyan";
  ahaSentence: string;
}

export const COMPLEX_STAGES: StageMeta[] = [
  {
    id: 1,
    shortTitle: "1. Warum Minus?",
    title: "Die „Nur-Plus“-Falle",
    kicker: "STUFE 1 · SCHALL & RICHTUNG",
    color: "mint",
    ahaSentence:
      "Das Minuszeichen ist keine Rechenoperation von außen – es ist eine Richtungseigenschaft: hoch vs. runter, Schub vs. Sog.",
  },
  {
    id: 2,
    shortTitle: "2. 1D-Sackgasse",
    title: "Gefangen auf der Linie",
    kicker: "STUFE 2 · DAS GRENZPROBLEM",
    color: "coral",
    ahaSentence:
      "Auf einer Linie kann man nur hart umkehren (180°), aber niemals sanft abbiegen (90°). Dafür brauchen wir eine zweite Dimension.",
  },
  {
    id: 3,
    shortTitle: "3. Der Dreh-Befehl i",
    title: "Ausbruch in die Fläche",
    kicker: "STUFE 3 · GEOMETRIE STATT MYTHOS",
    color: "purple",
    ahaSentence:
      "Jede komplexe Zahl ist ein Pfeil mit Stärke (Länge) und Richtung (Winkel) – und „mal i“ dreht ihn einfach um 90°.",
  },
  {
    id: 4,
    shortTitle: "4. Alltag & Tech",
    title: "Warum ohne i nichts funkt",
    kicker: "STUFE 4 · WLAN, GAMING & STROM",
    color: "cyan",
    ahaSentence:
      "Weil ein einziger komplexer Pfeil Stärke und Winkel gleichzeitig speichert, steuert er unser WLAN, unsere Games und unser Stromnetz.",
  },
];
