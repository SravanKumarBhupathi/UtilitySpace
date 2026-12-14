import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChevronRight,
  GraduationCap,
  Timer,
  BookOpen,
  Layers,
  FileText,
  Calculator,
  Camera,
  FileImage,
  ArrowRight,
  Lock,
  Zap,
  CheckCircle2,
} from "lucide-react";

const STUDENT_UTILITIES = [
  {
    id: "pomodoro-timer",
    title: "Pomodoro Study Timer",
    description:
      "Customizable 25/5 or 50/10 focus sprints with Web Audio chime alerts, daily focused-minutes stats, and a persistent study task checklist.",
    href: "/tools/student/pomodoro-timer",
    badge: "Focus & Time",
    icon: Timer,
    accent: "bg-orange-500/10 text-orange-600",
  },
  {
    id: "citation-generator",
    title: "Citation Generator (APA, MLA, IEEE)",
    description:
      "Generate accurate APA 7th, MLA 9th, Chicago, IEEE, and BibTeX citations for websites, books, journals, and videos, plus export your reference list.",
    href: "/tools/student/citation-generator",
    badge: "Research & Writing",
    icon: BookOpen,
    accent: "bg-blue-500/10 text-blue-600",
  },
  {
    id: "flashcard-maker",
    title: "Flashcard & Active Recall Maker",
    description:
      "Create custom study decks, bulk-import Term | Definition notes, shuffle cards, and track mastery percentage directly in your browser.",
    href: "/tools/student/flashcard-maker",
    badge: "Memory & Revision",
    icon: Layers,
    accent: "bg-emerald-500/10 text-emerald-600",
  },
  {
    id: "essay-analyzer",
    title: "Essay & Speech Analyzer",
    description:
      "Real-time word count progress bar, Flesch-Kincaid grade level, speech presentation duration, and overused repeated-word detector.",
    href: "/tools/student/essay-analyzer",
    badge: "Assignments",
    icon: FileText,
    accent: "bg-purple-500/10 text-purple-600",
  },
];

const ACADEMIC_COMPANIONS = [
  {
    title: "All-in-One Unit Converter",
    description: "Convert Length, Weight, Temp, Area, Volume, Speed, and Data Storage.",
    href: "/tools/student/unit-converter",
    icon: Calculator,
  },
  {
    title: "GPA Calculator",
    description: "Calculate semester Grade Point Average with custom course credits.",
    href: "/calculators/gpa",
    icon: Calculator,
  },
  {
    title: "CGPA Calculator",
    description: "Compute cumulative GPA across semesters and convert to percentage.",
    href: "/calculators/cgpa",
    icon: GraduationCap,
  },
  {
    title: "Attendance Calculator",
    description: "Find exact classes needed to hit 75% or 85% attendance targets.",
    href: "/calculators/attendance",
    icon: CheckCircle2,
  },
  {
    title: "Exam Percentage Calculator",
    description: "Convert total marks and subject scores into percentages instantly.",
    href: "/calculators/exam-percentage",
    icon: Calculator,
  },
  {
    title: "Exam Photo & Signature Studio",
    description: "Prepare verified photos & signatures for SSC, RRB, IBPS, and UPSC portals.",
    href: "/exam-tools",
    icon: Camera,
  },
  {
    title: "Image to PDF Converter",
    description: "Combine assignment scans, notes, and certificates into one PDF.",
    href: "/tools/pdf/image-to-pdf",
    icon: FileImage,
  },
];

export default function StudentToolsPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 md:py-16 min-h-[calc(100vh-theme(spacing.16)-theme(spacing.40))] bg-background">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-1 text-sm text-secondary-text mb-8">
        <Link href="/tools" className="hover:text-primary transition-colors">
          Tools
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">Student</span>
      </nav>

      {/* Header */}
      <header className="mb-12 max-w-3xl">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-primary/10 text-primary rounded-xl">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            Student Tools
          </h1>
        </div>
        <p className="text-xl text-secondary-text leading-relaxed mb-6">
          Practical, distraction-free study, writing, citation, and academic utilities built for high school, college, and competitive exam students.
        </p>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-secondary-text">
          <span className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-emerald-500" /> Saved locally in your browser
          </span>
          <span className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-emerald-500" /> Zero signups or paywalls
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Works on desktop &amp; mobile
          </span>
        </div>
      </header>

      {/* Primary Interactive Student Tools */}
      <section className="mb-16">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
          Study, Citation &amp; Writing Studios
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STUDENT_UTILITIES.map((tool) => {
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
                      <h3 className="font-heading font-bold text-xl text-foreground mb-2 group-hover:text-primary transition-colors">
                        {tool.title}
                      </h3>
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

      {/* Essential Academic Calculators & Exam Companions */}
      <section className="pt-10 border-t border-border">
        <div className="mb-6">
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Essential Academic Calculators &amp; Exam Utilities
          </h2>
          <p className="text-sm text-secondary-text mt-1">
            Quick access to GPA/CGPA, attendance tracking, and exam document preparation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ACADEMIC_COMPANIONS.map((item) => {
            const IconComp = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group block">
                <Card className="h-full hover:border-primary/50 hover:shadow-sm transition-all bg-card">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold text-base text-foreground group-hover:text-primary transition-colors mb-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-secondary-text leading-relaxed">
                        {item.description}
                      </p>
                    </div>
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
