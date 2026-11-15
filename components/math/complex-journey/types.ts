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
      "Merk dir: Minus heißt nicht „wegnehmen“, sondern „entgegengesetzte Richtung“ – genau so löschen sich zwei Schallwellen gegenseitig zu Stille aus.",
  },
  {
    id: 2,
    shortTitle: "2. 1D-Sackgasse",
    title: "Gefangen auf der Linie",
    kicker: "STUFE 2 · DAS GRENZPROBLEM",
    color: "coral",
    ahaSentence:
      "Merk dir: Auf einer 1D-Linie kannst du nur komplett umdrehen (180°), aber nie abbiegen (90°). Für Drehungen brauchst du eine zweite Richtung nach oben.",
  },
  {
    id: 3,
    shortTitle: "3. Der Dreh-Befehl i",
    title: "Ausbruch in die Fläche",
    kicker: "STUFE 3 · GEOMETRIE STATT MYTHOS",
    color: "purple",
    ahaSentence:
      "Merk dir: „Mal i“ ist einfach der Dreh-Befehl „90° nach links drehen“ – zweimal 90° ergibt 180°, also ist i² = −1 völlig logisch.",
  },
  {
    id: 4,
    shortTitle: "4. Alltag & Tech",
    title: "Warum ohne i nichts funkt",
    kicker: "STUFE 4 · WLAN, GAMING & STROM",
    color: "cyan",
    ahaSentence:
      "Merk dir: Ein komplexer Pfeil packt Stärke + Drehung in eine einzige Zahl – so schickt WLAN doppelt so viele Infos pro Welle und Games drehen Figuren in einem Schritt.",
  },
];
