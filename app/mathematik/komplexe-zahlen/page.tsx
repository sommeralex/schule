import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ComplexJourneyModule from "@/components/math/complex-journey/ComplexJourneyModule";

export const metadata: Metadata = {
  title: "Komplexe Zahlen intuitiv verstehen",
  description:
    "In 4 interaktiven Stufen ohne Vorwissen verstehen, warum wir negative und komplexe Zahlen wirklich brauchen – von Noise-Cancelling bis WLAN.",
};

export default function ComplexNumbersPage() {
  return (
    <>
      <SiteHeader />
      <main
        style={{
          paddingBlock: "40px 80px",
          background:
            "radial-gradient(circle at 15% 10%, rgba(168, 85, 247, 0.08), transparent 40%), radial-gradient(circle at 85% 20%, rgba(34, 211, 238, 0.08), transparent 40%), var(--paper)",
        }}
      >
        <div className="shell">
          <div style={{ marginBottom: "26px" }}>
            <Link
              href="/mathematik/zahlenraeume"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "15px",
                fontWeight: 700,
                color: "var(--ink-soft)",
                marginBottom: "18px",
              }}
            >
              <ArrowLeft size={17} /> Zurück zu allen Zahlenräumen
            </Link>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "13px",
                fontWeight: 800,
                letterSpacing: "1.4px",
                color: "#6b21a8",
                textTransform: "uppercase",
                marginBottom: "10px",
                marginLeft: "18px",
              }}
            >
              <Sparkles size={15} /> INTERAKTIVE ENTDECKUNG · 4 STUFEN
            </div>

            <h1
              style={{
                fontSize: "clamp(34px, 4.5vw, 54px)",
                lineHeight: 1.08,
                letterSpacing: "-1.5px",
                marginBottom: "12px",
              }}
            >
              Komplexe Zahlen intuitiv verstehen
            </h1>
            <p
              style={{
                fontSize: "18px",
                color: "var(--ink-soft)",
                maxWidth: "62ch",
                margin: 0,
              }}
            >
              Keine trockenen Formeln. Entdecke in 4 interaktiven Schritten,
              warum ein einziger Dreh-Pfeil unser WLAN, unsere Games und unser
              Stromnetz antreibt.
            </p>
          </div>

          <ComplexJourneyModule />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
