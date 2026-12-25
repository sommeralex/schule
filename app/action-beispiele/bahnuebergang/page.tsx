import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Volume2, Zap } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import TrainRescueChallenge from "@/components/action/TrainRescueChallenge";

export const metadata: Metadata = {
  title: "Alarm am Bahnübergang – Action-Beispiel",
  description:
    "Ein Auto bleibt auf Bahngleisen stehen, ein Zug nähert sich. Rechne unter echtem 40-Sekunden-Countdown mit Live-Zuggeräusch und Adventkalender-Hinweisen, ob sich die Rettung ausgeht.",
};

export default function BahnuebergangPage() {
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
              <Zap size={12} /> EPISODE 01 · <Volume2 size={12} /> SOUND
            </span>
          </div>

          <header className="bahn-header">
            <h1>Alarm am Bahnübergang</h1>
          </header>

          <TrainRescueChallenge />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
