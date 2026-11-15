import type { Metadata } from "next";
import LegacyLearningPage from "@/components/LegacyLearningPage";

export const metadata: Metadata = { title: "Membranproteine" };

export default function MembraneProteinsPage() {
  return <LegacyLearningPage src="/legacy/biologie/membranproteine.html" title="Alles über Membranproteine" />;
}
