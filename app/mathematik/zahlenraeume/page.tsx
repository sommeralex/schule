import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, Boxes, CircleHelp, Clock3, Compass, Lightbulb, Music2, Snowflake, Sparkles, Waves } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import NaturalExplorer from "@/components/math/NaturalExplorer";
import IntegerExplorer from "@/components/math/IntegerExplorer";
import FractionLab from "@/components/math/FractionLab";
import RealExplorer from "@/components/math/RealExplorer";
import RootJourney from "@/components/math/RootJourney";
import IrrationalZoomLab from "@/components/math/IrrationalZoomLab";
import ComplexJourneyModule from "@/components/math/complex-journey/ComplexJourneyModule";
import ChapterQuiz from "@/components/math/chapter-quiz/ChapterQuiz";
import ZahlenraeumeTracker from "@/components/math/ZahlenraeumeTracker";
import ZahlenraeumeSidebar from "@/components/math/ZahlenraeumeSidebar";
import SpecialNumbers from "@/components/math/SpecialNumbers";
import ExtraMile from "@/components/math/ExtraMile";
import SetExplorer from "@/components/math/SetExplorer";
import FinalTest from "@/components/math/final-test/FinalTest";
import "./zahlenraeume.css";

export const metadata: Metadata = {
  title: "Zahlenräume entdecken",
  description: "Interaktive Entdeckertour durch natürliche, ganze, rationale, reelle und komplexe Zahlen für die 1. Klasse Gymnasium.",
};

const stations = [
  { id: "natuerlich", symbol: "ℕ", name: "Natürliche Zahlen", color: "mint" },
  { id: "ganz", symbol: "ℤ", name: "Ganze Zahlen", color: "blue" },
  { id: "rational", symbol: "ℚ", name: "Rationale Zahlen", color: "yellow" },
  { id: "irrational", symbol: "ℝ\\ℚ", name: "Irrationale Zahlen", color: "coral" },
  { id: "reell", symbol: "ℝ", name: "Reelle Zahlen", color: "coral" },
  { id: "komplex", symbol: "ℂ", name: "Komplexe Zahlen", color: "purple" },
];

