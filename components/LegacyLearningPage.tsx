import SiteHeader from "@/components/SiteHeader";

export default function LegacyLearningPage({ src, title }: { src: string; title: string }) {
  return (
    <div className="legacy-page">
      <SiteHeader />
      <iframe className="legacy-frame" src={src} title={title} />
    </div>
  );
}
