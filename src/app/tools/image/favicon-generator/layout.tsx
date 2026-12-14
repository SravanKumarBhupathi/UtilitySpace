import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Favicon & App Icon Generator — Browser Tab Preview & ZIP",
  description: "Generate website favicons (16x16, 32x32, 48x48), Apple Touch Icons (180x180), and PWA icons (192x192, 512x512) from any image or emoji with live browser tab preview.",
  alternates: {
    canonical: "https://utilityspace.online/tools/image/favicon-generator",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
