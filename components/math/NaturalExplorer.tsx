"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

export default function NaturalExplorer() {
  const [count, setCount] = useState(5);
  const [withZero, setWithZero] = useState(true);

  return (
    <div className="lab natural-lab">
      <div className="lab-heading"><span className="lab-tag">AUSPROBIEREN</span><span>Wie viele Kisten stehen im Lager?</span></div>
      <div className="natural-stage">
        <div className={`crate-grid ${count === 0 ? "is-empty" : ""}`} aria-label={`${count} Kisten`}>
          {count === 0 ? <div className="empty-message"><span>0</span><p>Leer.<br />Aber nicht unwichtig!</p></div> : Array.from({ length: count }, (_, i) => <div className="crate" key={i}><span>{i + 1}</span></div>)}
        </div>
        <div className="natural-readout"><span>Anzahl</span><strong>{count}</strong><p>{count === 0 ? "Die Null zeigt: Es ist keine einzige da." : count === 1 ? "Eine einzelne Kiste." : `${count} Kisten – eine natürliche Anzahl.`}</p></div>
      </div>
      <div className="lab-controls split-controls">
        <div className="stepper"><button type="button" onClick={() => setCount(Math.max(0, count - 1))} disabled={count === 0} aria-label="Eine Kiste wegnehmen"><Minus size={17} /></button><span>Kisten verändern</span><button type="button" onClick={() => setCount(Math.min(12, count + 1))} disabled={count === 12} aria-label="Eine Kiste hinzufügen"><Plus size={17} /></button></div>
        <label className="toggle-label"><input type="checkbox" checked={withZero} onChange={(e) => setWithZero(e.target.checked)} /><span className="toggle-track" /><span>Null mit dabei</span></label>
      </div>
      <div className="lab-formula"><span>{withZero ? "ℕ₀" : "ℕ"} = {withZero ? "{ 0, 1, 2, 3, … }" : "{ 1, 2, 3, … }"}</span><small>Die kleine 0 zeigt: Die Null gehört dazu. Manche Bücher schreiben dafür auch ℕ und verwenden ℕ* ohne Null.</small></div>
    </div>
  );
}
