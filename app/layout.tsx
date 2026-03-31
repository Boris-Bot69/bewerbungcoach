import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BewerbungsArena — Gemeinsam grinden. Gemeinsam landen.",
  description:
    "FIFA Ultimate Team meets Job Hunting. Track deine Bewerbungen, boost deine Skills, push die Community.",
  openGraph: {
    title: "BewerbungsArena",
    description: "Gemeinsam grinden. Gemeinsam landen.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body className="antialiased">{children}</body>
    </html>
  );
}
