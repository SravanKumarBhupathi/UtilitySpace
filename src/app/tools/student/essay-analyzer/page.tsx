"use client";

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, Clock, Mic, Trash2, Sparkles, BookOpen } from "lucide-react";

const SAMPLE_ESSAY = `Artificial intelligence has fundamentally reshaped how university students research, write, and synthesize complex information. While automated tools can rapidly generate outlines or summarize dense academic papers, genuine critical thinking still requires active human engagement.

When students rely blindly on generated text without checking primary sources, subtle factual errors and shallow arguments slip into their work. Conversely, using analytical utilities to verify readability, eliminate repetitive filler words, and organize structured citations strengthens both clarity and academic integrity.`;

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

const STOP_WORDS = new Set([
  "the", "and", "to", "of", "a", "in", "is", "it", "that", "for", "on", "with", "as", "are",
  "was", "were", "be", "this", "by", "or", "an", "at", "from", "but", "not", "they", "which",
  "can", "have", "has", "their", "into", "when", "how", "more", "than", "also", "been", "its",
]);

export default function EssayAnalyzerPage() {
  const [text, setText] = useState(SAMPLE_ESSAY);
  const [targetWords, setTargetWords] = useState("500");

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const charWithSpaces = text.length;
    const charNoSpaces = text.replace(/\s+/g, "").length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;

    // Reading (220 wpm) & Speaking (130 wpm) time
    const readMinutes = Math.ceil(wordCount / 220);
    const speakSeconds = Math.round((wordCount / 130) * 60);
    const speakMins = Math.floor(speakSeconds / 60);
    const speakRemSecs = speakSeconds % 60;

    // Flesch-Kincaid Grade Level
    let gradeLevel = 0;
    if (wordCount > 0 && sentences > 0) {
      const totalSyllables = words.reduce((acc, w) => acc + countSyllables(w), 0);
      gradeLevel = Math.max(
        0,
        Number((0.39 * (wordCount / sentences) + 11.8 * (totalSyllables / wordCount) - 15.59).toFixed(1))
      );
    }

    // Repeated non-stop words
    const freq: Record<string, number> = {};
    words.forEach((w) => {
      const clean = w.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (clean.length >= 4 && !STOP_WORDS.has(clean)) {
        freq[clean] = (freq[clean] || 0) + 1;
      }
    });
    const topWords = Object.entries(freq)
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    const target = Math.max(1, parseInt(targetWords, 10) || 500);
    const goalPct = Math.min(100, Math.round((wordCount / target) * 100));

    return {
      wordCount,
      charWithSpaces,
      charNoSpaces,
      sentences,
      paragraphs,
      readMinutes,
      speakLabel: `${speakMins}m ${speakRemSecs}s`,
      gradeLevel,
      topWords,
      target,
      goalPct,
    };
  }, [text, targetWords]);

  const howToSteps = [
    "Paste your essay, research draft, or speech script into the editor.",
    "Set your assignment's target word count (e.g., 500, 1000, or 2500 words) to track progress.",
    "Check the Flesch-Kincaid Grade Level and Estimated Speaking Time for presentations.",
    "Review the Repeated Words detector to replace overused words with stronger vocabulary.",
  ];

  const faqs = [
    {
      question: "What is a good Flesch-Kincaid Grade Level for college essays?",
      answer:
        "Most clear, persuasive college essays and professional reports score between Grade 10 and Grade 14. Overly long, tangled sentences push the score above 16, making prose harder to read.",
    },
    {
      question: "Is my essay stored or checked for plagiarism on any server?",
      answer:
        "No. Everything executes 100% locally in your browser's memory. Your assignments and drafts are never uploaded or stored.",
    },
  ];

  return (
    <ToolLayout
      title="Essay Word Counter, Readability & Speech Analyzer"
      description="Track assignment word targets, Flesch-Kincaid grade level, speech presentation duration, and overused words in real time."
      category="Student"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="space-y-6">
        {/* Top Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-card rounded-xl border border-border shadow-sm">
            <span className="text-xs text-secondary-text block mb-1">Words</span>
            <span className="font-heading text-2xl font-extrabold text-primary">{stats.wordCount}</span>
          </div>
          <div className="p-4 bg-card rounded-xl border border-border shadow-sm">
            <span className="text-xs text-secondary-text block mb-1">Characters</span>
            <span className="font-heading text-2xl font-bold text-foreground">{stats.charWithSpaces}</span>
          </div>
          <div className="p-4 bg-card rounded-xl border border-border shadow-sm">
            <span className="text-xs text-secondary-text flex items-center gap-1 mb-1">
              <BookOpen className="w-3.5 h-3.5 text-emerald-500" /> Grade Level
            </span>
            <span className="font-heading text-2xl font-bold text-foreground">
              {stats.gradeLevel}
            </span>
          </div>
          <div className="p-4 bg-card rounded-xl border border-border shadow-sm">
            <span className="text-xs text-secondary-text flex items-center gap-1 mb-1">
              <Mic className="w-3.5 h-3.5 text-amber-500" /> Speech Time
            </span>
            <span className="font-heading text-2xl font-bold text-foreground">{stats.speakLabel}</span>
          </div>
        </div>

        {/* Target Word Progress */}
        <div className="p-5 bg-card rounded-xl border border-border shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Label htmlFor="target-words" className="text-xs font-semibold text-foreground">
                Target Word Count:
              </Label>
              <Input
                id="target-words"
                type="number"
                min={50}
                value={targetWords}
                onChange={(e) => setTargetWords(e.target.value)}
                className="w-28 h-8 font-mono text-xs"
              />
            </div>
            <span className="text-xs font-bold text-primary">
              {stats.wordCount} / {stats.target} words ({stats.goalPct}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                stats.goalPct >= 100 ? "bg-emerald-500" : "bg-primary"
              }`}
              style={{ width: `${stats.goalPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Editor */}
          <div className="lg:col-span-8 p-5 bg-card rounded-2xl border border-border shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-primary" /> Essay / Draft Editor
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setText(SAMPLE_ESSAY)} className="h-7 text-xs">
                  <Sparkles className="w-3 h-3 mr-1 text-primary" /> Sample
                </Button>
                <Button variant="outline" size="sm" onClick={() => setText("")} className="h-7 text-xs text-destructive">
                  <Trash2 className="w-3 h-3 mr-1" /> Clear
                </Button>
              </div>
            </div>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type your essay, report, or presentation script here..."
              rows={14}
              className="w-full p-4 rounded-xl border border-border bg-background text-sm leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Detailed Insights */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-5 bg-card rounded-2xl border border-border shadow-sm space-y-3 text-xs">
              <h3 className="font-heading font-bold text-sm text-foreground border-b border-border pb-2">
                Document Structure
              </h3>
              <div className="flex justify-between">
                <span className="text-secondary-text">Sentences</span>
                <span className="font-mono font-bold text-foreground">{stats.sentences}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-text">Paragraphs</span>
                <span className="font-mono font-bold text-foreground">{stats.paragraphs}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-text">Chars (no spaces)</span>
                <span className="font-mono font-bold text-foreground">{stats.charNoSpaces}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-text flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Silent Read Time
                </span>
                <span className="font-mono font-bold text-foreground">{stats.readMinutes} min</span>
              </div>
            </div>

            <div className="p-5 bg-card rounded-2xl border border-border shadow-sm space-y-3">
              <h3 className="font-heading font-bold text-sm text-foreground border-b border-border pb-2">
                Repeated Words (4+ chars)
              </h3>
              {stats.topWords.length === 0 ? (
                <p className="text-xs text-secondary-text">
                  No frequently repeated words detected yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {stats.topWords.map(([word, count]) => (
                    <span
                      key={word}
                      className="text-xs px-2.5 py-1 rounded-full bg-muted border border-border font-medium text-foreground"
                    >
                      {word} <span className="text-primary font-mono font-bold">×{count}</span>
                    </span>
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
