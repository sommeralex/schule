import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Brain, MousePointer2, Route, Sparkles } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import TopicExplorer from "@/components/TopicExplorer";
import NumberDisco from "@/components/NumberDisco";
import NumberSpacesCard from "@/components/NumberSpacesCard";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="home-hero shell">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={15} aria-hidden="true" /> Wissen zum Anfassen</div>
            <h1>Große Fragen.<br /><span>Klar erklärt.</span></h1>
            <p className="hero-lead">Entdecke, wie die Welt funktioniert – mit anschaulichen Geschichten, starken Bildern und Experimenten, bei denen du selbst den Regler in der Hand hast.</p>
            <div className="hero-actions">
              <Link className="button button-dark" href="#themen">Themen entdecken <ArrowDown size={18} /></Link>
              <Link className="text-link" href="/mathematik/zahlenraeume">Neu: Zahlenräume <ArrowUpRight size={17} /></Link>
            </div>
            <div className="hero-proof"><span className="proof-dots" aria-hidden="true"><i /><i /><i /></span><span>3 Fächer · Action-Beispiele · 100 % Neugier</span></div>
          </div>
          <NumberDisco />
        </section>

        <section className="topics-section shell" id="themen">
          <div className="section-heading">
            <div><span className="section-kicker">DEINE LERNBIBLIOTHEK</span><h2>Was willst du heute verstehen?</h2></div>
            <p>Wähle ein Thema und tauche ein.<br />Kein Vorwissen nötig.</p>
          </div>
          <TopicExplorer />
        </section>

        <section className="number-card-section shell" aria-label="Interaktive Übersicht aller Zahlenräume">
          <NumberSpacesCard />
        </section>

        <section className="learning-principle" id="lernprinzip">
          <div className="shell principle-inner">
            <div className="principle-title"><span className="section-kicker">LERNEN, DAS HÄNGEN BLEIBT</span><h2>Nicht nur lesen.<br /><em>Wirklich verstehen.</em></h2></div>
            <div className="principle-grid">
              <article><span className="principle-icon"><Brain size={23} /></span><span className="step-number">01</span><h3>Den Kontext verstehen</h3><p>Wir erklären nicht nur das Was, sondern auch das Warum – mit Beispielen aus Alltag, Natur und Technik.</p></article>
              <article><span className="principle-icon"><MousePointer2 size={23} /></span><span className="step-number">02</span><h3>Selbst ausprobieren</h3><p>Regler bewegen, Muster entdecken, Fehler machen: So wird aus abstraktem Wissen ein echtes Aha-Erlebnis.</p></article>
              <article><span className="principle-icon"><Route size={23} /></span><span className="step-number">03</span><h3>Zusammenhänge sehen</h3><p>Jedes Thema ist eine kleine Entdeckungsreise. Du erkennst, wie ein Gedanke zum nächsten führt.</p></article>
            </div>
          </div>
        </section>

        <section className="home-cta shell">
          <div><span className="section-kicker">BEREIT FÜR EINEN AHA-MOMENT?</span><h2>Von der Null bis zu den<br />komplexen Zahlen.</h2></div>
          <Link className="button button-coral" href="/mathematik/zahlenraeume">Entdeckertour starten <ArrowRight size={18} /></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
