import type { Metadata } from "next";
import Link from "next/link";
import { guides } from "@/data/guides";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, BookOpen, Sparkles, Flame, Wallet, ShieldCheck } from "lucide-react";
import { GuidesListClient } from "./client-list";

export const metadata: Metadata = {
  title: "Practical Guides & Playbooks — Finance, Security, Career & Tech",
  description: "Explore practical step-by-step guides and playbooks on personal finance, digital security, career negotiation, productivity, exam document prep, and everyday tech workflows.",
  alternates: {
    canonical: "https://utilityspace.online/guides",
  },
};

export default function GuidesIndex() {
  const featuredIds = [
    "how-to-build-a-zero-based-monthly-budget",
    "how-to-secure-your-digital-life-2fa-passkeys-and-backups",
  ];
  const featuredGuides = guides.filter((g) => featuredIds.includes(g.id));

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 border-b border-border bg-card text-center">
        <div className="container mx-auto max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Step-by-Step Playbooks &amp; Tutorials
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            Practical Guides &amp; Playbooks
          </h1>
          <p className="text-lg md:text-xl text-secondary-text leading-relaxed max-w-3xl mx-auto">
            Clear, actionable guides covering personal finance, digital privacy, career negotiation, focus habits, exam preparation, and everyday digital workflows.
          </p>
        </div>
      </section>

      {/* Featured Playbooks Spotlight */}
      {featuredGuides.length > 0 && (
        <section className="py-14 px-4 border-b border-border bg-background">
          <div className="container mx-auto max-w-7xl space-y-8">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-primary" />
              <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                Featured Playbooks
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredGuides.map((guide) => {
                const isFinance = guide.category === "Personal Finance";
                return (
                  <Link key={guide.id} href={guide.href} className="group block">
                    <Card className="h-full border-border bg-card hover:border-primary/50 hover:shadow-lg transition-all overflow-hidden">
                      <CardContent className="p-7 md:p-8 flex flex-col h-full justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-3 mb-5">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-primary/10 text-primary">
                              {isFinance ? (
                                <Wallet className="w-3.5 h-3.5" />
                              ) : (
                                <ShieldCheck className="w-3.5 h-3.5" />
                              )}
                              {guide.category}
                            </span>
                            <span className="text-xs font-medium text-secondary-text flex items-center gap-1">
                              <BookOpen className="w-3.5 h-3.5" /> Essential Guide
                            </span>
                          </div>
                          <h3 className="font-heading font-bold text-2xl text-foreground mb-3 group-hover:text-primary transition-colors">
                            {guide.title}
                          </h3>
                          <p className="text-base text-secondary-text leading-relaxed">
                            {guide.description}
                          </p>
                        </div>

                        <div className="mt-8 pt-4 border-t border-border flex items-center font-bold text-primary group-hover:underline">
                          Open Complete Playbook{" "}
                          <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Searchable & Filterable Guides Grid */}
      <section className="py-16 px-4 bg-card flex-1">
        <div className="container mx-auto max-w-7xl">
          <GuidesListClient initialGuides={guides} />
        </div>
      </section>
    </div>
  );
}
