"use client";

import { useState, ChangeEvent } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Upload, CopyCheck, AlertCircle, Trash2, Files } from "lucide-react";

interface FileGroup {
  hash: string;
  size: number;
  files: { name: string; path: string }[];
}

function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function DuplicateFileFinderPage() {
  const [scanning, setScanning] = useState(false);
  const [totalScanned, setTotalScanned] = useState(0);
  const [duplicateGroups, setDuplicateGroups] = useState<FileGroup[]>([]);

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setScanning(true);
    setTotalScanned(fileList.length);

    try {
      const map = new Map<string, FileGroup>();
      const files = Array.from(fileList);

      for (const file of files) {
        const buf = await file.arrayBuffer();
        const digest = await crypto.subtle.digest("SHA-256", buf);
        const hash = bufferToHex(digest);
        const relPath = (file as unknown as { webkitRelativePath?: string }).webkitRelativePath || file.name;

        const existing = map.get(hash);
        if (existing) {
          existing.files.push({ name: file.name, path: relPath });
        } else {
          map.set(hash, {
            hash,
            size: file.size,
            files: [{ name: file.name, path: relPath }],
          });
        }
      }

      const dupes = Array.from(map.values()).filter((g) => g.files.length > 1);
      setDuplicateGroups(dupes);
    } finally {
      setScanning(false);
    }
  };

  const wastedBytes = duplicateGroups.reduce(
    (acc, g) => acc + g.size * (g.files.length - 1),
    0
  );

  const howToSteps = [
    "Select multiple files from your computer to scan.",
    "Our browser engine hashes every file's binary content using SHA-256 locally.",
    "Review grouped exact duplicates—even if files were renamed like 'report (1).pdf'.",
  ];

  const faqs = [
    {
      question: "How does it detect duplicates if filenames are different?",
      answer:
        "Instead of comparing filenames, it computes a cryptographic SHA-256 hash of each file's actual binary bytes. Two files with identical content always produce the exact same SHA-256 hash.",
    },
    {
      question: "Are my personal files uploaded anywhere during scanning?",
      answer:
        "No. All hashing occurs 100% locally in your browser's memory using the Web Crypto API.",
    },
  ];

  return (
    <ToolLayout
      title="Duplicate File Finder (SHA-256 Scanner)"
      description="Find exact duplicate files across multiple selections by comparing SHA-256 binary content hashes 100% locally in your browser."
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
                {scanning ? "Scanning files with SHA-256..." : "Select multiple files to find duplicates"}
              </p>
              <p className="text-xs text-secondary-text mt-1">
                Hold Ctrl / Cmd or Shift to select dozens of files at once — zero uploads
              </p>
            </div>
            <input type="file" multiple onChange={handleFiles} className="hidden" />
            <span className="mt-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90">
              Select Files
            </span>
          </label>
        </div>

        {totalScanned > 0 && !scanning && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-card rounded-xl border border-border">
                <span className="text-xs text-secondary-text block mb-1">Files Scanned</span>
                <span className="font-heading text-2xl font-bold text-foreground">{totalScanned}</span>
              </div>
              <div className="p-4 bg-card rounded-xl border border-border">
                <span className="text-xs text-secondary-text block mb-1">Duplicate Groups</span>
                <span className="font-heading text-2xl font-bold text-primary">{duplicateGroups.length}</span>
              </div>
              <div className="p-4 bg-card rounded-xl border border-border">
                <span className="text-xs text-secondary-text block mb-1">Recoverable Space</span>
                <span className="font-heading text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {formatBytes(wastedBytes)}
                </span>
              </div>
            </div>

            {duplicateGroups.length === 0 ? (
              <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-700 dark:text-emerald-300 text-sm font-medium flex items-center gap-3">
                <CopyCheck className="w-5 h-5 shrink-0" />
                <span>Zero exact duplicates found across {totalScanned} scanned files!</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading font-bold text-base text-foreground flex items-center gap-2">
                    <Files className="w-4 h-4 text-primary" /> Exact Duplicate Matches
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setTotalScanned(0);
                      setDuplicateGroups([]);
                    }}
                    className="text-xs text-secondary-text"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Clear
                  </Button>
                </div>

                {duplicateGroups.map((group, idx) => (
                  <div key={group.hash} className="p-5 bg-card rounded-2xl border border-border space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5 text-xs">
                      <span className="font-bold text-foreground flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-500" />
                        Group #{idx + 1} ({group.files.length} identical copies • {formatBytes(group.size)} each)
                      </span>
                      <span className="font-mono text-[11px] text-secondary-text">
                        SHA-256: {group.hash.slice(0, 16)}...
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-xs font-mono">
                      {group.files.map((f, fIdx) => (
                        <li key={fIdx} className="p-2 rounded bg-muted/40 text-foreground break-all">
                          {f.path}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
