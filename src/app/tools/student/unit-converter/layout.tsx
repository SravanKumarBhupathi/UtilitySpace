import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All-in-One Unit Converter — Length, Weight, Temp, Area & Data",
  description: "Convert units instantly across Length, Weight, Temperature, Area, Volume, Speed, and Digital Storage. Free, accurate, and 100% browser-based.",
  alternates: {
    canonical: "https://utilityspace.online/tools/student/unit-converter",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
