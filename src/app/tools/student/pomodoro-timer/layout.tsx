import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pomodoro Study Timer & Session Tracker — Free Online Focus Clock",
  description: "Boost study focus with our customizable Pomodoro timer (25/5, 50/10, or custom intervals), study task checklist, audio chime alerts, and daily focused-minutes tracker.",
  alternates: {
    canonical: "https://utilityspace.online/tools/student/pomodoro-timer",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
