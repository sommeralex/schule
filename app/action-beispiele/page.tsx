import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bug,
  Clock3,
  Gift,
  LineChart,
  Lock,
  TrainFront,
  Volume2,
  Zap,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Action-Beispiele",
  description:
    "Spannende Edutainment-Aufgaben aus Physik und Mathematik mit Live-Countdown, Sound-Effekten und Adventkalender-Hinweisen.",
};

export default function ActionExamplesPage() {
  return (
    <>
      <SiteHeader />
      <main
        style={{
          paddingBlock: "40px 92px",
          background:
            "radial-gradient(circle at 15% 6%, rgba(220, 38, 38, 0.08), transparent 36%), radial-gradient(circle at 86% 12%, rgba(245, 158, 11, 0.08), transparent 34%), var(--paper)",
        }}
      >
        <div className="shell">
          <Link
            href="/#themen"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              fontSize: "14px",
              fontWeight: 700,
              color: "var(--ink-soft)",
              marginBottom: "22px",
            }}
          >
            <ArrowLeft size={16} /> Zurück zu allen Themen
          </Link>

          <header style={{ maxWidth: "720px", marginBottom: "38px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                textTransform: "uppercase",
                letterSpacing: "1.6px",
                fontSize: "12px",
                fontWeight: 800,
                color: "#b91c1c",
                marginBottom: "14px",
              }}
            >
              <Zap size={15} /> NEUE KATEGORIE · EDUTAINMENT
            </div>
            <h1
              style={{
                fontSize: "clamp(38px, 5vw, 62px)",
                lineHeight: 1.04,
                letterSpacing: "-2px",
                marginBottom: "16px",
              }}
            >
              Action-Beispiele
            </h1>
            <p style={{ fontSize: "18px", color: "var(--ink-soft)", margin: 0 }}>
              Kein trockenes Arbeitsblatt. Hier löst du echte Mathe- und
              Physik-Rätsel mitten in einer dramatischen Szene – mit
              Live-Countdown, Sound-Atmosphäre und Hinweis-Türchen wie beim
              Adventkalender.
            </p>
          </header>

          {/* Featured Episode 01 */}
          <Link
            href="/action-beispiele/bahnuebergang"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "0",
              borderRadius: "26px",
              overflow: "hidden",
              background: "#0f172a",
              color: "#f8fafc",
              border: "1px solid #334155",
              boxShadow: "0 24px 60px rgba(15, 23, 42, 0.24)",
              marginBottom: "34px",
            }}
          >
            <div
              style={{
                minHeight: "260px",
                background:
                  "radial-gradient(circle at 50% 42%, rgba(250, 204, 21, 0.28), transparent 46%), linear-gradient(180deg, #070b14, #1e293b)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "30px",
                position: "relative",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: "18px",
                  left: "18px",
                  fontSize: "10px",
                  fontWeight: 800,
                  letterSpacing: "1.4px",
                  padding: "5px 10px",
                  borderRadius: "6px",
                  background: "#dc2626",
                  color: "#fff",
                }}
              >
                EPISODE 01 · SPIELBAR
              </span>
              <div className="action-preview" aria-hidden="true">
                <div className="action-lights">
                  <i />
                  <i />
                </div>
                <div className="action-countdown">01:00</div>
                <div className="action-track">
                  <TrainFront size={30} />
                </div>
              </div>
            </div>

            <div
              style={{
                padding: "34px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: "14px",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 800,
                  letterSpacing: "1.5px",
                  color: "#fde047",
                }}
              >
                PHYSIK · GESCHWINDIGKEIT &amp; UMRECHNUNG
              </span>
              <h2
                style={{
                  fontSize: "clamp(26px, 3vw, 36px)",
                  lineHeight: 1.12,
                  margin: 0,
                  color: "#fff",
                }}
              >
                Alarm am Bahnübergang
              </h2>
              <p style={{ color: "#cbd5e1", fontSize: "15px", margin: 0 }}>
                6 Schwierigkeitsstufen mit 1–3 Min. Live-Countdown: Auto vs.
                Deckung, parallele Kinder-Rettung, Beschleunigung, Bremsweg
                sowie Durchschnittsgeschwindigkeit mit v-t-Diagrammen (inkl.
                Trapez-Fläche).
              </p>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "14px",
                  fontSize: "12px",
                  color: "#94a3b8",
                  fontWeight: 600,
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  <Clock3 size={14} /> 1–3 Min. Live-Countdown
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  <Volume2 size={14} /> Zuggeräusch &amp; Horn
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  <Gift size={14} /> 4 Hinweis-Türchen
                </span>
              </div>
              <div
                style={{
                  marginTop: "6px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  alignSelf: "flex-start",
                  padding: "12px 20px",
                  borderRadius: "11px",
                  background: "#facc15",
                  color: "#0f172a",
                  fontWeight: 800,
                  fontSize: "14px",
                }}
              >
                Jetzt spielen <ArrowUpRight size={17} />
              </div>
            </div>
          </Link>

          {/* Playable Episode 02: Käfer-Radar */}
          <Link
            href="/action-beispiele/kaefer-diagramme"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "0",
              borderRadius: "26px",
              overflow: "hidden",
              background: "#0f172a",
              color: "#f8fafc",
              border: "1px solid #334155",
              boxShadow: "0 20px 50px rgba(15, 23, 42, 0.2)",
              marginBottom: "34px",
            }}
          >
            <div
              style={{
                minHeight: "220px",
                background:
                  "radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.25), transparent 52%), linear-gradient(180deg, #070b14, #1e293b)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "28px",
                position: "relative",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: "18px",
                  left: "18px",
                  fontSize: "10px",
                  fontWeight: 800,
                  letterSpacing: "1.4px",
                  padding: "5px 10px",
                  borderRadius: "6px",
                  background: "#0284c7",
                  color: "#fff",
                }}
              >
                EPISODE 02 · SPIELBAR
              </span>
              <div className="kaefer-preview" aria-hidden="true">
                <svg viewBox="0 0 180 86" width="180" height="86">
                  <line x1="16" y1="46" x2="168" y2="46" stroke="#94a3b8" strokeWidth="1.6" />
                  <polygon points="22,46 62,14 102,46" fill="rgba(52,211,153,0.34)" stroke="#34d399" strokeWidth="1.5" />
                  <rect x="102" y="46" width="54" height="28" fill="rgba(248,113,113,0.34)" stroke="#f87171" strokeWidth="1.5" />
                  <text x="62" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6ee7b7">+40</text>
                  <text x="129" y="64" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fca5a5">−40</text>
                </svg>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 700, color: "#fde047" }}>
                  <Bug size={16} /> Zurück am Start (0 cm)!
                </span>
              </div>
            </div>

            <div
              style={{
                padding: "30px 34px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: "12px",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 800,
                  letterSpacing: "1.5px",
                  color: "#7dd3fc",
                }}
              >
                PHYSIK · v-t ↔ s-t DIAGRAMME
              </span>
              <h2
                style={{
                  fontSize: "clamp(24px, 2.8vw, 32px)",
                  lineHeight: 1.12,
                  margin: 0,
                  color: "#fff",
                }}
              >
                Käfer-Radar: Diagramme überführen
              </h2>
              <p style={{ color: "#cbd5e1", fontSize: "15px", margin: 0 }}>
                Gleiche Fläche über und unter der Achse = zurück am Start!
                Überführe v-t- und s-t-Diagramme ineinander und teste die
                Bewegung mit dem laufenden Live-Käfer.
              </p>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "14px",
                  fontSize: "12px",
                  color: "#94a3b8",
                  fontWeight: 600,
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  <LineChart size={14} /> 3 interaktive Stufen
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  <Bug size={14} /> Synchrone Simulation
                </span>
              </div>
              <div
                style={{
                  marginTop: "6px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  alignSelf: "flex-start",
                  padding: "12px 20px",
                  borderRadius: "11px",
                  background: "#38bdf8",
                  color: "#0f172a",
                  fontWeight: 800,
                  fontSize: "14px",
                }}
              >
                Jetzt starten <ArrowUpRight size={17} />
              </div>
            </div>
          </Link>

          {/* Upcoming teaser cards */}
          <h2
            style={{
              fontSize: "18px",
              letterSpacing: "-0.3px",
              marginBottom: "14px",
              color: "var(--ink)",
            }}
          >
            Bald als nächste Action-Beispiele
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "18px",
            }}
          >
            {[
              {
                ep: "EPISODE 03",
                title: "Überholmanöver auf der Landstraße",
                desc: "Gegenverkehr nähert sich mit 100 km/h: Reicht die freie Sichtstrecke zum sicheren Überholen?",
                tag: "Physik · Begegnungsverkehr",
              },
              {
                ep: "EPISODE 04",
                title: "Fallschirm-Absprung",
                desc: "Wann musst du spätestens die Reißleine ziehen, um sicher im Zielkreis zu landen?",
                tag: "Physik · Freier Fall",
              },
            ].map((item) => (
              <article
                key={item.ep}
                style={{
                  padding: "22px",
                  borderRadius: "18px",
                  background: "var(--white)",
                  border: "1px dashed #cbd5e1",
                  opacity: 0.82,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "10px",
                    fontWeight: 800,
                    letterSpacing: "1.3px",
                    color: "#64748b",
                    marginBottom: "8px",
                  }}
                >
                  <span>{item.ep}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Lock size={12} /> DEMNÄCHST
                  </span>
                </div>
                <h3 style={{ fontSize: "20px", marginBottom: "6px" }}>{item.title}</h3>
                <p style={{ fontSize: "13px", color: "var(--ink-soft)", marginBottom: "10px" }}>
                  {item.desc}
                </p>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#475569" }}>
                  {item.tag}
                </span>
              </article>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
