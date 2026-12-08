import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Student Tools — Free Online Study, Citation & Academic Utilities",
  description: "Free, private online tools built for students: Pomodoro Study Timer, APA/MLA/IEEE Citation Generator, Flashcard Active Recall Maker, Essay Analyzer, GPA/CGPA & Attendance Calculators.",
  alternates: {
    canonical: "https://utilityspace.online/tools/student",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
