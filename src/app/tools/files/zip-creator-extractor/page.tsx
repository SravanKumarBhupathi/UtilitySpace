"use client";

import { useState, ChangeEvent } from "react";
import JSZip from "jszip";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Download, Archive, Trash2, FolderOpen, FileArchive, AlertCircle } from "lucide-react";

interface ExtractedEntry {
  name: string;
  dir: boolean;
  size: number;
  zipObject: JSZip.JSZipObject;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

export default function ZipCreatorExtractorPage() {
  const [mode, setMode] = useState<"create" | "extract">("create");

  // Create mode state
  const [filesToZip, setFilesToZip] = useState<File[]>([]);
  const [archiveName, setArchiveName] = useState("utilityspace-archive.zip");
  const [compressionLevel, setCompressionLevel] = useState<number>(6);
  const [creating, setCreating] = useState(false);

  // Extract mode state
  const [zipFileName, setZipFileName] = useState<string | null>(null);
  const [extractedEntries, setExtractedEntries] = useState<ExtractedEntry[]>([]);
  const [extractError, setExtractError] = useState<string | null>(null);

  const handleAddFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;
    setFilesToZip((prev) => [...prev, ...Array.from(selected)]);
  };

  const removeFileToZip = (idx: number) => {
    setFilesToZip((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateZip = async () => {
    if (filesToZip.length === 0) return;
    setCreating(true);
    try {
      const zip = new JSZip();
      filesToZip.forEach((file) => {
        zip.file(file.name, file);
      });

      const blob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: compressionLevel },
      });

      const safeName = archiveName.trim().endsWith(".zip")
        ? archiveName.trim()
        : `${archiveName.trim() || "archive"}.zip`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = safeName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setCreating(false);
    }
  };

  const handleSelectZip = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtractError(null);
    setZipFileName(file.name);

