import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Duplicate File Finder — Local SHA-256 Content Scanner",
  description: "Scan folders or multiple files in your browser using SHA-256 content hashing to spot exact duplicate files even if they have different names.",
  alternates: {
    canonical: "https://utilityspace.online/tools/files/duplicate-file-finder",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
