import type { Metadata } from "next";
import LegacyLearningPage from "@/components/LegacyLearningPage";

export const metadata: Metadata = { title: "Supercomputer in der Tasche" };

export default function SupercomputerPage() {
  return <LegacyLearningPage src="/legacy/digital/supercomputer-in-der-tasche.html" title="Supercomputer in der Tasche – interaktiver Lernfeed" />;
}