    try {
      const zip = await JSZip.loadAsync(file);
      const entries: ExtractedEntry[] = [];
      zip.forEach((relativePath, zipEntry) => {
        const meta = zipEntry as unknown as { _data?: { uncompressedSize?: number } };
        entries.push({
          name: relativePath,
          dir: zipEntry.dir,
          size: meta._data?.uncompressedSize || 0,
          zipObject: zipEntry,
        });
      });
      setExtractedEntries(entries);
    } catch {
      setExtractError("Unable to read this archive. Please ensure it is a valid, unencrypted .zip file.");
      setExtractedEntries([]);
    }
  };

  const downloadSingleEntry = async (entry: ExtractedEntry) => {
    const blob = await entry.zipObject.async("blob");
    const fileName = entry.name.split("/").pop() || entry.name;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const totalInputBytes = filesToZip.reduce((acc, f) => acc + f.size, 0);

  const howToSteps = [
    "Choose 'Create ZIP' to bundle multiple files into a single archive, or 'Extract ZIP' to inspect and download files inside an existing .zip archive.",
    "Select your files from your device—nothing is uploaded to any server.",
    "Adjust compression level (1 = fastest, 9 = smallest size) and click Create & Download .ZIP.",
  ];

  const faqs = [
    {
      question: "Is there a file size limit for creating or extracting ZIP archives?",
      answer:
        "Because all DEFLATE compression runs directly in your browser's local RAM via JSZip, there are no artificial server upload caps. Practical limits depend only on your device's available browser memory (typically 500 MB–1 GB+).",
    },
    {
      question: "Can it extract password-protected ZIP files?",
      answer:
        "Standard client-side JSZip supports unencrypted ZIP archives. Encrypted archives require native desktop utilities like 7-Zip or macOS Archive Utility.",
    },
  ];

  return (
    <ToolLayout
      title="ZIP Archive Creator & Extractor"
      description="Bundle multiple files into a compressed .ZIP archive or inspect and extract files from existing ZIP archives 100% locally in your browser."
      category="Files"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="space-y-6">
        {/* Mode Switch */}
        <div className="inline-flex p-1 rounded-xl bg-muted border border-border">
          <button
            type="button"
            onClick={() => setMode("create")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              mode === "create"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-secondary-text hover:text-foreground"
            }`}
          >
            <FileArchive className="w-3.5 h-3.5" /> Create ZIP Archive
          </button>
          <button
            type="button"
            onClick={() => setMode("extract")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              mode === "extract"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-secondary-text hover:text-foreground"
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" /> Extract / Inspect ZIP
          </button>
        </div>

        {mode === "create" ? (
          <div className="space-y-6">
            <div className="p-8 bg-card rounded-2xl border-2 border-dashed border-border hover:border-primary/60 transition-colors text-center">
              <label className="cursor-pointer flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <Upload className="w-7 h-7" />
                </div>
                <div>
                  <p className="font-heading font-bold text-lg text-foreground">
                    Select files to bundle into a .ZIP
                  </p>
                  <p className="text-xs text-secondary-text mt-1">
                    Add documents, photos, PDFs, or code files — compressed locally in your browser
                  </p>
                </div>
                <input type="file" multiple onChange={handleAddFiles} className="hidden" />
                <span className="mt-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90">
                  Add Files
                </span>
              </label>
            </div>

            {filesToZip.length > 0 && (
              <div className="p-6 bg-card rounded-2xl border border-border shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <span className="font-heading font-bold text-sm text-foreground flex items-center gap-2">
                    <Archive className="w-4 h-4 text-primary" />
                    {filesToZip.length} {filesToZip.length === 1 ? "file" : "files"} selected ({formatBytes(totalInputBytes)})
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFilesToZip([])}
                    className="text-xs text-destructive h-7"
                  >
                    Clear All
                  </Button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {filesToZip.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-muted/40 border border-border text-xs"
                    >
                      <span className="font-medium text-foreground truncate flex-1">{file.name}</span>
                      <span className="font-mono text-secondary-text shrink-0">{formatBytes(file.size)}</span>
                      <button
                        type="button"
                        onClick={() => removeFileToZip(idx)}
                        className="text-secondary-text hover:text-destructive p-1"
                        aria-label="Remove file"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
                  <div>
                    <Label htmlFor="zip-name" className="text-xs font-semibold text-secondary-text mb-1 block">
                      Archive Filename
                    </Label>
                    <Input
                      id="zip-name"
                      value={archiveName}
                      onChange={(e) => setArchiveName(e.target.value)}
                      className="h-9 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <Label htmlFor="zip-level" className="text-xs font-semibold text-secondary-text mb-1 block">
                      Compression Level ({compressionLevel})
                    </Label>
                    <input
                      id="zip-level"
                      type="range"
                      min={1}
                      max={9}
                      value={compressionLevel}
                      onChange={(e) => setCompressionLevel(Number(e.target.value))}
                      className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary mt-2.5"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleCreateZip}
                  disabled={creating}
                  className="w-full font-semibold"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {creating ? "Compressing Archive..." : "Create & Download .ZIP"}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-8 bg-card rounded-2xl border-2 border-dashed border-border hover:border-primary/60 transition-colors text-center">
              <label className="cursor-pointer flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <FolderOpen className="w-7 h-7" />
                </div>
                <div>
                  <p className="font-heading font-bold text-lg text-foreground">
                    Select a .ZIP archive to inspect &amp; extract
                  </p>
                  <p className="text-xs text-secondary-text mt-1">
                    Preview contents and extract individual files locally without uploading
                  </p>
                </div>
                <input type="file" accept=".zip,application/zip" onChange={handleSelectZip} className="hidden" />
                <span className="mt-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90">
                  Open .ZIP File
                </span>
              </label>
            </div>

            {extractError && (
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{extractError}</span>
              </div>
            )}

            {extractedEntries.length > 0 && (
              <div className="p-6 bg-card rounded-2xl border border-border shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="font-heading font-bold text-sm text-foreground">
                    {zipFileName} ({extractedEntries.filter((e) => !e.dir).length} files)
                  </span>
                </div>

                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {extractedEntries
                    .filter((e) => !e.dir)
                    .map((entry) => (
                      <div
                        key={entry.name}
                        className="flex items-center justify-between gap-3 p-3 rounded-lg bg-muted/40 border border-border text-xs"
                      >
                        <span className="font-mono text-foreground truncate flex-1">{entry.name}</span>
                        <span className="font-mono text-secondary-text shrink-0">{formatBytes(entry.size)}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => downloadSingleEntry(entry)}
                          className="h-7 text-xs shrink-0"
                        >
                          <Download className="w-3 h-3 mr-1" /> Extract
                        </Button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
