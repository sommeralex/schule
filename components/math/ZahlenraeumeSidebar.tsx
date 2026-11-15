"use client";

import { useEffect, useState } from "react";
import { Lightbulb } from "lucide-react";
import type { StationNavItem } from "./ZahlenraeumeTracker";

export default function ZahlenraeumeSidebar({
  stations,
}: {
  stations: StationNavItem[];
}) {
  const [activeId, setActiveId] = useState<string>("einleitung");

  useEffect(() => {
    const ids = [
      "einleitung",
      ...stations.map((s) => s.id),
      "besondere-zahlen",
      "extra-meile",
      "ueberblick",
      "quiz",
    ];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [stations]);

  const items = [
    { id: "einleitung", badge: "•", label: "Warum neue Zahlen?" },
    ...stations.map((s, i) => ({
      id: s.id,
      badge: `0${i + 1}`,
      label: s.name,
    })),
    { id: "besondere-zahlen", badge: "★", label: "Besondere Zahlen" },
    { id: "extra-meile", badge: "+", label: "Extra-Meile" },
    { id: "ueberblick", badge: "✓", label: "Der große Überblick" },
    { id: "quiz", badge: "?", label: "Know-how-Check" },
  ];

  return (
    <aside className="math-sidebar" aria-label="Seiten-Navigation">
      <span className="sidebar-title">DEIN WEG</span>
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={isActive ? "is-active" : ""}
            aria-current={isActive ? "location" : undefined}
          >
            <span>{item.badge}</span>
            {item.label}
          </a>
        );
      })}
      <div className="sidebar-note">
        <Lightbulb size={18} />
        <p>
          <strong>Dein Tempo.</strong>
          <br />
          Bewege die Regler. Genau dort entstehen die Aha-Momente.
        </p>
      </div>
    </aside>
  );
}
