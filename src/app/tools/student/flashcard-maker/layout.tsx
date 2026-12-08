import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flashcard & Active Recall Study Maker — Free Online Study Decks",
  description: "Create, import, shuffle, and study custom flashcard decks with active recall tracking. Saved locally in your browser with zero signups.",
  alternates: {
    canonical: "https://utilityspace.online/tools/student/flashcard-maker",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
