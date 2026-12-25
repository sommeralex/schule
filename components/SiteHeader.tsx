import Link from "next/link";
import { ArrowUpRight, Shapes } from "lucide-react";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="brand" href="/" aria-label="Lernraum Startseite">
          <span className="brand-mark" aria-hidden="true"><Shapes size={22} strokeWidth={2.2} /></span>
          <span>lernraum<span className="brand-dot">.</span></span>
        </Link>
        <nav className="main-nav" aria-label="Hauptnavigation">
          <Link href="/action-beispiele">Action-Beispiele</Link>
          <Link href="/#themen">Themen</Link>
          <Link href="/#lernprinzip">So funktioniert&apos;s</Link>
        </nav>
        <Link className="header-action" href="/mathematik/zahlenraeume">
          Los geht&apos;s <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
