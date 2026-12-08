"use client";

import { useState, ChangeEvent } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Copy, Check, ShieldCheck, AlertTriangle, FileCheck } from "lucide-react";

interface FileHashes {
  fileName: string;
  fileSize: number;
  sha1: string;
  sha256: string;
  sha512: string;
}

function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

export default function FileChecksumVerifierPage() {
  const [hashes, setHashes] = useState<FileHashes | null>(null);
  const [computing, setComputing] = useState(false);
  const [expectedHash, setExpectedHash] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setComputing(true);
    try {
      const buffer = await file.arrayBuffer();
      const [sha1Buf, sha256Buf, sha512Buf] = await Promise.all([
        crypto.subtle.digest("SHA-1", buffer),
        crypto.subtle.digest("SHA-256", buffer),
        crypto.subtle.digest("SHA-512", buffer),
      ]);

      setHashes({
        fileName: file.name,
        fileSize: file.size,
        sha1: bufferToHex(sha1Buf),
        sha256: bufferToHex(sha256Buf),
        sha512: bufferToHex(sha512Buf),
      });
    } finally {
      setComputing(false);
    }
  };

  const copyVal = (val: string, key: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const normalizedExpected = expectedHash.trim().toLowerCase();
  const matchAlgorithm =
    hashes && normalizedExpected
      ? hashes.sha256 === normalizedExpected
        ? "SHA-256"
        : hashes.sha512 === normalizedExpected
        ? "SHA-512"
        : hashes.sha1 === normalizedExpected
        ? "SHA-1"
        : null
      : null;

  const howToSteps = [
    "Select any local file (software installer, ISO image, ZIP archive, or document) from your device.",
    "Our browser Web Crypto engine computes SHA-256, SHA-512, and SHA-1 digests locally.",
    "Optionally paste the publisher's expected checksum hash to verify exact file integrity.",
    "Confirm the green MATCH badge before running or distributing the file.",
  ];

  const faqs = [
    {
      question: "Are large files uploaded to compute the SHA-256 hash?",
      answer:
        "No. Everything is calculated strictly on your device using your browser's native Web Crypto API (`crypto.subtle.digest`). Even sensitive installers and private backups never leave your computer.",
    },
    {
      question: "Why should I verify SHA-256 checksums?",
      answer:
        "Verifying a SHA-256 checksum guarantees that a downloaded file is bit-for-bit identical to the original publisher release—detecting both corrupted downloads and tampered/malicious binaries.",
    },
  ];

  return (
    <ToolLayout
      title="File Checksum & Hash Verifier"
      description="Compute SHA-256, SHA-512, and SHA-1 cryptographic hashes for any file locally in your browser and verify integrity against official checksums."
      category="Files"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="space-y-6">
        {/* Upload Area */}
        <div className="p-8 bg-card rounded-2xl border-2 border-dashed border-border hover:border-primary/60 transition-colors text-center">
          <label className="cursor-pointer flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Upload className="w-7 h-7" />
            </div>
            <div>
              <p className="font-heading font-bold text-lg text-foreground">
                {computing ? "Computing cryptographic hashes..." : "Choose a file to inspect checksums"}
              </p>
              <p className="text-xs text-secondary-text mt-1">
                100% local Web Crypto processing — zero server uploads
              </p>
            </div>
            <input type="file" onChange={handleFileSelect} className="hidden" />
            <span className="mt-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90">
              Select File
            </span>
          </label>
        </div>

        {/* Hash Results */}
        {hashes && (
          <div className="space-y-6">
            <div className="p-5 bg-card rounded-2xl border border-border shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileCheck className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-semibold text-sm text-foreground">{hashes.fileName}</div>
                  <div className="text-xs text-secondary-text font-mono">
                    {formatBytes(hashes.fileSize)} ({hashes.fileSize.toLocaleString()} bytes)
                  </div>
                </div>
              </div>
            </div>

            {/* Verify Against Expected Hash */}
            <div className="p-6 bg-card rounded-2xl border border-border shadow-sm space-y-3">
              <Label htmlFor="expected-hash" className="text-xs font-bold uppercase tracking-wider text-foreground block">
                Compare Against Expected Checksum (Optional)
              </Label>
              <Input
                id="expected-hash"
                value={expectedHash}
                onChange={(e) => setExpectedHash(e.target.value)}
                placeholder="Paste publisher SHA-256, SHA-512, or SHA-1 hash here..."
                className="font-mono text-xs"
              />

              {normalizedExpected && (
                <div
                  className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
                    matchAlgorithm
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : "bg-destructive/10 border-destructive/30 text-destructive"
                  }`}
                >
                  {matchAlgorithm ? (
                    <>
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>MATCH VERIFIED ({matchAlgorithm}) — File is 100% authentic and intact.</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>MISMATCH — The pasted checksum does not match SHA-256, SHA-512, or SHA-1 of this file.</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Computed Digests */}
            <div className="space-y-3">
              {[
                { label: "SHA-256", value: hashes.sha256, key: "sha256" },
                { label: "SHA-512", value: hashes.sha512, key: "sha512" },
                { label: "SHA-1", value: hashes.sha1, key: "sha1" },
              ].map((item) => (
                <div
                  key={item.key}
                  className="p-4 bg-card rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary block mb-1">
                      {item.label}
                    </span>
                    <code className="font-mono text-xs text-foreground break-all select-all">
                      {item.value}
                    </code>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyVal(item.value, item.key)}
                    className="h-8 text-xs shrink-0"
                  >
                    {copiedKey === item.key ? (
                      <>
                        <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 mr-1" /> Copy
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
