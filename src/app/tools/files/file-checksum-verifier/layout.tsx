import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "File Checksum & Hash Verifier — SHA-256, SHA-512, SHA-1",
  description: "Compute SHA-256, SHA-512, and SHA-1 cryptographic hashes for any file locally in your browser and verify checksum integrity against expected values.",
  alternates: {
    canonical: "https://utilityspace.online/tools/files/file-checksum-verifier",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
