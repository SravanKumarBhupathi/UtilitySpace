import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Invoice Generator — Create & Download PDF Invoices Online",
  description: "Create clean, professional PDF invoices for freelance work and small businesses in seconds. Supports USD, EUR, GBP, INR, taxes, discounts, and 100% private browser PDF export.",
  alternates: {
    canonical: "https://utilityspace.online/tools/files/invoice-generator",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
