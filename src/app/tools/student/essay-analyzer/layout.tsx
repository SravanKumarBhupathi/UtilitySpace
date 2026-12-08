import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Essay Word Counter, Readability & Speech Time Analyzer",
  description: "Analyze essays and assignments in real time: track target word count progress, Flesch-Kincaid grade level, reading/speaking time, and overused repeated words.",
  alternates: {
    canonical: "https://utilityspace.online/tools/student/essay-analyzer",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
