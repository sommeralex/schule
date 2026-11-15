"use client";

function graphPath(kind: "cos" | "sin") {
  return Array.from({ length: 201 }, (_, i) => {
    const t = i / 200 * Math.PI * 4;
    const x = 25 + i / 200 * 250;
    const value = kind === "cos" ? Math.cos(t) : Math.sin(t);
    return `${i === 0 ? "M" : "L"}${x},${85 - value * 52}`;
  }).join(" ");
}

export default function SynchronizedProjections({ phase }: { phase: number }) {
  const cos = Math.cos(phase);
  const sin = Math.sin(phase);
  const pointX = 120 + cos * 70;
  const pointY = 120 - sin * 70;
  const currentX = 25 + phase / (Math.PI * 4) * 250;
  const angle = (phase % (Math.PI * 2)) / Math.PI * 180;
  const arc = angle > 0.1 ? `M190 120A70 70 0 ${angle > 180 ? 1 : 0} 0 ${pointX} ${pointY}` : "";

  return (
    <div className="synchronized-projections">
      <div className="projection-heading"><strong>Derselbe Moment – vier Blickrichtungen.</strong><span>Der violette Punkt bewegt sich überall synchron.</span></div>
      <div className="projection-grid">
        <section>
          <span className="projection-title">1 · BLICK ENTLANG DER ZEITACHSE</span>
          <h4>Die Re–Im-Ebene</h4>
          <svg viewBox="0 0 250 230" role="img" aria-label={`Komplexer Einheitskreis: Realteil ${cos.toFixed(2)}, Imaginärteil ${sin.toFixed(2)}; i ist oben markiert`}>
            <defs><marker id="projectionArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#76528c" /></marker></defs>
            <path d="M25 120H220M120 25V210" className="projection-axis" />
            <circle cx="120" cy="120" r="70" className="projection-circle" />
            <path d={arc} className="projection-angle" />
            <path d={`M120 120L${pointX} ${pointY}`} className="projection-vector" markerEnd="url(#projectionArrow)" />
            <path d={`M120 120H${pointX}V${pointY}`} className="projection-components" />
            <circle cx={pointX} cy={pointY} r="7" className="projection-point" />
            <text x="199" y="137" className="projection-special">1</text><text x="112" y="43" className="projection-special i-label">i</text><text x="34" y="137" className="projection-special">−1</text><text x="109" y="205" className="projection-special">−i</text>
            <text x="222" y="112" className="projection-axis-label">Re</text><text x="130" y="24" className="projection-axis-label">Im</text>
            <text x="120" y="222" textAnchor="middle" className="projection-equation">z = {cos.toLocaleString("de-AT", { maximumFractionDigits: 2 })} {sin < 0 ? "−" : "+"} {Math.abs(sin).toLocaleString("de-AT", { maximumFractionDigits: 2 })}i</text>
          </svg>
          <p><strong>i ist genau ein Schritt nach oben:</strong> 1 dreht sich um 90° zu i. Noch einmal 90° ergibt −1. Deshalb ist i² = −1.</p>
        </section>
        <section>
          <span className="projection-title">2 · BLICK VON DER Im-SEITE</span>
          <h4>Nur Zeit + Realteil</h4>
          <svg viewBox="0 0 300 175" role="img" aria-label={`Cosinuswelle als Realteil, aktueller Wert ${cos.toFixed(2)}`}>
            <rect x="25" y="33" width="250" height="52" className="projection-positive-zone" /><rect x="25" y="85" width="250" height="52" className="projection-negative-zone" />
            <path d="M25 85H280M25 22V148" className="projection-axis" /><path d={graphPath("cos")} className="projection-real-wave" />
            <path d={`M${currentX} 25V145`} className="projection-time-line" /><circle cx={currentX} cy={85 - cos * 52} r="7" className="projection-real-point" />
            <text x="275" y="161" textAnchor="end" className="projection-axis-label">Zeit</text><text x="15" y="28" className="projection-axis-label">Re</text><text x="15" y="89" className="projection-axis-label">0</text>
          </svg>
          <div className="projection-live-value">cos(ωt) = <strong>{cos.toLocaleString("de-AT", { maximumFractionDigits: 3 })}</strong></div>
          <p>Von dieser Seite verschwindet die i-Richtung. Übrig bleibt die reelle Cosinuswelle.</p>
        </section>
        <section>
          <span className="projection-title">3 · BLICK VON DER Re-SEITE</span>
          <h4>Nur Zeit + Imaginärteil</h4>
          <svg viewBox="0 0 300 175" role="img" aria-label={`Sinuswelle als Imaginärteil, aktueller Wert ${sin.toFixed(2)}`}>
            <rect x="25" y="33" width="250" height="52" className="projection-positive-zone" /><rect x="25" y="85" width="250" height="52" className="projection-negative-zone" />
            <path d="M25 85H280M25 22V148" className="projection-axis" /><path d={graphPath("sin")} className="projection-imag-wave" />
            <path d={`M${currentX} 25V145`} className="projection-time-line" /><circle cx={currentX} cy={85 - sin * 52} r="7" className="projection-imag-point" />
            <text x="275" y="161" textAnchor="end" className="projection-axis-label">Zeit</text><text x="15" y="28" className="projection-axis-label">Im</text><text x="15" y="89" className="projection-axis-label">0</text>
          </svg>
          <div className="projection-live-value">sin(ωt) = <strong>{sin.toLocaleString("de-AT", { maximumFractionDigits: 3 })}</strong></div>
          <p>Auch diese Werte sind reelle Zahlen. „Imaginärteil“ heißt nur: Dieser Anteil zeigt in der Ebene in i-Richtung.</p>
        </section>
      </div>
      <div className="projection-conclusion"><strong>Die Kernidee:</strong> Die 3D-Spirale ist nichts Geheimnisvolleres als ein Kreis, dessen Zeitverlauf du gleichzeitig von zwei Seiten betrachtest. i markiert die zweite Richtung – und ihre Multiplikation beschreibt die Vierteldrehung.</div>
    </div>
  );
}
