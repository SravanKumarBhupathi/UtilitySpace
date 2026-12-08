"use client";

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, Check, Plus, Trash2, BookOpen, Download, Sparkles } from "lucide-react";

type SourceType = "website" | "book" | "journal" | "video";
type CitationStyle = "APA" | "MLA" | "Chicago" | "IEEE" | "BibTeX";

interface SavedCitation {
  id: string;
  style: CitationStyle;
  formatted: string;
}

export default function CitationGeneratorPage() {
  const [sourceType, setSourceType] = useState<SourceType>("website");
  const [style, setStyle] = useState<CitationStyle>("APA");

  const [firstName, setFirstName] = useState("Jane");
  const [lastName, setLastName] = useState("Doe");
  const [title, setTitle] = useState("Understanding Compound Interest and Long-Term Wealth");
  const [containerTitle, setContainerTitle] = useState("UtilitySpace Financial Guides");
  const [publisher, setPublisher] = useState("UtilitySpace");
  const [year, setYear] = useState("2026");
  const [monthDay, setMonthDay] = useState("November 24");
  const [volume, setVolume] = useState("12");
  const [issue, setIssue] = useState("3");
  const [pages, setPages] = useState("45-58");
  const [url, setUrl] = useState("https://utilityspace.online/blog/why-the-first-100k-is-the-hardest-math-of-compounding-guide");

  const [bibliography, setBibliography] = useState<SavedCitation[]>([]);
  const [copiedSingle, setCopiedSingle] = useState(false);
  const [copiedList, setCopiedList] = useState(false);

  const formattedCitation = useMemo(() => {
    const f = firstName.trim();
    const l = lastName.trim();
    const initial = f ? `${f[0].toUpperCase()}.` : "";
    const t = title.trim() || "Untitled Source";
    const c = containerTitle.trim();
    const pub = publisher.trim();
    const y = year.trim() || "n.d.";
    const md = monthDay.trim();
    const u = url.trim();

    if (style === "BibTeX") {
      const key = `${(l || "author").toLowerCase().replace(/[^a-z0-9]/g, "")}${y}`;
      const entryType = sourceType === "book" ? "book" : sourceType === "journal" ? "article" : "misc";
      return `@${entryType}{${key},\n  author = {${l}${f ? `, ${f}` : ""}},\n  title = {${t}},\n  year = {${y}},${
        c ? `\n  journal = {${c}},` : ""
      }${pub ? `\n  publisher = {${pub}},` : ""}${u ? `\n  howpublished = {\\url{${u}}}` : ""}\n}`;
    }

    if (style === "APA") {
      const authorStr = l ? (initial ? `${l}, ${initial}` : l) : pub || "Anonymous";
      const dateStr = md && sourceType !== "book" ? `(${y}, ${md})` : `(${y})`;
      if (sourceType === "book") {
        return `${authorStr} ${dateStr}. ${t}. ${pub || c}.${u ? ` ${u}` : ""}`;
      }
      if (sourceType === "journal") {
        return `${authorStr} ${dateStr}. ${t}. ${c || pub}, ${volume}(${issue}), ${pages}.${u ? ` ${u}` : ""}`;
      }
      return `${authorStr} ${dateStr}. ${t}. ${c || pub}.${u ? ` ${u}` : ""}`;
    }

    if (style === "MLA") {
      const authorStr = l ? (f ? `${l}, ${f}` : l) : "";
      const prefix = authorStr ? `${authorStr}. ` : "";
      if (sourceType === "book") {
        return `${prefix}${t}. ${pub || c}, ${y}.`;
      }
      if (sourceType === "journal") {
        return `${prefix}"${t}." ${c || pub}, vol. ${volume}, no. ${issue}, ${y}, pp. ${pages}.${u ? ` ${u}.` : ""}`;
      }
      return `${prefix}"${t}." ${c || pub}, ${md ? `${md} ` : ""}${y}${u ? `, ${u}` : ""}.`;
    }

    if (style === "Chicago") {
      const authorStr = l ? (f ? `${l}, ${f}` : l) : "";
      const prefix = authorStr ? `${authorStr}. ` : "";
      if (sourceType === "book") {
        return `${prefix}${t}. ${pub || c}, ${y}.`;
      }
      if (sourceType === "journal") {
        return `${prefix}"${t}." ${c || pub} ${volume}, no. ${issue} (${y}): ${pages}.${u ? ` ${u}.` : ""}`;
      }
      return `${prefix}"${t}." ${c || pub}. ${md ? `${md}, ` : ""}${y}.${u ? ` ${u}.` : ""}`;
    }

    // IEEE
    const ieeeAuthor = f && l ? `${initial} ${l}` : l || pub || "Author";
    if (sourceType === "book") {
      return `[1] ${ieeeAuthor}, ${t}. ${pub || c}, ${y}.`;
    }
    if (sourceType === "journal") {
      return `[1] ${ieeeAuthor}, "${t}," ${c || pub}, vol. ${volume}, no. ${issue}, pp. ${pages}, ${y}.`;
    }
    return `[1] ${ieeeAuthor}, "${t}," ${c || pub}, ${y}. [Online]. Available: ${u || "N/A"}`;
  }, [sourceType, style, firstName, lastName, title, containerTitle, publisher, year, monthDay, volume, issue, pages, url]);

  const copySingle = () => {
    navigator.clipboard.writeText(formattedCitation);
    setCopiedSingle(true);
    setTimeout(() => setCopiedSingle(false), 2000);
  };

  const addToBibliography = () => {
    setBibliography((prev) => [
      ...prev,
      { id: String(Date.now()), style, formatted: formattedCitation },
    ]);
  };

  const removeCitation = (id: string) => {
    setBibliography((prev) => prev.filter((item) => item.id !== id));
  };

  const copyAllBibliography = () => {
    const text = bibliography.map((b) => b.formatted).join("\n\n");
    navigator.clipboard.writeText(text);
    setCopiedList(true);
    setTimeout(() => setCopiedList(false), 2000);
  };

  const downloadBibliography = () => {
    const text = bibliography.map((b) => b.formatted).join("\n\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `bibliography-${style.toLowerCase()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const howToSteps = [
    "Choose your source type (Website, Book, Journal Article, or Video) and citation style (APA 7, MLA 9, Chicago, IEEE, or BibTeX).",
    "Fill in the author, title, publication, date, and URL fields.",
    "Copy the live formatted citation immediately or click 'Add to Reference List' to assemble your full bibliography.",
    "Export or copy your complete sorted reference list into Google Docs, Word, or LaTeX.",
  ];

  const faqs = [
    {
      question: "Which citation style should I use for my assignment?",
      answer:
        "Use APA 7th for psychology, education, nursing, and social sciences; MLA 9th for English, literature, and humanities; Chicago for history and publishing; and IEEE or BibTeX for computer science and engineering papers.",
    },
    {
      question: "Are my citations or research sources saved on any server?",
      answer:
        "No. All citation formatting happens instantaneously in your browser using client-side JavaScript.",
    },
  ];

  return (
    <ToolLayout
      title="APA, MLA, Chicago & IEEE Citation Generator"
      description="Create properly formatted academic citations and export a complete bibliography in APA 7th, MLA 9th, Chicago, IEEE, and BibTeX formats."
      category="Student"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Inputs */}
          <div className="lg:col-span-7 p-6 bg-card rounded-2xl border border-border shadow-sm space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-semibold text-foreground mb-1.5 block">Source Type</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["website", "book", "journal", "video"] as SourceType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSourceType(t)}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold capitalize transition-all ${
                        sourceType === t
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background border-border text-secondary-text hover:text-foreground"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="cit-style" className="text-xs font-semibold text-foreground mb-1.5 block">
                  Citation Style
                </Label>
                <select
                  id="cit-style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value as CitationStyle)}
                  className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-semibold"
                >
                  <option value="APA">APA 7th Edition</option>
                  <option value="MLA">MLA 9th Edition</option>
                  <option value="Chicago">Chicago 17th Edition</option>
                  <option value="IEEE">IEEE</option>
                  <option value="BibTeX">BibTeX (LaTeX)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-semibold text-secondary-text mb-1 block">Author First Name</Label>
                <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs font-semibold text-secondary-text mb-1 block">Author Last Name</Label>
                <Input value={lastName} onChange={(e) => setLastName(e.target.value)} className="h-9 text-sm" />
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-secondary-text mb-1 block">Title of Article / Book / Video</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} className="h-9 text-sm" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-semibold text-secondary-text mb-1 block">
                  {sourceType === "journal" ? "Journal Name" : "Website / Site Name"}
                </Label>
                <Input value={containerTitle} onChange={(e) => setContainerTitle(e.target.value)} className="h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs font-semibold text-secondary-text mb-1 block">Publisher / Organization</Label>
                <Input value={publisher} onChange={(e) => setPublisher(e.target.value)} className="h-9 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <Label className="text-xs font-semibold text-secondary-text mb-1 block">Year</Label>
                <Input value={year} onChange={(e) => setYear(e.target.value)} className="h-9 text-sm font-mono" />
              </div>
              <div>
                <Label className="text-xs font-semibold text-secondary-text mb-1 block">Month / Day</Label>
                <Input value={monthDay} onChange={(e) => setMonthDay(e.target.value)} className="h-9 text-sm" />
              </div>
              {sourceType === "journal" && (
                <>
                  <div>
                    <Label className="text-xs font-semibold text-secondary-text mb-1 block">Vol / Issue</Label>
                    <div className="flex gap-1">
                      <Input value={volume} onChange={(e) => setVolume(e.target.value)} className="h-9 text-xs font-mono" />
                      <Input value={issue} onChange={(e) => setIssue(e.target.value)} className="h-9 text-xs font-mono" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-secondary-text mb-1 block">Pages</Label>
                    <Input value={pages} onChange={(e) => setPages(e.target.value)} className="h-9 text-sm font-mono" />
                  </div>
                </>
              )}
            </div>

            {sourceType !== "book" && (
              <div>
                <Label className="text-xs font-semibold text-secondary-text mb-1 block">URL / DOI</Label>
                <Input value={url} onChange={(e) => setUrl(e.target.value)} className="h-9 text-xs font-mono" />
              </div>
            )}
          </div>

          {/* Live Output Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 bg-card rounded-2xl border border-border shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="font-heading font-bold text-sm text-foreground">
                    Formatted {style} Citation
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-muted/40 border border-border font-mono text-xs sm:text-sm leading-relaxed text-foreground whitespace-pre-wrap break-words select-all">
                {formattedCitation}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Button onClick={copySingle} variant="outline" className="w-full text-xs font-semibold">
                  {copiedSingle ? (
                    <>
                      <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy Citation
                    </>
                  )}
                </Button>
                <Button onClick={addToBibliography} className="w-full text-xs font-semibold">
                  <Plus className="w-3.5 h-3.5 mr-1.5" /> Add to Reference List
                </Button>
              </div>
            </div>

            {/* Bibliography Builder */}
            <div className="p-6 bg-card rounded-2xl border border-border shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-sm text-foreground flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-primary" />
                  Reference List ({bibliography.length})
                </h3>
                {bibliography.length > 0 && (
                  <div className="flex gap-1.5">
                    <Button variant="outline" size="sm" onClick={copyAllBibliography} className="h-7 text-xs">
                      {copiedList ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </Button>
                    <Button variant="outline" size="sm" onClick={downloadBibliography} className="h-7 text-xs">
                      <Download className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>

              {bibliography.length === 0 ? (
                <p className="text-xs text-secondary-text py-4 text-center">
                  Click &quot;Add to Reference List&quot; to build your Works Cited / Bibliography.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto">
                  {bibliography.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg bg-muted/30 border border-border flex items-start justify-between gap-2 text-xs"
                    >
                      <span className="font-mono text-foreground break-words flex-1">{item.formatted}</span>
                      <button
                        type="button"
                        onClick={() => removeCitation(item.id)}
                        className="text-secondary-text hover:text-destructive shrink-0"
                        aria-label="Remove citation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
