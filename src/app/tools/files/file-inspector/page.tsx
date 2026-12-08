"use client";

import { useState, ChangeEvent } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Upload, FileSearch, ShieldAlert, CheckCircle2 } from "lucide-react";

interface InspectedFile {
  name: string;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  lastModified: string;
  magicHex: string;
  detectedSignature: string;
  extensionMatchesSignature: boolean | null;
  textPreview: string | null;
}

function detectMagicSignature(hex: string): { label: string; expectedExts: string[] } {
  if (hex.startsWith("25 50 44 46")) return { label: "PDF Document (%PDF)", expectedExts: ["pdf"] };
  if (hex.startsWith("89 50 4E 47 0D 0A 1A 0A")) return { label: "PNG Image", expectedExts: ["png"] };
  if (hex.startsWith("FF D8 FF")) return { label: "JPEG Image", expectedExts: ["jpg", "jpeg"] };
  if (hex.startsWith("47 49 46 38")) return { label: "GIF Image", expectedExts: ["gif"] };
  if (hex.startsWith("52 49 46 46") && hex.includes("57 45 42 50")) return { label: "WebP Image", expectedExts: ["webp"] };
  if (hex.startsWith("50 4B 03 04")) return { label: "ZIP / Office OpenXML Archive (ZIP/DOCX/XLSX)", expectedExts: ["zip", "docx", "xlsx", "pptx", "jar", "apk"] };
  if (hex.startsWith("4D 5A")) return { label: "Windows Executable / DLL (PE/MZ)", expectedExts: ["exe", "dll"] };
  if (hex.startsWith("7F 45 4C 46")) return { label: "Linux ELF Binary", expectedExts: ["elf", "so", "bin"] };
  if (hex.startsWith("1F 8B 08")) return { label: "GZIP Compressed Archive", expectedExts: ["gz", "tgz"] };
  if (hex.startsWith("49 44 33") || hex.startsWith("FF FB")) return { label: "MP3 Audio", expectedExts: ["mp3"] };
  return { label: "Plain Text or Unrecognized Binary Header", expectedExts: [] };
}

export default function FileInspectorPage() {
  const [info, setInfo] = useState<InspectedFile | null>(null);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const headerSlice = await file.slice(0, 16).arrayBuffer();
    const magicHex = Array.from(new Uint8Array(headerSlice))
      .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
      .join(" ");

    const ext = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() || "" : "";
    const sig = detectMagicSignature(magicHex);
    const matches = sig.expectedExts.length > 0 ? sig.expectedExts.includes(ext) : null;

    let textPreview: string | null = null;
    if (
      file.type.startsWith("text/") ||
      ["json", "csv", "md", "txt", "xml", "svg", "html", "js", "ts"].includes(ext)
    ) {
      const sliceText = await file.slice(0, 1500).text();
      textPreview = sliceText;
    }

    setInfo({
      name: file.name,
      extension: ext || "(none)",
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      lastModified: new Date(file.lastModified).toLocaleString(),
      magicHex,
      detectedSignature: sig.label,
      extensionMatchesSignature: matches,
      textPreview,
    });
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const howToSteps = [
    "Select any unknown, downloaded, or renamed file from your computer.",
    "Inspect the browser-reported MIME type, exact byte size, and first 16 Magic Bytes in hexadecimal.",
    "Verify whether the true binary signature matches the filename extension.",
  ];

  const faqs = [
    {
      question: "What are Magic Bytes in a file?",
      answer:
        "Magic bytes are the first few hexadecimal bytes inside a file header that identify its true format (for example, `25 50 44 46` means `%PDF`, and `89 50 4E 47` means PNG). Even if someone renames `virus.exe` to `invoice.pdf`, the magic bytes (`4D 5A`) expose its true binary type.",
    },
    {
      question: "Does this tool upload my files to inspect them?",
      answer:
        "Never. It only reads the first 16 bytes (and optional text snippet) locally inside your browser using the HTML5 File API.",
    },
  ];

  return (
    <ToolLayout
      title="File Metadata & Magic Bytes Inspector"
      description="Inspect real binary file signatures (magic bytes), MIME types, exact byte sizes, and extension authenticity 100% locally in your browser."
      category="Files"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="space-y-6">
        <div className="p-8 bg-card rounded-2xl border-2 border-dashed border-border hover:border-primary/60 transition-colors text-center">
          <label className="cursor-pointer flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Upload className="w-7 h-7" />
            </div>
            <div>
              <p className="font-heading font-bold text-lg text-foreground">
                Drop or select any file to inspect headers
              </p>
              <p className="text-xs text-secondary-text mt-1">
                Reads only local file headers in your browser — zero server transfer
              </p>
            </div>
            <input type="file" onChange={handleFile} className="hidden" />
            <span className="mt-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90">
              Inspect File
            </span>
          </label>
        </div>

        {info && (
          <div className="space-y-5">
            {info.extensionMatchesSignature !== null && (
              <div
                className={`p-4 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
                  info.extensionMatchesSignature
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                    : "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300"
                }`}
              >
                {info.extensionMatchesSignature ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Extension (.{info.extension}) matches the binary file signature ({info.detectedSignature}).</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>
                      Extension Mismatch Warning: Filename ends in .{info.extension}, but binary header indicates {info.detectedSignature}!
                    </span>
                  </>
                )}
              </div>
            )}

            <div className="p-6 bg-card rounded-2xl border border-border shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-border pb-3">
                <FileSearch className="w-4 h-4 text-primary" />
                <h3 className="font-heading font-bold text-sm text-foreground">File Properties</h3>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-muted/40 rounded-lg">
                  <dt className="text-secondary-text mb-0.5">File Name</dt>
                  <dd className="font-semibold text-foreground break-all">{info.name}</dd>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg">
                  <dt className="text-secondary-text mb-0.5">Exact Size</dt>
                  <dd className="font-mono font-bold text-foreground">
                    {formatBytes(info.sizeBytes)} ({info.sizeBytes.toLocaleString()} bytes)
                  </dd>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg">
                  <dt className="text-secondary-text mb-0.5">MIME Type</dt>
                  <dd className="font-mono text-foreground">{info.mimeType}</dd>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg">
                  <dt className="text-secondary-text mb-0.5">Last Modified</dt>
                  <dd className="text-foreground">{info.lastModified}</dd>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg sm:col-span-2">
                  <dt className="text-secondary-text mb-1">First 16 Magic Bytes (Hex) — {info.detectedSignature}</dt>
                  <dd className="font-mono text-primary font-bold tracking-wider">{info.magicHex}</dd>
                </div>
              </dl>
            </div>

            {info.textPreview && (
              <div className="p-5 bg-card rounded-2xl border border-border shadow-sm space-y-2">
                <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-secondary-text">
                  Text Header Preview (First 1,500 chars)
                </h4>
                <pre className="p-4 rounded-xl bg-muted/40 border border-border font-mono text-xs text-foreground overflow-x-auto max-h-64 whitespace-pre-wrap">
                  {info.textPreview}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
