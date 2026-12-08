import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Citation Generator — APA 7, MLA 9, Chicago & IEEE Formats",
  description: "Generate accurate APA 7th, MLA 9th, Chicago, IEEE, and BibTeX citations for websites, books, journals, and videos. Build and export your bibliography 100% free.",
  alternates: {
    canonical: "https://utilityspace.online/tools/student/citation-generator",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
