"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Search,
  BookOpen,
  Wallet,
  ShieldCheck,
  Briefcase,
  Brain,
  FileText,
  Image as ImageIcon,
  Type,
  Code,
  Calculator,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export interface GuideCardItem {
  id: string;
  title: string;
  description: string;
  category: string;
  href: string;
}

const getCategoryMeta = (category: string) => {
  switch (category) {
    case "Personal Finance":
      return {
        icon: Wallet,
        badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
        iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      };
    case "Digital Safety":
      return {
        icon: ShieldCheck,
        badgeClass: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
        iconBg: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
      };
    case "Career & Skills":
      return {
        icon: Briefcase,
        badgeClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
        iconBg: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      };
    case "Productivity & Health":
      return {
        icon: Brain,
        badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
        iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      };
    case "PDF":
      return {
        icon: FileText,
        badgeClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
        iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      };
    case "Images":
      return {
        icon: ImageIcon,
        badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
        iconBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
      };
    case "Text":
      return {
        icon: Type,
        badgeClass: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
        iconBg: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
      };
    case "Developer":
      return {
        icon: Code,
        badgeClass: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
        iconBg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
      };
    case "Math":
      return {
        icon: Calculator,
        badgeClass: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
        iconBg: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
      };
    default:
      return {
        icon: BookOpen,
        badgeClass: "bg-primary/10 text-primary border-primary/20",
        iconBg: "bg-primary/10 text-primary",
      };
  }
};

export function GuidesListClient({ initialGuides }: { initialGuides: GuideCardItem[] }) {
  const [query, setQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);

  const availableCategories = React.useMemo(
    () => Array.from(new Set(initialGuides.map((g) => g.category))),
    [initialGuides]
  );

  const filteredGuides = React.useMemo(() => {
    let list = initialGuides;
    if (selectedCategory) {
      list = list.filter((g) => g.category === selectedCategory);
    }
    if (!query.trim()) return list;
    const q = query.toLowerCase();
    return list.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    );
  }, [initialGuides, selectedCategory, query]);

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            All Guides &amp; Playbooks
          </h2>
          <p className="text-secondary-text mt-2">
            Browse step-by-step tutorials across personal finance, security, career growth, and digital workflows.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-text" />
          <Input
            placeholder="Search guides (e.g. budget, 2FA, PDF)..."
            className="pl-9 h-11 bg-background"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className={`text-xs sm:text-sm px-4 py-2 rounded-full border font-medium transition-colors ${
            !selectedCategory
              ? "bg-primary text-primary-foreground border-primary shadow-sm"
              : "bg-background border-border text-secondary-text hover:border-primary/50 hover:text-foreground"
          }`}
        >
          All Guides ({initialGuides.length})
        </button>
        {availableCategories.map((cat) => {
          const count = initialGuides.filter((g) => g.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs sm:text-sm px-4 py-2 rounded-full border font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-background border-border text-secondary-text hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Guides Grid */}
      {filteredGuides.length === 0 ? (
        <div className="py-16 text-center border-2 border-dashed border-border rounded-xl bg-background">
          <p className="text-secondary-text text-lg">
            No guides found matching &quot;{query}&quot;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory(null);
            }}
            className="mt-4 text-primary font-medium hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGuides.map((guide) => {
            const meta = getCategoryMeta(guide.category);
            const IconComp = meta.icon;
            return (
              <Link key={guide.id} href={guide.href} className="group block">
                <Card className="hover:border-primary/50 hover:shadow-md transition-all h-full bg-background flex flex-col">
                  <CardContent className="p-6 flex flex-col h-full justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span
                          className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${meta.badgeClass}`}
                        >
                          {guide.category}
                        </span>
                        <div className={`p-2 rounded-lg ${meta.iconBg}`}>
                          <IconComp className="w-4 h-4" />
                        </div>
                      </div>
                      <h3 className="font-heading font-bold text-lg text-foreground mb-2.5 group-hover:text-primary transition-colors line-clamp-2">
                        {guide.title}
                      </h3>
                      <p className="text-sm text-secondary-text leading-relaxed line-clamp-3">
                        {guide.description}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-sm font-semibold text-primary">
                      <span>Read Playbook</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
