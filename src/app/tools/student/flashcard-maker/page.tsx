"use client";

import { useState, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  RotateCw,
  Shuffle,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Layers,
  Sparkles,
} from "lucide-react";

interface Flashcard {
  id: string;
  front: string;
  back: string;
  mastered: boolean;
}

const STARTER_DECK: Flashcard[] = [
  {
    id: "1",
    front: "What is Active Recall?",
    back: "A learning principle where you actively stimulate memory during study (testing yourself with flashcards) rather than passively re-reading notes.",
    mastered: false,
  },
  {
    id: "2",
    front: "What is the Big-O time complexity of Binary Search?",
    back: "O(log n) — it halves the remaining sorted search space on every comparison.",
    mastered: false,
  },
  {
    id: "3",
    front: "What does the Mifflin-St Jeor equation calculate?",
    back: "Basal Metabolic Rate (BMR) — the baseline calories burned at rest based on weight, height, age, and biological sex.",
    mastered: false,
  },
  {
    id: "4",
    front: "What is Spaced Repetition?",
    back: "Reviewing difficult concepts at increasing time intervals just before you are likely to forget them, maximizing long-term retention.",
    mastered: false,
  },
];

export default function FlashcardMakerPage() {
  const [cards, setCards] = useState<Flashcard[]>(STARTER_DECK);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [showBulkImport, setShowBulkImport] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("utilityspace_flashcards_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setCards(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("utilityspace_flashcards_v1", JSON.stringify(cards));
    } catch {
      // ignore storage errors
    }
  }, [cards]);

  const activeCard = cards[currentIndex] || null;
  const masteredCount = cards.filter((c) => c.mastered).length;
  const masteryPct = cards.length > 0 ? Math.round((masteredCount / cards.length) * 100) : 0;

  const goNext = () => {
    if (!cards.length) return;
    setIsFlipped(false);
    setCurrentIndex((i) => (i + 1) % cards.length);
  };

  const goPrev = () => {
    if (!cards.length) return;
    setIsFlipped(false);
    setCurrentIndex((i) => (i - 1 + cards.length) % cards.length);
  };

  const markStatus = (mastered: boolean) => {
    if (!activeCard) return;
    setCards((prev) =>
      prev.map((c, idx) => (idx === currentIndex ? { ...c, mastered } : c))
    );
    goNext();
  };

  const shuffleDeck = () => {
    const copy = [...cards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setCards(copy);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const addCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    const item: Flashcard = {
      id: String(Date.now()),
      front: newFront.trim(),
      back: newBack.trim(),
      mastered: false,
    };
    setCards((prev) => [...prev, item]);
    setNewFront("");
    setNewBack("");
  };

  const handleBulkImport = () => {
    const lines = bulkText.split(/\r?\n/).filter((l) => l.includes("|"));
    const imported: Flashcard[] = lines.map((line, i) => {
      const [front, ...rest] = line.split("|");
      return {
        id: `${Date.now()}-${i}`,
        front: front.trim(),
        back: rest.join("|").trim(),
        mastered: false,
      };
    });
    if (imported.length > 0) {
      setCards((prev) => [...prev, ...imported]);
      setBulkText("");
      setShowBulkImport(false);
    }
  };

  const deleteCard = (id: string) => {
    setCards((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (currentIndex >= next.length) {
        setCurrentIndex(Math.max(0, next.length - 1));
      }
      return next;
    });
    setIsFlipped(false);
  };

  const resetProgress = () => {
    setCards((prev) => prev.map((c) => ({ ...c, mastered: false })));
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const howToSteps = [
    "Click the study flashcard to flip between Question (Front) and Answer (Back).",
    "Mark each card as 'Got It' or 'Review Again' to track your mastery percentage.",
    "Add your own flashcards individually or bulk-import notes using 'Term | Definition' format.",
    "Use Shuffle to randomize card order and eliminate sequence memorization.",
  ];

  const faqs = [
    {
      question: "Where are my flashcards stored?",
      answer:
        "All flashcard decks and mastery progress are saved strictly in your local browser storage (localStorage). Nothing is uploaded to remote servers.",
    },
    {
      question: "How do I bulk-import cards quickly from my notes?",
      answer:
        "Click 'Bulk Import', paste lines formatted as 'Term | Definition' (one card per line), and click Import Cards.",
    },
  ];

  return (
    <ToolLayout
      title="Flashcard & Active Recall Study Maker"
      description="Create custom study decks, bulk-import notes, shuffle cards, and practice active recall directly in your browser."
      category="Student"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="space-y-8">
        {/* Study Stage */}
        <div className="p-6 md:p-8 bg-card rounded-2xl border border-border shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                Card {cards.length > 0 ? currentIndex + 1 : 0} of {cards.length}
              </span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Mastery: {masteryPct}% ({masteredCount}/{cards.length})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={shuffleDeck} className="h-8 text-xs">
                <Shuffle className="w-3.5 h-3.5 mr-1.5" /> Shuffle
              </Button>
              <Button variant="outline" size="sm" onClick={resetProgress} className="h-8 text-xs">
                <RotateCw className="w-3.5 h-3.5 mr-1.5" /> Reset Mastery
              </Button>
            </div>
          </div>

          {activeCard ? (
            <div className="space-y-5">
              {/* Interactive Flip Surface */}
              <button
                type="button"
                onClick={() => setIsFlipped((f) => !f)}
                className={`w-full min-h-[240px] p-8 rounded-2xl border-2 transition-all flex flex-col items-center justify-center text-center cursor-pointer ${
                  isFlipped
                    ? "bg-primary/5 border-primary/40"
                    : "bg-muted/30 border-border hover:border-primary/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase tracking-widest text-secondary-text mb-3">
                  {isFlipped ? "Answer (Click to flip back)" : "Question / Prompt (Click to reveal answer)"}
                </span>
                <p className="font-heading text-xl sm:text-2xl font-bold text-foreground max-w-2xl leading-relaxed">
                  {isFlipped ? activeCard.back : activeCard.front}
                </p>
              </button>

              {/* Recall Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button variant="outline" size="sm" onClick={goPrev}>
                  <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                </Button>

                <div className="flex items-center gap-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => markStatus(false)}
                    className="border-amber-500/40 text-amber-600 hover:bg-amber-500/10"
                  >
                    <XCircle className="w-4 h-4 mr-1.5" /> Review Again
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => markStatus(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1.5" /> Got It
                  </Button>
                </div>

                <Button variant="outline" size="sm" onClick={goNext}>
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-secondary-text">
              Your deck is empty. Add flashcards below to start studying!
            </div>
          )}
        </div>

        {/* Add Cards & Manage Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 p-6 bg-card rounded-2xl border border-border shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-foreground flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-primary" /> Add New Card
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowBulkImport((b) => !b)}
                className="h-7 text-xs text-primary"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1" />
                {showBulkImport ? "Single Mode" : "Bulk Import"}
              </Button>
            </div>

            {!showBulkImport ? (
              <form onSubmit={addCard} className="space-y-3">
                <div>
                  <Label className="text-xs text-secondary-text mb-1 block">Front (Question / Term)</Label>
                  <Input
                    value={newFront}
                    onChange={(e) => setNewFront(e.target.value)}
                    placeholder="e.g. What is photosynthesis?"
                    className="text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs text-secondary-text mb-1 block">Back (Answer / Definition)</Label>
                  <textarea
                    value={newBack}
                    onChange={(e) => setNewBack(e.target.value)}
                    placeholder="Enter the answer..."
                    rows={3}
                    className="w-full p-2.5 rounded-lg border border-border bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <Button type="submit" className="w-full text-xs font-semibold">
                  <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Flashcard
                </Button>
              </form>
            ) : (
              <div className="space-y-3">
                <Label className="text-xs text-secondary-text block">
                  Paste one card per line using <code>Term | Definition</code>
                </Label>
                <textarea
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  rows={5}
                  placeholder={"Mitosis | Cell division yielding two identical daughter cells\nOsmosis | Diffusion of water across a semipermeable membrane"}
                  className="w-full p-2.5 rounded-lg border border-border bg-background text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Button onClick={handleBulkImport} className="w-full text-xs font-semibold">
                  Import Cards
                </Button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 p-6 bg-card rounded-2xl border border-border shadow-sm space-y-4">
            <h3 className="font-heading font-bold text-base text-foreground flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-primary" /> Deck Cards ({cards.length})
            </h3>
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {cards.map((c, idx) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl border border-border bg-muted/30 flex items-start justify-between gap-3 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setIsFlipped(false);
                    }}
                    className="text-left flex-1 min-w-0"
                  >
                    <div className="font-semibold text-foreground flex items-center gap-2">
                      <span>{c.front}</span>
                      {c.mastered && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-bold">
                          Mastered
                        </span>
                      )}
                    </div>
                    <p className="text-secondary-text mt-1 line-clamp-1">{c.back}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCard(c.id)}
                    className="text-secondary-text hover:text-destructive p-1 shrink-0"
                    aria-label="Delete flashcard"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
