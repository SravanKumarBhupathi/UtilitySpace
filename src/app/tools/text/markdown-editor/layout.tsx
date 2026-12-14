import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Online Markdown Editor & Live HTML Exporter — Free & Private",
  description: "Write Markdown with split-screen live preview, formatting toolbar, word count, and one-click export to clean HTML or .md files in your browser.",
  alternates: {
    canonical: "https://utilityspace.online/tools/text/markdown-editor",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
