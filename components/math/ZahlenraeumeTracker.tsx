"use client";

import { useEffect, useState } from "react";

export interface StationNavItem {
  id: string;
  symbol: string;
  name: string;
  color: string;
}

export default function ZahlenraeumeTracker({
  stations,
}: {
  stations: StationNavItem[];
}) {
  const [activeId, setActiveId] = useState<string>(stations[0]?.id ?? "natuerlich");
  const [scrollPct, setScrollPct] = useState<number>(0);

  useEffect(() => {
    const ids = [
      "einleitung",
      ...stations.map((s) => s.id),
      "besondere-zahlen",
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
      { rootMargin: "-20% 0px -60% 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));

    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [stations]);

  const activeStation = stations.find((s) => s.id === activeId);

  return (
    <nav className="station-nav" aria-label="Stationen auf dieser Seite">
      <div className="station-progress-bar" aria-hidden="true">
        <div
          className="station-progress-fill"
          style={{ width: `${scrollPct}%` }}
        />
      </div>
      <div className="shell station-nav-inner">
        {stations.map((station, i) => {
          const isActive = activeId === station.id;
          return (
            <a
              key={station.id}
              href={`#${station.id}`}
              className={isActive ? "is-active" : ""}
              aria-current={isActive ? "location" : undefined}
            >
              <span className={`station-dot ${station.color}`}>
                {station.symbol}
              </span>
              <span>
                <small>STATION {i + 1}</small>
                {station.name}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
