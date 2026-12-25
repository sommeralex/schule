"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock3, Cpu, Dna, Sigma, TrainFront, Zap } from "lucide-react";

const filters = ["Alle Fächer", "Action-Beispiele", "Mathematik", "Biologie", "Digital & KI"] as const;

const topics = [
  {
    subject: "Action-Beispiele",
    title: "Alarm am Bahnübergang",
    description: "4 Stufen mit Sound & Countdown: Auto vs. Deckung, Kinder-Rettung, Beschleunigung und Notbremsung (Bremsweg).",
    time: "5–10 Min.",
    level: "Physik · Geschwindigkeit & Umrechnung",
    href: "/action-beispiele/bahnuebergang",
    className: "topic-action",
    icon: Zap,
    badge: "NEU · LIVE-TIMER & SOUND",
  },
  {
    subject: "Mathematik",
    title: "Zahlenräume",
    description: "Warum reichen die Zahlen, die wir kennen, manchmal nicht aus? Eine interaktive Reise von ℕ bis ℂ.",
    time: "35 Min.",
    level: "1. Klasse Gymnasium",
    href: "/mathematik/zahlenraeume",
    className: "topic-math",
    icon: Sigma,
    badge: "NEU · INTERAKTIV",
  },
  {
    subject: "Biologie",
    title: "Membranproteine",
    description: "Tore, Antennen und Ausweise: Entdecke die winzigen Maschinen, die unsere Zellen mit der Welt verbinden.",
    time: "20 Min.",
    level: "Biologie · Zellen",
    href: "/biologie/membranproteine",
    className: "topic-bio",
    icon: Dna,
    badge: "MIT QUIZ",
  },
  {
    subject: "Digital & KI",
    title: "Supercomputer in der Tasche",
    description: "Dein Smartphone ist ein Kraftpaket. Finde heraus, was das für Lernen, KI und deine Zukunft bedeutet.",
    time: "12 Min.",
    level: "Digitalisierung · KI",
    href: "/digital/supercomputer-in-der-tasche",
    className: "topic-digital",
    icon: Cpu,
    badge: "LERNERLEBNIS",
  },
];

export default function TopicExplorer() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("Alle Fächer");
  const visible = filter === "Alle Fächer" ? topics : topics.filter((topic) => topic.subject === filter);

  return (
    <>
      <div className="topic-filters" role="group" aria-label="Themen nach Fach filtern">
        {filters.map((item) => (
          <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>
        ))}
      </div>
      <div className="topic-grid" aria-live="polite">
        {visible.map((topic) => {
          const Icon = topic.icon;
          return (
            <article className={`topic-card ${topic.className}`} key={topic.title}>
              <div className="topic-visual" aria-hidden="true">
                <span className="topic-badge">{topic.badge}</span>
                {topic.subject === "Action-Beispiele" && <div className="action-preview"><div className="action-lights"><i /><i /></div><div className="action-countdown">01:00</div><div className="action-track"><TrainFront size={26} /></div></div>}
                {topic.subject === "Mathematik" && <div className="math-preview"><span>ℕ</span><i>→</i><span>ℤ</span><i>→</i><span>ℚ</span><i>→</i><span>ℝ</span><i>→</i><span>ℂ</span></div>}
                {topic.subject === "Biologie" && <div className="bio-preview"><div className="membrane-row">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div><span className="protein protein-one" /><span className="protein protein-two" /><div className="membrane-row bottom">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div></div>}
                {topic.subject === "Digital & KI" && <div className="digital-preview"><div className="chip-core"><Icon size={45} /><span>35</span><small>BILLIONEN / SEK.</small></div><i className="circuit c1" /><i className="circuit c2" /><i className="circuit c3" /></div>}
              </div>
              <div className="topic-content">
                <div className="topic-subject"><Icon size={16} /><span>{topic.subject}</span></div>
                <h3><Link href={topic.href}>{topic.title}</Link></h3>
                <p>{topic.description}</p>
                <div className="topic-meta"><span><Clock3 size={15} /> {topic.time}</span><span>{topic.level}</span></div>
                <Link className="topic-link" href={topic.href} aria-label={`${topic.title} öffnen`}>Thema entdecken <ArrowUpRight size={18} /></Link>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
