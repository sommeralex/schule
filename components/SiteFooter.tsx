import Link from "next/link";
import { Shapes } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <Link className="brand footer-brand" href="/">
          <span className="brand-mark" aria-hidden="true"><Shapes size={20} /></span>
          <span>lernraum<span className="brand-dot">.</span></span>
        </Link>
        <p>Große Fragen. Kleine Aha-Momente. Echtes Verstehen.</p>
        <Link href="/#themen">Alle Themen <span aria-hidden="true">↑</span></Link>
      </div>
    </footer>
  );
}
