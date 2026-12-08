import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "File Tools — ZIP Creator, Checksum Verifier & File Inspector",
  description: "Free, 100% private client-side file utilities: create or extract ZIP archives, verify SHA-256/SHA-512 checksums, inspect file magic bytes, and find duplicate files locally.",
  alternates: {
    canonical: "https://utilityspace.online/tools/files",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
