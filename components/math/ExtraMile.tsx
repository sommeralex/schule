"use client";

import { useState } from "react";
import { Box, Infinity as InfinityIcon, ScanSearch } from "lucide-react";

export default function ExtraMile() {
  const [tab, setTab] = useState<"transcendent" | "quaternion">("transcendent");
  const [angle, setAngle] = useState(35);

  return (
    <div className="extra-mile">
      <div className="extra-tabs" role="tablist" aria-label="Extra-Thema wählen"><button type="button" role="tab" aria-selected={tab === "transcendent"} onClick={() => setTab("transcendent")}><ScanSearch size={17} /> Transzendente Zahlen</button><button type="button" role="tab" aria-selected={tab === "quaternion"} onClick={() => setTab("quaternion")}><Box size={17} /> Quaternionen</button></div>
      {tab === "transcendent" ? <div className="extra-panel">
        <div className="extra-definition"><span>KEIN NEUER ZAHLENRAUM, SONDERN EIN ZAHLENTYP</span><h3>Welche Zahlen lösen eine gebaute Gleichung?</h3><p>Eine Zahl heißt <strong>algebraisch</strong>, wenn sie Lösung einer Gleichung mit ganzzahligen Koeffizienten ist, etwa x² − 2 = 0. Eine <strong>transzendente</strong> Zahl „übersteigt“ diese Möglichkeit: Keine solche Gleichung – egal wie lang – hat sie als Lösung.</p></div>
        <div className="algebra-test">
          <div><span className="algebra-number">√2</span><strong>algebraisch + irrational</strong><code>x² − 2 = 0</code><p>Die unendlichen Nachkommastellen machen sie irrational. Dass sie diese Gleichung löst, macht sie algebraisch.</p></div>
          <div><span className="algebra-number">φ</span><strong>algebraisch + irrational</strong><code>x² − x − 1 = 0</code><p>Auch der goldene Schnitt hat eine einfache Gleichung und ist deshalb nicht transzendent.</p></div>
          <div className="transcendent-card"><span className="algebra-number">π und e</span><strong>transzendent</strong><code>keine solche Gleichung</code><p>Sie sind irrational und entziehen sich zusätzlich jeder polynomialen Gleichung mit ganzzahligen Koeffizienten.</p></div>
        </div>
        <div className="extra-warning"><InfinityIcon size={19} /><p><strong>Achtung:</strong> „Unendlich viele Nachkommastellen“ allein reicht nicht als Definition. Auch 1/3 = 0,333… hat unendlich viele, ist aber rational und algebraisch. Transzendent zu sein ist eine viel stärkere Eigenschaft.</p></div>
      </div> : <div className="extra-panel quaternion-panel">
        <div className="quaternion-copy"><span>NACH ℂ: VIER ZAHLENRICHTUNGEN</span><h3>ℍ – Zahlen, die Objekte im Raum drehen</h3><p>Quaternionen haben die Form <strong>a + bi + cj + dk</strong>. Neben i gibt es j und k. Sie werden in Computerspielen, Robotik und Drohnen verwendet, um 3D-Drehungen stabil zu berechnen.</p><div className="quaternion-rules"><span>i² = j² = k² = −1</span><span>i·j = k</span><span>j·i = −k</span></div><p><strong>Überraschend:</strong> Hier gilt nicht immer a·b = b·a. Die Reihenfolge der Drehungen zählt – genau wie beim Würfel nebenan.</p><label>Drehung um die Hochachse: <b>{angle}°</b><input type="range" min="-180" max="180" value={angle} onChange={(event) => setAngle(Number(event.target.value))} /></label></div>
        <div className="cube-scene" aria-label={`3D-Würfel um ${angle} Grad gedreht`}><div className="cube" style={{ transform: `rotateX(-22deg) rotateY(${angle}deg)` }}><div className="cube-face front">i</div><div className="cube-face back">−i</div><div className="cube-face right">j</div><div className="cube-face left">−j</div><div className="cube-face top">k</div><div className="cube-face bottom">−k</div></div><span>ℂ liegt in ℍ, aber ℍ hat neue Rechenregeln.</span></div>
      </div>}
    </div>
  );
}
