"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Pause, Play } from "lucide-react";

const dancers = [
  { symbol: "−3", name: "minus drei", className: "dancer-minus", fact: "−3 tanzt auf der anderen Seite der Null – drei Schritte nach links." },
  { symbol: "½", name: "ein Halb", className: "dancer-half", fact: "½ macht aus einem Ganzen zwei faire Hälften. Teilen hat auch Groove." },
  { symbol: "π", name: "Pi", className: "dancer-pi", fact: "π dreht sich bei jedem Kreis: Umfang geteilt durch Durchmesser." },
  { symbol: "√2", name: "Wurzel zwei", className: "dancer-root", fact: "√2 misst die Diagonale im Einheitsquadrat – exakt, aber nicht als Bruch." },
  { symbol: "i", name: "i", className: "dancer-i", fact: "i bringt die Drehung in die Runde: Jede Multiplikation dreht um 90°." },
];

export default function NumberDisco() {
  const [playing, setPlaying] = useState(true);
  const [active, setActive] = useState("π");
  const current = dancers.find((dancer) => dancer.symbol === active)!;

  return (
    <div className={`number-disco ${playing ? "is-playing" : "is-paused"}`}>
      <div className="disco-top"><span><i /> ZAHLENDISCO</span><button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Zahlendisco pausieren" : "Zahlendisco starten"}>{playing ? <Pause size={13} /> : <Play size={13} />}{playing ? "Pause" : "Tanzen"}</button></div>
      <div className="disco-scene">
        <div className="spotlight spot-one" /><div className="spotlight spot-two" /><div className="spotlight spot-three" />
        <div className="disco-wire" /><div className="disco-ball"><span>0</span><small>DER NULLPUNKT</small></div>
        {dancers.map((dancer, index) => <button key={dancer.symbol} type="button" className={`dancer ${dancer.className} ${active === dancer.symbol ? "active" : ""}`} style={{ "--dance-delay": `${index * -0.37}s` } as React.CSSProperties} onClick={() => setActive(dancer.symbol)} aria-label={`${dancer.name}: Besonderheit anzeigen`} aria-pressed={active === dancer.symbol}><span>{dancer.symbol}</span></button>)}
        <div className="dance-floor" aria-hidden="true" />
        <div className="disco-beat beat-one" aria-hidden="true">♪</div><div className="disco-beat beat-two" aria-hidden="true">♫</div>
      </div>
      <div className="disco-fact" aria-live="polite"><strong>{current.symbol}</strong><p>{current.fact}</p></div>
      <Link href="/mathematik/zahlenraeume" className="disco-link"><span>Entdecke, warum jede Zahl hereingeholt wurde</span><ArrowUpRight size={21} /></Link>
    </div>
  );
}
