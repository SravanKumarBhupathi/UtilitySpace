import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "File Metadata & Magic Bytes Inspector — Free Online Tool",
  description: "Inspect real file signatures (magic bytes), MIME types, exact byte sizes, modification timestamps, and safe previews without uploading files.",
  alternates: {
    canonical: "https://utilityspace.online/tools/files/file-inspector",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