export default function NumberSpacesPage() {
  return (
    <>
      <SiteHeader />
      <main className="math-page">
        <section className="math-hero">
          <div className="shell math-hero-inner">
            <div className="math-hero-copy">
              <Link href="/#themen" className="back-link"><ArrowLeft size={16} /> Alle Themen</Link>
              <div className="math-label"><Compass size={15} /> MATHEMATIK · ENTDECKERTOUR</div>
              <h1>Ein Universum<br />aus <span>Zahlen.</span></h1>
              <p>Vom Zählen bis zu unsichtbaren Wellen: Finde heraus, warum Menschen immer neue Zahlen erfunden haben – und was du damit über die Welt entdecken kannst.</p>
              <div className="math-hero-meta"><span><Clock3 size={16} /> ca. 35 Minuten</span><span><Sparkles size={16} /> 5 interaktive Stationen</span><span>1. Klasse Gymnasium</span></div>
              <a className="button button-coral" href="#einleitung">Reise beginnen <ArrowDown size={18} /></a>
            </div>
            <div className="number-universe" aria-label="Die Zahlenräume ℕ, ℤ, ℚ, ℝ und ℂ als ineinander liegende Bereiche">
              <div className="universe-top"><span>DAS ZAHLEN-UNIVERSUM</span><span>01 — 05</span></div>
              <div className="universe-rings" aria-hidden="true">
                <div className="universe-ring ring-c"><span className="ring-label">ℂ</span><div className="universe-ring ring-r"><span className="ring-label">ℝ</span><div className="universe-ring ring-q"><span className="ring-label">ℚ</span><div className="universe-ring ring-z"><span className="ring-label">ℤ</span><div className="universe-ring ring-n"><span>ℕ</span></div></div></div></div></div>
                <i className="universe-star star-one">−7</i><i className="universe-star star-two">¾</i><i className="universe-star star-three">π</i><i className="universe-star star-four">2i</i>
              </div>
              <p>Jeder neue Raum löst ein Problem,<br />das vorher unlösbar schien.</p>
            </div>
          </div>
        </section>

        <ZahlenraeumeTracker stations={stations} />

        <div className="shell math-content-layout">
          <ZahlenraeumeSidebar stations={stations} />

          <div className="math-article">
            <section className="math-intro" id="einleitung">
              <span className="section-kicker">BEVOR WIR LOSLEGEN</span>
              <h2>Zahlen sind Werkzeuge.<br />Kein Werkzeug kann alles.</h2>
              <p className="article-lead">Stell dir vor, du hast nur einen Hammer. Dann ist jede Schraube ein Problem. Mit Zahlen ist es ähnlich: Immer wenn eine wichtige Frage keine Antwort mehr hatte, haben Menschen ihren Zahlen-Werkzeugkasten erweitert.</p>
              <div className="problem-journey" aria-label="Fünf Aufgaben, die neue Zahlenräume benötigen">
                <div><span>Wir können zählen</span><strong>x + 3 = 7</strong><b>ℕ</b></div><i>→</i>
                <div><span>Unter null?</span><strong>x + 5 = 2</strong><b>ℤ</b></div><i>→</i>
                <div><span>Gerecht teilen?</span><strong>3 · x = 1</strong><b>ℚ</b></div><i>→</i>
                <div><span>Diagonale messen?</span><strong>x² = 2</strong><b>ℝ</b></div><i>→</i>
                <div><span>Drehungen beschreiben?</span><strong>x² = −1</strong><b>ℂ</b></div>
              </div>
              <div className="concept-note"><BookOpen size={21} /><p><strong>Zahlenraum oder Zahlenmenge?</strong> Eine <em>Menge</em> ist die Sammlung der Zahlen, zum Beispiel ℤ. Wenn wir auch mit ihnen rechnen und ihre Struktur betrachten, sprechen wir oft von einem <em>Zahlenraum</em>. Für diese Reise darfst du beide Wörter fast wie Synonyme lesen.</p></div>
            </section>

            <section className="number-station" id="natuerlich">
              <header className="station-header"><span className="station-symbol mint">ℕ</span><div><span className="station-number">STATION 01 · ZÄHLEN</span><h2>Natürliche Zahlen</h2><p>Die ältesten Werkzeuge im Zahlenkasten.</p></div></header>
              <p>Wie viele Stifte sind in deinem Etui? Wie viele Tage hat deine Schulwoche? Solche Fragen beantworten wir mit <strong>natürlichen Zahlen</strong>. Wir beginnen beim Zählen und können immer eins weiterzählen – ein Ende gibt es nicht.</p>
              <NaturalExplorer />
              <ChapterQuiz chapter="natuerlich" title="Natürliche Zahlen (ℕ)" />
              <details className="deep-dive-drawer">
                <summary>Mehr dazu: Warum sie nicht reichen &amp; die Geschichte der Null</summary>
                <div className="deep-dive-content">
                  <div className="notation-card"><span>DIE NOTATION</span><strong>ℕ = {'{'} 1, 2, 3, 4, … {'}'}</strong><p>Die Punkte <strong>…</strong> bedeuten: „und immer so weiter“. ℕ₀ enthält zusätzlich die Null.</p></div>
                  <div className="context-grid"><div><Boxes size={21} /><h3>Warum reichen sie nicht?</h3><p>Drei Schritte vorwärts und fünf zurück? Beim Zählen von Dingen ist „−2 Kisten“ zunächst unsinnig. Für Bewegung und Schulden brauchen wir mehr.</p></div><div><Sparkles size={21} /><h3>Überraschend unendlich</h3><p>Es gibt unendlich viele natürliche Zahlen. Trotzdem kennen wir jede einzelne Bauart: eine Zahl, dann die nächste. Unendlich heißt nicht „sehr groß“, sondern „ohne letztes Element“.</p></div></div>
                  <div className="zero-story"><div className="zero-medallion">0</div><div><span className="mini-kicker">DIE BESONDERE GESCHICHTE DER NULL</span><h3>Wie erfindet man „nichts“?</h3><p>Die Null war zunächst ein <strong>Platzhalter</strong>: Bei 203 zeigt sie, dass die Zehner-Stelle leer ist. Später wurde sie selbst eine Zahl. Indische Gelehrte legten Regeln fest, wie man mit ihr rechnet. Das war revolutionär: Plötzlich konnte man „kein Guthaben“ von „noch gar nichts aufgeschrieben“ unterscheiden.</p><p><strong>Aber Vorsicht:</strong> 0 ÷ 2 ist 0. Durch 0 zu teilen ist dagegen nicht erlaubt – es gibt keine eindeutige, sinnvolle Antwort.</p></div></div>
                </div>
              </details>
            </section>

            <section className="number-station" id="ganz">
              <header className="station-header"><span className="station-symbol blue">ℤ</span><div><span className="station-number">STATION 02 · RICHTUNG</span><h2>Ganze Zahlen</h2><p>Vorwärts und rückwärts. Über und unter null.</p></div></header>
              <p>Ein Thermometer zeigt −3 °C. Dein Konto ist mit 10 € im Minus. Ein Aufzug fährt zwei Stockwerke unter das Erdgeschoss. Überall gibt es eine <strong>Richtung</strong>. Die ganzen Zahlen ergänzen jede natürliche Zahl um ihr negatives Gegenstück.</p>
              <IntegerExplorer />
              <ChapterQuiz chapter="ganz" title="Ganze Zahlen (ℤ) + ℕ" />
              <details className="deep-dive-drawer">
                <summary>Mehr dazu: Notation &amp; Gegenzahlen</summary>
                <div className="deep-dive-content">
                  <div className="notation-card blue-note"><span>DIE NOTATION</span><strong>ℤ = {'{'} …, −2, −1, 0, 1, 2, … {'}'}</strong><p>Die natürlichen Zahlen stecken schon darin: <strong>ℕ₀ ⊂ ℤ</strong>. Das Zeichen ⊂ heißt „ist eine Teilmenge von“.</p></div>
                  <div className="context-grid"><div><Snowflake size={21} /><h3>Minus ist nicht „kaputt“</h3><p>Eine negative Zahl ist nicht weniger echt. Sie beschreibt nur die andere Seite eines festgelegten Nullpunkts: Kälte, Tiefe, Schulden oder einen Rückschritt.</p></div><div><Compass size={21} /><h3>Ein Zahlenstrahl, zwei Richtungen</h3><p>Die Null sitzt in der Mitte. +4 und −4 haben denselben Abstand von null, aber entgegengesetzte Richtungen. Man nennt sie Gegenzahlen.</p></div></div>
                </div>
              </details>
            </section>

            <section className="number-station" id="rational">
              <header className="station-header"><span className="station-symbol yellow">ℚ</span><div><span className="station-number">STATION 03 · TEILEN</span><h2>Rationale Zahlen</h2><p>Wenn ein Ganzes einfach zu groß ist.</p></div></header>
              <p>Drei Freund:innen teilen eine Pizza. Jede Person bekommt <strong>1/3</strong>. Ein Rezept verlangt 0,25 Liter Milch. Beides sind rationale Zahlen: Zahlen, die sich als <strong>Verhältnis zweier ganzer Zahlen</strong> schreiben lassen.</p>
              <FractionLab />
              <ChapterQuiz chapter="rational" title="Rationale Zahlen (ℚ) + ℕ, ℤ" />
              <details className="deep-dive-drawer">
                <summary>Mehr dazu: Notation, Kommazahlen &amp; Musik</summary>
                <div className="deep-dive-content">
                  <div className="notation-card yellow-note"><span>DIE NOTATION</span><strong>ℚ = {'{'} a/b | a, b ∈ ℤ und b ≠ 0 {'}'}</strong><p>Lies: „Alle Zahlen a durch b, für die a und b ganze Zahlen sind und b nicht null ist.“ Auch 4 ist rational: 4 = 4/1.</p></div>
                  <div className="decimal-rules"><h3>Woran erkenne ich rationale Zahlen als Kommazahl?</h3><div><span className="decimal-example">0,125</span><p><strong>Entweder sie endet …</strong><br />0,125 = 125/1000 = 1/8</p></div><div><span className="decimal-example">0,272727…</span><p><strong>… oder sie wiederholt sich.</strong><br />Die Periode lässt sich immer in einen Bruch verwandeln.</p></div></div>
                  <div className="everyday-strip"><Music2 size={24} /><p><strong>Rationale Zahlen in Musik und Natur:</strong> Ein Walzer lebt vom 3/4-Takt, Schwingungen mit einfachen Frequenzverhältnissen klingen oft harmonisch. Auch Mischverhältnisse beim Kochen oder Maßstäbe auf Plänen sind rational. Nicht jede Naturform ist aber exakt ein Bruch.</p></div>
                </div>
              </details>
            </section>

            <section className="number-station" id="irrational">
              <header className="station-header"><span className="station-symbol coral">ℝ\ℚ</span><div><span className="station-number">STATION 04 · DIE LÜCKEN</span><h2>Irrationale Zahlen</h2><p>Zahlen, die in keinen Bruch passen – wie √2 und π.</p></div></header>
              <p>Manche Längen – wie die Diagonale eines Quadrats (<strong>√2</strong>) oder der Kreisumfang (<strong>π</strong>) – lassen sich niemals als Bruch zweier ganzer Zahlen schreiben. Ihre Kommastellen hören nie auf und wiederholen sich nie.</p>
              <IrrationalZoomLab />
              <RootJourney />
              <details className="deep-dive-drawer">
                <summary>Mehr dazu: Notation &amp; warum √2 kein Messfehler ist</summary>
                <div className="deep-dive-content">
                  <div className="bridge-note"><strong>Was ist hier passiert?</strong> √9, √4, √1 und √0 sind natürliche Zahlen. √2 ist neu: Sie liegt fest auf dem Zahlenstrahl, passt aber in keinen Bruch. Erst √−1 findet dort gar keinen Platz – das führt uns in Station 06.</div>
                  <div className="notation-card coral-note"><span>DIE NOTATION</span><strong>ℝ \ ℚ</strong><p>Irrationale Zahlen haben keinen eigenen Einzelbuchstaben. Man schreibt sie als <strong>ℝ \ ℚ</strong> („alle reellen Zahlen ohne die rationalen“).</p></div>
                  <div className="context-grid"><div><Waves size={21} /><h3>In der Natur</h3><p>π erscheint bei Kreisen und Wellen, √2 bei rechtwinkligen Formen. Wachstum folgt oft der irrationalen Zahl e.</p></div><div><Compass size={21} /><h3>Kein Messfehler!</h3><p>Ein Lineal kann √2 nur ungefähr anzeigen. Die Zahl selbst ist trotzdem exakt definiert: die positive Zahl, die mit sich selbst malgenommen 2 ergibt.</p></div></div>
                </div>
              </details>
            </section>

            <section className="number-station" id="reell">
              <header className="station-header"><span className="station-symbol coral">ℝ</span><div><span className="station-number">STATION 05 · LÜCKENLOS</span><h2>Reelle Zahlen</h2><p>Rationale (ℚ) + Irrationale (ℝ\ℚ) ergeben zusammen den ganzen Zahlenstrahl.</p></div></header>
              <div className="real-split-pill" role="note">
                <strong>ℝ = Rationale Zahlen (ℚ) + Irrationale Zahlen (ℝ \ ℚ)</strong>
                <p>Reell und irrational sind <em>nicht</em> das Gleiche: Auch <code>5</code> oder <code>¾</code> sind reelle Zahlen. Erst wenn du Brüche und irrationale Zahlen zusammenlegst, ist jeder einzelne Punkt auf dem Zahlenstrahl besetzt.</p>
              </div>
              <RealExplorer />
              <ChapterQuiz chapter="reell" title="Reelle &amp; Irrationale Zahlen (ℝ)" />
              <details className="deep-dive-drawer">
                <summary>Mehr dazu: Notation &amp; 0,999… = 1</summary>
                <div className="deep-dive-content">
                  <div className="notation-card coral-note"><span>DIE NOTATION</span><strong>ℝ = ℚ ∪ (ℝ \ ℚ)</strong><p>Jeder Punkt auf der unendlichen Geraden entspricht genau einer reellen Zahl.</p></div>
                  <div className="myth-note"><CircleHelp size={20} /><p><strong>Aber ist 0,999… wirklich 1?</strong> Ja. Die unendliche Periode ist eine andere Schreibweise für dieselbe rationale Zahl. Der Abstand zwischen 0,999… und 1 ist null – also sind sie gleich.</p></div>
                </div>
              </details>
            </section>

            <section className="number-station" id="komplex">
              <header className="station-header"><span className="station-symbol purple">ℂ</span><div><span className="station-number">STATION 06 · EINE NEUE DIMENSION</span><h2>Komplexe Zahlen</h2><p>Aus einer Drehung wird eine rechenbare Zahl – in 4 Schritten.</p></div></header>
              <p className="station-focus-note">Klick dich Schritt für Schritt durch die 4 Stufen – vom Noise-Cancelling-Kopfhörer bis zum WLAN-Signal.</p>
              <ComplexJourneyModule />
              <ChapterQuiz chapter="komplex" title="Komplexe Zahlen (ℂ) + alle Räume" />
              <details className="deep-dive-drawer">
                <summary>Mathe-Notation für die Schule aufklappen</summary>
                <div className="deep-dive-content">
                  <div className="notation-card purple-note"><span>DIE NOTATION</span><strong>ℂ = {'{'} a + b·i | a, b ∈ ℝ {'}'}</strong><p><strong>a</strong> heißt Realteil, <strong>b</strong> Imaginärteil, und es gilt <strong>i² = −1</strong>. Jede reelle Zahl ist auch komplex: 5 = 5 + 0·i.</p></div>
                </div>
              </details>
            </section>

            <section className="special-section" id="besondere-zahlen">
              <span className="section-kicker">DIE PERSÖNLICHKEITEN DES ZAHLEN-UNIVERSUMS</span><h2>Acht Zahlen, die die Welt verändert haben.</h2><p className="article-lead">Manche Zahlen sind nicht nur eine Menge von irgendetwas. Sie besitzen eine besondere Aufgabe, eine überraschende Eigenschaft oder tauchen überall in der Welt wieder auf. Wähle eine und schau genau hin.</p><SpecialNumbers />
            </section>

            <section className="extra-section" id="extra-meile">
              <span className="section-kicker">EXTRA-MEILE · NICHT STOFF DER 1. KLASSE</span><h2>Was liegt noch hinter dem Horizont?</h2><p className="article-lead">Hier musst du nichts für eine Schularbeit auswendig können. Diese beiden Ausblicke zeigen dir nur: Mit ℂ ist die Ideenwelt der Zahlen noch lange nicht zu Ende.</p><ExtraMile />
            </section>

            <section className="overview-section" id="ueberblick">
              <span className="section-kicker">ALLES HÄNGT ZUSAMMEN</span><h2>Das Zahlen-Universum im Überblick</h2><p className="article-lead">Die Zahlenräume ersetzen einander nicht. Die kleineren stecken in den größeren – wie Matroschka-Puppen.</p>
              <div className="set-chain"><span>ℕ</span><i>⊂</i><span>ℤ</span><i>⊂</i><span>ℚ</span><i>⊂</i><span>ℝ</span><i>⊂</i><span>ℂ</span></div>
              <p className="chain-caption">Mit ℕ anstelle von ℕ₀ beginnt die Kette ohne Null. Irrationale Zahlen liegen innerhalb von ℝ, aber außerhalb von ℚ.</p>
              <div className="table-scroll"><table className="number-table"><thead><tr><th>Zahlenraum</th><th>Was kommt neu dazu?</th><th>Beispiele</th><th>Typische Frage</th></tr></thead><tbody>
                <tr><td><div className="table-space-cell"><span className="table-badge mint">ℕ / ℕ₀</span><span>Natürliche Zahlen</span></div></td><td>Anzahlen, mit ℕ₀ auch die Null</td><td>0, 1, 42</td><td>Wie viele?</td></tr>
                <tr><td><div className="table-space-cell"><span className="table-badge blue">ℤ</span><span>Ganze Zahlen</span></div></td><td>Negative ganze Zahlen (Richtung)</td><td>−8, 0, 5</td><td>In welche Richtung?</td></tr>
                <tr><td><div className="table-space-cell"><span className="table-badge yellow">ℚ</span><span>Rationale Zahlen</span></div></td><td>Brüche und Anteile</td><td>−3/4, 0,25</td><td>Wie teilen wir gerecht?</td></tr>
                <tr><td><div className="table-space-cell"><span className="table-badge coral">ℝ</span><span>Reelle Zahlen</span></div></td><td>Irrationale Zahlen (ℝ = ℚ + Lückenfüller)</td><td>√2, π, e (und alle aus ℚ)</td><td>Welcher Punkt am Strahl?</td></tr>
                <tr><td><div className="table-space-cell"><span className="table-badge purple">ℂ</span><span>Komplexe Zahlen</span></div></td><td>2. Dimension (Dreh-Befehl i)</td><td>3 + 2i, i² = −1</td><td>Wie drehen wir in der Ebene?</td></tr>
              </tbody></table></div>
              <h3 className="explorer-title">Ordne selbst ein:</h3><SetExplorer />
            </section>

            <section className="quiz-section" id="quiz"><div className="quiz-intro"><span className="section-kicker">DEIN WISSEN. NEUE ZAHLEN.</span><h2>Der große dynamische<br />Abschlusstest</h2><p>Zwölf gemischte Aufgaben pro Runde. Entscheide, was eine Formel ergibt und in welche kleinste Zahlenmenge sie gehört. Die ausführliche Erklärung öffnest du nur, wenn du sie brauchst.</p></div><FinalTest /></section>
            <div className="final-thought"><span>Die wichtigste Entdeckung</span><h2>„Das geht nicht“ war oft erst der Anfang.</h2><p>Neue Zahlen entstanden nicht, weil Mathematiker:innen langweilige Regeln erfinden wollten. Sondern weil sie hartnäckig fragten: <strong>„Was wäre, wenn es doch ginge?“</strong></p><Link href="/#themen">Weiter zu anderen Themen <ArrowRight size={18} /></Link></div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
