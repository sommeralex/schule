import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LineChart } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import KaeferDiagramChallenge from "@/components/action/KaeferDiagramChallenge";

export const metadata: Metadata = {
  title: "Käfer-Radar: v-t & s-t Diagramme – Action-Beispiel",
  description:
    "Überführe Geschwindigkeits-Zeit- und Weg-Zeit-Diagramme ineinander: gleiche Fläche oben/unten = zurück am Start, Steigung = Tempo, mit Live-Käfer-Simulation.",
};

export default function KaeferDiagrammePage() {
  return (
    <>
      <SiteHeader />
      <main className="bahn-page">
        <div className="shell">
          <div className="bahn-topbar">
            <div className="bahn-breadcrumbs">
              <Link href="/action-beispiele" className="bahn-back-link">
                <ArrowLeft size={15} /> Alle Action-Beispiele
              </Link>
              <Link href="/" className="bahn-home-link">
                Startseite
              </Link>
            </div>

            <span className="bahn-episode-badge">
              <LineChart size={12} /> EPISODE 02 · v-t ↔ s-t
            </span>
          </div>

          <header className="bahn-header">
            <h1>Käfer-Radar: v-t ↔ s-t Diagramme</h1>
          </header>

          <KaeferDiagramChallenge />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
