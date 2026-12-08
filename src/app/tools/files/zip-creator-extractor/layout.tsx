import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ZIP Archive Creator & Extractor — Free & Client-Side",
  description: "Compress multiple files into a ZIP archive or extract and inspect existing ZIP files directly in your browser with zero server uploads.",
  alternates: {
    canonical: "https://utilityspace.online/tools/files/zip-creator-extractor",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
