import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChevronRight,
  Files,
  Archive,
  ShieldCheck,
  FileSearch,
  CopyCheck,
  ArrowRight,
  Lock,
  Zap,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Receipt,
} from "lucide-react";

const FILE_UTILITIES = [
  {
    id: "invoice-generator",
    title: "Free PDF Invoice Generator",
    description:
      "Create crisp, watermark-free A4 PDF invoices for freelance work and small business billing with tax, discount, and multi-currency support.",
    href: "/tools/files/invoice-generator",
    badge: "Business & Billing",
    icon: Receipt,
    accent: "bg-orange-500/10 text-orange-600",
  },
  {
    id: "zip-creator-extractor",
    title: "ZIP Archive Creator & Extractor",
    description:
      "Bundle multiple files into a compressed .ZIP archive or inspect and extract files from any existing ZIP archive right in your browser.",
    href: "/tools/files/zip-creator-extractor",
    badge: "Archives",
    icon: Archive,
    accent: "bg-amber-500/10 text-amber-600",
  },
  {
    id: "file-checksum-verifier",
    title: "File Checksum & Hash Verifier",
    description:
      "Compute SHA-256, SHA-512, and SHA-1 cryptographic digests locally and verify file integrity against expected publisher hashes.",
    href: "/tools/files/file-checksum-verifier",
    badge: "Security",
    icon: ShieldCheck,
    accent: "bg-emerald-500/10 text-emerald-600",
  },
  {
    id: "file-inspector",
    title: "File Metadata & Magic Bytes Inspector",
    description:
      "Inspect real binary file headers (magic bytes), MIME types, exact byte sizes, and detect disguised/renamed file extensions.",
    href: "/tools/files/file-inspector",
    badge: "Diagnostics",
    icon: FileSearch,
    accent: "bg-sky-500/10 text-sky-600",
  },
  {
    id: "duplicate-file-finder",
    title: "Duplicate File Finder",
    description:
      "Scan multiple files using SHA-256 content hashing to spot identical duplicate copies and calculate recoverable storage space.",
    href: "/tools/files/duplicate-file-finder",
    badge: "Cleanup",
    icon: CopyCheck,
    accent: "bg-violet-500/10 text-violet-600",
  },
];

const RELATED_FILE_CATEGORIES = [
  {
    title: "PDF Tools",
    description: "Merge, split, compress, rotate, and extract pages from PDFs.",
    href: "/tools/pdf",
    icon: FileText,
  },
  {
    title: "Image Tools",
    description: "Compress, resize, crop, and convert JPG, PNG, and WebP images.",
    href: "/tools/images",
    icon: ImageIcon,
  },
];

export default function FileToolsPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 md:py-16 min-h-[calc(100vh-theme(spacing.16)-theme(spacing.40))] bg-background">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-1 text-sm text-secondary-text mb-8">
        <Link href="/tools" className="hover:text-primary transition-colors">
          Tools
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">Files</span>
      </nav>

      {/* Header */}
      <header className="mb-12 max-w-3xl">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-primary/10 text-primary rounded-xl">
            <Files className="w-8 h-8" />
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            File Tools
          </h1>
        </div>
        <p className="text-xl text-secondary-text leading-relaxed mb-6">
          Fast, private browser utilities to archive ZIP files, verify SHA-256 checksums, inspect binary magic bytes, and catch duplicate files locally.
        </p>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-secondary-text">
          <span className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-emerald-500" /> 100% On-Device Processing
          </span>
          <span className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-emerald-500" /> Zero File Size Upload Caps
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Instant Download
          </span>
        </div>
      </header>

      {/* Primary File Tools */}
      <section className="mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FILE_UTILITIES.map((tool) => {
            const IconComp = tool.icon;
            return (
              <Link key={tool.id} href={tool.href} className="group block">
                <Card className="h-full hover:border-primary/50 hover:shadow-md transition-all flex flex-col bg-card">
                  <CardContent className="p-7 flex flex-col h-full justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${tool.accent}`}>
                          <IconComp className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-muted text-secondary-text">
                          {tool.badge}
                        </span>
                      </div>
                      <h2 className="font-heading font-bold text-xl text-foreground mb-2 group-hover:text-primary transition-colors">
                        {tool.title}
                      </h2>
                      <p className="text-sm text-secondary-text leading-relaxed">
                        {tool.description}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-border flex items-center text-sm font-semibold text-primary">
                      Open Tool <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Related File Suites */}
      <section className="pt-10 border-t border-border">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
          Specialized Document &amp; Media Suites
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {RELATED_FILE_CATEGORIES.map((cat) => {
            const IconComp = cat.icon;
            return (
              <Link key={cat.href} href={cat.href} className="group block">
                <Card className="hover:border-primary/50 hover:shadow-sm transition-all bg-card">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-primary/10 text-primary shrink-0">
                      <IconComp className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-heading font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                        {cat.title}
                      </h3>
                      <p className="text-sm text-secondary-text">{cat.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-secondary-text group-hover:text-primary" />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
