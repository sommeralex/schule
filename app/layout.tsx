import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Lernraum – Wissen zum Anfassen",
    template: "%s | Lernraum",
  },
  description:
    "Schulthemen verstehen statt auswendig lernen: anschauliche Erklärungen, spannende Zusammenhänge und interaktive Experimente.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
