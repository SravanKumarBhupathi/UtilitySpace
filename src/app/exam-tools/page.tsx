"use client";

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Search,
  Camera,
  PenTool,
  SlidersHorizontal,
  FileCheck2,
  ChevronRight,
  ShieldCheck,
  Lock,
  Zap,
  ArrowRight,
  BookOpen,
  FileText,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  AlertTriangle,
  Calculator,
  ClipboardCheck,
  Calendar,
} from 'lucide-react';
import {
  EXAM_CATEGORIES,
  EXAM_DATABASE,
  CATEGORY_DESCRIPTIONS,
  ExamCategory,
  DocumentRequirement,
  categoryToSlug,
} from '@/lib/data/exams';
import { convertUnitToPx } from '@/lib/image-utils';

const CHECKLIST_ITEMS = [
  {
    id: 'bg',
    label: 'Plain white or light-colored background with zero shadows or patterns',
  },
  {
    id: 'face',
    label: 'Neutral expression, both ears visible, no spectacles, sunglasses, or cap',
  },
  {
    id: 'sig',
    label: 'Signature in black/dark blue ink on unruled white paper (no BLOCK capital letters)',
  },
  {
    id: 'size',
    label: 'File size sits safely inside the exact KB window (e.g., 20–50 KB or 10–20 KB)',
  },
  {
    id: 'live',
    label: 'Checked whether the portal mandates Live Webcam Capture (e.g., SSC) vs file upload',
  },
  {
    id: 'copies',
    label: 'Saved 8–12 identical physical prints of the exact uploaded digital photograph',
  },
];

function formatDimLabel(req: DocumentRequirement): string {
  if (req.width && req.height) {
    return `${req.width} × ${req.height} ${req.unit}`;
  }
  return 'Auto / As per portal';
}

export default function ExamToolsLandingPage() {
  const activeExams = useMemo(() => EXAM_DATABASE.filter((e) => e.active), []);

  // Search & Category filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExamCategory | 'All'>('All');

  // Smart Spec Inspector state
  const [inspectorExamId, setInspectorExamId] = useState<string>(activeExams[0]?.id || '');

  // Smart DPI & Dimension Converter state
  const [dimUnit, setDimUnit] = useState<'cm' | 'mm' | 'inch' | 'px'>('cm');
  const [dimWidth, setDimWidth] = useState('3.5');
  const [dimHeight, setDimHeight] = useState('4.5');
  const [dimDpi, setDimDpi] = useState<number>(200);
  const [dimMinKB, setDimMinKB] = useState('20');
  const [dimMaxKB, setDimMaxKB] = useState('50');

  // Interactive Rejection Checklist state
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeExams.filter((e) => {
      const matchesCat = selectedCategory === 'All' || e.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.organization.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        (e.notificationNumber && e.notificationNumber.toLowerCase().includes(q))
      );
    });
  }, [activeExams, searchQuery, selectedCategory]);

  const inspectedExam = useMemo(
    () => activeExams.find((e) => e.id === inspectorExamId) || activeExams[0] || null,
    [activeExams, inspectorExamId]
  );

  const popularQuickChips = useMemo(() => {
    const preferredSlugs = ['ssc-cgl', 'ssc-chsl', 'rrb-ntpc', 'ibps-po', 'sbi-po', 'upsc-cse'];
    return preferredSlugs
      .map((slug) => activeExams.find((e) => e.slug === slug))
      .filter((e): e is NonNullable<typeof e> => Boolean(e));
  }, [activeExams]);

  const convertedPixels = useMemo(() => {
    const w = Math.max(1, parseFloat(dimWidth) || 0);
    const h = Math.max(1, parseFloat(dimHeight) || 0);
    const pxW = convertUnitToPx(w, dimUnit, dimDpi);
    const pxH = convertUnitToPx(h, dimUnit, dimDpi);
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const divisor = pxW > 0 && pxH > 0 ? gcd(pxW, pxH) : 1;
    return {
      pxW,
      pxH,
      ratio: `${Math.round(pxW / divisor)}:${Math.round(pxH / divisor)}`,
    };
  }, [dimWidth, dimHeight, dimUnit, dimDpi]);

  const completedChecklistCount = useMemo(
    () => CHECKLIST_ITEMS.filter((item) => checkedItems[item.id]).length,
    [checkedItems]
  );

  const toggleChecklist = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const faqs = [
    {
      q: 'Are my sensitive photos and signatures uploaded to your server?',
      a: 'Never. All document processing, cropping, compression, and signature enhancements run 100% on your device using client-side WebAssembly, Canvas, and HTML5 APIs. No files or personal data ever leave your browser.',
    },
    {
      q: 'How are the exam dimensions and file size limits verified?',
      a: 'Every exam preset is checked against official recruitment notifications (such as SSC, RRB CEN, IBPS CRP, SBI, APPSC, and UPSC notices). We record the exact notification number, source link, recruitment cycle, and verification date so you can cross-check with the active portal.',
    },
    {
      q: 'Does SSC still accept pre-scanned uploaded photographs?',
      a: 'No. On the updated SSC portal (ssc.gov.in), photograph capture is mandatory via live webcam or the official MySSC app. Upload is only required for your signature (10–20 KB). Our SSC presets clearly highlight this so you avoid application rejections.',
    },
    {
      q: 'What if my exam is not listed in the presets?',
      a: 'Use the Smart Dimension Converter below or open the Custom Document Studio directly. Enter exact millimeter, centimeter, pixel, or inch dimensions, select DPI (100, 200, 300), and define custom KB limits specified in your notification.',
    },
    {
      q: 'Can I add my name and date of capture to my photograph?',
      a: 'Yes. Whenever a notification requires your name and capture date printed at the bottom of your photo, toggle the Name & Date Stamp tool inside our Document Studio to apply a crisp white strip automatically.',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8 md:py-14 max-w-7xl">
      {/* Hero Section */}
      <section className="text-center mb-14 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-6">
          <ShieldCheck className="w-4 h-4" /> {activeExams.length} Official Exam Presets • 100% Client-Side
        </div>
        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-5">
          Exam Tools – Photo, Signature &amp; Document Studio
        </h1>
        <p className="text-lg md:text-xl text-secondary-text mb-8 leading-relaxed max-w-2xl mx-auto">
          Prepare portal-compliant photos, crisp signatures, and PDF documents for SSC, Railway, Banking, State PSC, and UPSC — zero server uploads, instant PASS/FAIL validation.
        </p>

        {/* Two Clear Entry Paths */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto mb-7">
          <Link
            href="#spec-inspector"
            className="flex items-center justify-center gap-2 px-6 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 shadow-sm transition-all text-base group"
          >
            <span>Inspect Exam Presets</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/exam-tools/studio"
            className="flex items-center justify-center gap-2 px-6 py-4 bg-card border-2 border-border hover:border-primary/60 text-foreground font-semibold rounded-xl hover:bg-muted/50 transition-all text-base group"
          >
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            <span>Open Custom Studio</span>
          </Link>
        </div>

        {/* Popular Exam Quick-Jump Chips */}
        {popularQuickChips.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            <span className="text-xs font-semibold text-secondary-text mr-1">Popular:</span>
            {popularQuickChips.map((exam) => (
              <Link
                key={exam.id}
                href={`/exam-tools/${categoryToSlug(exam.category)}/${exam.slug}`}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-card border border-border hover:border-primary/60 hover:text-primary transition-colors"
              >
                {exam.name}
              </Link>
            ))}
          </div>
        )}

        {/* Privacy Strip */}
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-secondary-text border-y border-border/60 py-4 max-w-3xl mx-auto">
          <span className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-500" /> 100% On-Device Processing
          </span>
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Zero Server Uploads
          </span>
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-500" /> Exact KB Binary Compression
          </span>
        </div>
      </section>

      {/* Smart Feature 1: Instant Exam Specification Inspector */}
      <section id="spec-inspector" className="mb-16 scroll-mt-24">
        <div className="bg-card border border-border rounded-3xl p-6 md:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-border mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-1">
                <Sparkles className="w-3.5 h-3.5" /> Smart Spec Inspector
              </div>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
                Instant Exam Requirements &amp; Studio Launcher
              </h2>
              <p className="text-sm text-secondary-text mt-1">
                Select any examination below to inspect exact photo/signature specs and launch directly into the studio.
              </p>
            </div>

            <div className="w-full lg:w-80">
              <Label htmlFor="inspector-select" className="text-xs font-semibold text-secondary-text mb-1.5 block">
                Choose Examination Preset
              </Label>
              <select
                id="inspector-select"
                value={inspectorExamId}
                onChange={(e) => setInspectorExamId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-border bg-background text-foreground text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {EXAM_CATEGORIES.map((cat) => {
                  const catList = activeExams.filter((e) => e.category === cat);
                  if (!catList.length) return null;
                  return (
                    <optgroup key={cat} label={cat}>
                      {catList.map((exam) => (
                        <option key={exam.id} value={exam.id}>
                          {exam.name} ({exam.recruitmentCycle})
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
          </div>

          {inspectedExam && (
            <div className="space-y-6">
              {/* Audit Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-muted/40 border border-border text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-foreground text-sm">{inspectedExam.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                    {inspectedExam.organization}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-background border border-border font-medium text-secondary-text">
                    Cycle: {inspectedExam.recruitmentCycle}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold ${
                      inspectedExam.verificationStatus === 'Verified for current cycle'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {inspectedExam.verificationStatus}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-secondary-text">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Checked: {inspectedExam.lastVerified}
                  </span>
                  {inspectedExam.sourceUrl && (
                    <a
                      href={inspectedExam.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      Official Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Photo & Signature Spec Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {inspectedExam.requirements.photo && (
                  <div className="p-5 rounded-2xl border border-border bg-background flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-orange-500/10 text-orange-600">
                            <Camera className="w-4 h-4" />
                          </div>
                          <h3 className="font-heading font-bold text-base text-foreground">
                            Photograph Specification
                          </h3>
                        </div>
                        <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-muted text-secondary-text">
                          {inspectedExam.requirements.photo.format.join(' / ')}
                        </span>
                      </div>

                      {inspectedExam.requirements.photo.liveCaptureRequired && (
                        <div className="mb-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            <strong>Live Webcam Capture Required:</strong> This portal captures your photo live during application. Keep these specs for offline reference.
                          </span>
                        </div>
                      )}

                      <dl className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 rounded-lg bg-muted/40">
                          <dt className="text-secondary-text mb-0.5">Dimensions</dt>
                          <dd className="font-mono font-bold text-foreground">
                            {formatDimLabel(inspectedExam.requirements.photo)}
                          </dd>
                        </div>
                        <div className="p-2.5 rounded-lg bg-muted/40">
                          <dt className="text-secondary-text mb-0.5">File Size Window</dt>
                          <dd className="font-mono font-bold text-foreground">
                            {inspectedExam.requirements.photo.minKB}–{inspectedExam.requirements.photo.maxKB} KB
                          </dd>
                        </div>
                        <div className="p-2.5 rounded-lg bg-muted/40 col-span-2">
                          <dt className="text-secondary-text mb-0.5">Background &amp; Overlay</dt>
                          <dd className="font-medium text-foreground">
                            {inspectedExam.requirements.photo.backgroundRequirement || 'Plain light/white background'}
                            {inspectedExam.requirements.photo.nameRequired || inspectedExam.requirements.photo.dateRequired
                              ? ' • Name/Date stamp required'
                              : ''}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <Button asChild className="w-full font-semibold">
                      <Link href={`/exam-tools/studio?exam=${inspectedExam.id}&type=photo`}>
                        Prepare Photo in Studio <ArrowRight className="w-4 h-4 ml-1.5" />
                      </Link>
                    </Button>
                  </div>
                )}

                {inspectedExam.requirements.signature && (
                  <div className="p-5 rounded-2xl border border-border bg-background flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600">
                            <PenTool className="w-4 h-4" />
                          </div>
                          <h3 className="font-heading font-bold text-base text-foreground">
                            Signature Specification
                          </h3>
                        </div>
                        <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-muted text-secondary-text">
                          {inspectedExam.requirements.signature.format.join(' / ')}
                        </span>
                      </div>

                      <dl className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 rounded-lg bg-muted/40">
                          <dt className="text-secondary-text mb-0.5">Dimensions</dt>
                          <dd className="font-mono font-bold text-foreground">
                            {formatDimLabel(inspectedExam.requirements.signature)}
                          </dd>
                        </div>
                        <div className="p-2.5 rounded-lg bg-muted/40">
                          <dt className="text-secondary-text mb-0.5">File Size Window</dt>
                          <dd className="font-mono font-bold text-foreground">
                            {inspectedExam.requirements.signature.minKB}–{inspectedExam.requirements.signature.maxKB} KB
                          </dd>
                        </div>
                        <div className="p-2.5 rounded-lg bg-muted/40 col-span-2">
                          <dt className="text-secondary-text mb-0.5">Ink &amp; Paper Rule</dt>
                          <dd className="font-medium text-foreground">
                            {inspectedExam.requirements.signature.backgroundRequirement ||
                              'Black/blue ink on plain unruled white paper (no block capitals)'}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <Button asChild variant="secondary" className="w-full font-semibold">
                      <Link href={`/exam-tools/studio?exam=${inspectedExam.id}&type=signature`}>
                        Prepare &amp; Clean Signature in Studio <ArrowRight className="w-4 h-4 ml-1.5" />
                      </Link>
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-secondary-text pt-1">
                <span>
                  {inspectedExam.notes || 'Always cross-check with your active recruitment notification before final upload.'}
                </span>
                <Link
                  href={`/exam-tools/${categoryToSlug(inspectedExam.category)}/${inspectedExam.slug}`}
                  className="text-primary font-semibold hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  Full {inspectedExam.name} Guide <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quick Tools Section */}
      <section className="mb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <h2 className="font-heading text-2xl md:text-3xl font-bold">Quick Utility Studios</h2>
            <p className="text-secondary-text text-sm mt-1">
              Direct tools to resize, clean up, compress, or validate any document in seconds.
            </p>
          </div>
          <Link
            href="/exam-tools/studio"
            className="text-sm font-medium text-primary hover:underline flex items-center gap-1"
          >
            Open Full Studio <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Link
            href="/exam-tools/studio?type=photo"
            className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all flex flex-col"
          >
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Camera className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-lg text-foreground mb-1 group-hover:text-primary transition-colors">
              Photo Resizer
            </h3>
            <p className="text-sm text-secondary-text flex-grow">
              Resize passport photos to exact mm, cm, or px dimensions with target KB compression and optional name/date stamp.
            </p>
            <div className="mt-4 pt-3 border-t border-border/50 text-xs font-semibold text-primary flex items-center gap-1">
              Resize Photo <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link
            href="/exam-tools/studio?type=signature"
            className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all flex flex-col"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <PenTool className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-lg text-foreground mb-1 group-hover:text-primary transition-colors">
              Signature Resizer
            </h3>
            <p className="text-sm text-secondary-text flex-grow">
              Enhance contrast, remove paper shadows with white-background thresholding, and compress signatures to 10–20 KB.
            </p>
            <div className="mt-4 pt-3 border-t border-border/50 text-xs font-semibold text-primary flex items-center gap-1">
              Enhance Signature <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link
            href="/tools/image/compressor"
            className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all flex flex-col"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-lg text-foreground mb-1 group-hover:text-primary transition-colors">
              Image Compressor
            </h3>
            <p className="text-sm text-secondary-text flex-grow">
              Reduce JPG, PNG, and WebP image sizes to strict portal limits (under 50 KB, 100 KB, or 200 KB) cleanly.
            </p>
            <div className="mt-4 pt-3 border-t border-border/50 text-xs font-semibold text-primary flex items-center gap-1">
              Compress Image <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link
            href="/exam-tools/studio"
            className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all flex flex-col"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-lg text-foreground mb-1 group-hover:text-primary transition-colors">
              Document Validator
            </h3>
            <p className="text-sm text-secondary-text flex-grow">
              Check dimensions, file size, aspect ratio, and format against exam criteria with instant PASS/FAIL checks.
            </p>
            <div className="mt-4 pt-3 border-t border-border/50 text-xs font-semibold text-primary flex items-center gap-1">
              Validate Document <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      {/* Smart Feature 2 & 3: DPI Dimension Converter + Pre-Upload Rejection Checklist */}
      <section className="mb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Smart DPI & Dimension Converter */}
        <div className="lg:col-span-6 p-6 md:p-7 rounded-3xl border border-border bg-card shadow-sm space-y-5">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Calculator className="w-5 h-5 text-primary" />
            <div>
              <h3 className="font-heading font-bold text-lg text-foreground">
                Smart Notification Dimension &amp; DPI Converter
              </h3>
              <p className="text-xs text-secondary-text">
                Convert cm, mm, or inches from any brochure into exact pixels and launch Studio pre-configured.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <Label htmlFor="dim-unit" className="text-xs font-semibold text-secondary-text mb-1 block">
                Unit
              </Label>
              <select
                id="dim-unit"
                value={dimUnit}
                onChange={(e) => setDimUnit(e.target.value as 'cm' | 'mm' | 'inch' | 'px')}
                className="w-full h-9 px-2.5 rounded-lg border border-border bg-background text-sm font-medium"
              >
                <option value="cm">cm</option>
                <option value="mm">mm</option>
                <option value="inch">inch</option>
                <option value="px">px</option>
              </select>
            </div>

            <div>
              <Label htmlFor="dim-w" className="text-xs font-semibold text-secondary-text mb-1 block">
                Width
              </Label>
              <Input
                id="dim-w"
                type="number"
                step="0.1"
                value={dimWidth}
                onChange={(e) => setDimWidth(e.target.value)}
                className="h-9 font-mono text-sm"
              />
            </div>

            <div>
              <Label htmlFor="dim-h" className="text-xs font-semibold text-secondary-text mb-1 block">
                Height
              </Label>
              <Input
                id="dim-h"
                type="number"
                step="0.1"
                value={dimHeight}
                onChange={(e) => setDimHeight(e.target.value)}
                className="h-9 font-mono text-sm"
              />
            </div>

            <div>
              <Label htmlFor="dim-dpi" className="text-xs font-semibold text-secondary-text mb-1 block">
                DPI
              </Label>
              <select
                id="dim-dpi"
                value={dimDpi}
                onChange={(e) => setDimDpi(Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg border border-border bg-background text-sm font-medium"
              >
                <option value={100}>100 DPI</option>
                <option value={200}>200 DPI</option>
                <option value={300}>300 DPI</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="dim-min-kb" className="text-xs font-semibold text-secondary-text mb-1 block">
                Min Size (KB)
              </Label>
              <Input
                id="dim-min-kb"
                type="number"
                value={dimMinKB}
                onChange={(e) => setDimMinKB(e.target.value)}
                className="h-9 font-mono text-sm"
              />
            </div>
            <div>
              <Label htmlFor="dim-max-kb" className="text-xs font-semibold text-secondary-text mb-1 block">
                Max Size (KB)
              </Label>
              <Input
                id="dim-max-kb"
                type="number"
                value={dimMaxKB}
                onChange={(e) => setDimMaxKB(e.target.value)}
                className="h-9 font-mono text-sm"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-primary block">
                Calculated Target Pixels
              </span>
              <span className="font-mono text-xl font-extrabold text-foreground">
                {convertedPixels.pxW} × {convertedPixels.pxH} px
              </span>
              <span className="text-xs text-secondary-text ml-2">
                (Ratio {convertedPixels.ratio})
              </span>
            </div>

            <Button asChild size="sm" className="font-semibold shrink-0">
              <Link
                href={`/exam-tools/studio?w=${convertedPixels.pxW}&h=${convertedPixels.pxH}&minKB=${dimMinKB || 20}&maxKB=${dimMaxKB || 50}`}
              >
                Launch in Studio <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Interactive Pre-Upload Rejection Checklist */}
        <div className="lg:col-span-6 p-6 md:p-7 rounded-3xl border border-border bg-card shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-emerald-500" />
              <div>
                <h3 className="font-heading font-bold text-lg text-foreground">
                  Pre-Upload Rejection Checklist
                </h3>
                <p className="text-xs text-secondary-text">
                  Verify these 6 checks before submitting your application to prevent scrutiny rejection.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              {completedChecklistCount} / {CHECKLIST_ITEMS.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {CHECKLIST_ITEMS.map((item) => {
              const isChecked = Boolean(checkedItems[item.id]);
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    isChecked
                      ? 'bg-emerald-500/5 border-emerald-500/30 text-foreground'
                      : 'bg-background border-border hover:bg-muted/40 text-secondary-text'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleChecklist(item.id)}
                    className="mt-0.5 h-4 w-4 rounded accent-emerald-600 shrink-0"
                  />
                  <span className={`text-xs sm:text-sm leading-snug ${isChecked ? 'line-through opacity-80' : ''}`}>
                    {item.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </section>

      {/* Select Exam & Search Section */}
      <section id="select-exam" className="mb-16 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h2 className="font-heading text-2xl md:text-3xl font-bold">
              Browse All Verified Examinations
            </h2>
            <p className="text-secondary-text text-sm mt-1">
              Filter by recruitment board or search by exam name and notification number.
            </p>
          </div>
          <div className="relative w-full md:w-96">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-secondary-text" />
            </div>
            <Input
              type="text"
              className="pl-10 h-11 bg-card"
              placeholder="Search e.g. SSC CGL, RRB NTPC, IBPS, UPSC..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`text-xs sm:text-sm px-4 py-2 rounded-full border font-medium transition-colors ${
              selectedCategory === 'All'
                ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                : 'bg-card border-border text-secondary-text hover:border-primary/50 hover:text-foreground'
            }`}
          >
            All Boards ({activeExams.length})
          </button>
          {EXAM_CATEGORIES.map((cat) => {
            const count = activeExams.filter((e) => e.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs sm:text-sm px-4 py-2 rounded-full border font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card border-border text-secondary-text hover:border-primary/50 hover:text-foreground'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Filtered Exam Results or Category Overview */}
        {searchQuery.trim() || selectedCategory !== 'All' ? (
          <div>
            {filteredExams.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredExams.map((exam) => (
                  <Link
                    key={exam.id}
                    href={`/exam-tools/${categoryToSlug(exam.category)}/${exam.slug}`}
                    className="block group"
                  >
                    <div className="bg-card hover:bg-card/90 border border-border rounded-2xl p-6 transition-all duration-200 h-full flex flex-col hover:border-primary/50 hover:shadow-md">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors line-clamp-1">
                          {exam.name}
                        </h3>
                        <span className="text-xs bg-muted px-2.5 py-1 rounded-md font-medium whitespace-nowrap shrink-0">
                          {exam.recruitmentCycle}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-primary mb-2">{exam.organization}</p>
                      <p className="text-sm text-secondary-text mb-4 line-clamp-2 flex-grow">
                        {exam.notes || 'Official notification specifications.'}
                      </p>
                      <div className="flex items-center justify-between text-xs pt-3 border-t border-border/50">
                        <span className="font-semibold text-primary flex items-center">
                          View Verified Specs <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                        </span>
                        <span className="text-secondary-text">{exam.category}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-muted/20 rounded-2xl border border-border">
                <p className="text-secondary-text mb-4">
                  No preset found for &quot;{searchQuery}&quot;. You can use our Custom Document Studio with your notification’s guidelines.
                </p>
                <div className="flex justify-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                    }}
                  >
                    Reset Filters
                  </Button>
                  <Button size="sm" asChild>
                    <Link href="/exam-tools/studio">Open Custom Studio</Link>
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {EXAM_CATEGORIES.map((category) => {
              const catExams = activeExams.filter((e) => e.category === category);
              const catSlug = categoryToSlug(category);
              return (
                <div
                  key={category}
                  className="bg-card border border-border rounded-2xl p-6 flex flex-col hover:border-primary/50 hover:shadow-md transition-all group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                      {category}
                    </span>
                    <span className="text-xs text-secondary-text font-medium">
                      {catExams.length} {catExams.length === 1 ? 'Exam' : 'Exams'}
                    </span>
                  </div>

                  <h3 className="font-heading text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {category} Exam Tools
                  </h3>

                  <p className="text-sm text-secondary-text mb-6 flex-grow leading-relaxed">
                    {CATEGORY_DESCRIPTIONS[category]}
                  </p>

                  <div className="space-y-2 mb-6">
                    {catExams.slice(0, 3).map((exam) => (
                      <Link
                        key={exam.id}
                        href={`/exam-tools/${catSlug}/${exam.slug}`}
                        className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-muted/40 hover:bg-muted text-foreground transition-colors"
                      >
                        <span className="font-medium truncate mr-2">{exam.name}</span>
                        <span className="text-secondary-text shrink-0">{exam.recruitmentCycle}</span>
                      </Link>
                    ))}
                  </div>

                  <Link
                    href={`/exam-tools/${catSlug}`}
                    className="flex items-center justify-center gap-1.5 w-full py-2.5 px-4 bg-muted text-foreground hover:bg-primary hover:text-primary-foreground font-medium rounded-xl text-sm transition-colors"
                  >
                    Explore {category} Presets <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* How It Works Section */}
      <section className="mb-16 bg-card border border-border rounded-3xl p-8 md:p-12">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Step-by-Step Workflow
          </span>
          <h2 className="font-heading text-3xl font-bold mt-2">How Document Preparation Works</h2>
          <p className="text-secondary-text text-sm mt-2">
            Complete your document adjustments in 4 simple steps without installing any software.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex flex-col items-start">
            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center mb-4 text-base shadow-sm">
              1
            </div>
            <h4 className="font-semibold text-base mb-1">Choose Exam or Custom</h4>
            <p className="text-sm text-secondary-text">
              Pick your recruitment exam to load verified rules, or enter custom px/cm and KB parameters in Custom Studio.
            </p>
          </div>

          <div className="flex flex-col items-start">
            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center mb-4 text-base shadow-sm">
              2
            </div>
            <h4 className="font-semibold text-base mb-1">Upload Photograph or Signature</h4>
            <p className="text-sm text-secondary-text">
              Drop your scanned photo or signature. Processing happens instantly on your device without leaving your browser.
            </p>
          </div>

          <div className="flex flex-col items-start">
            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center mb-4 text-base shadow-sm">
              3
            </div>
            <h4 className="font-semibold text-base mb-1">Crop, Clean &amp; Compress</h4>
            <p className="text-sm text-secondary-text">
              Frame with the interactive aspect-ratio crop box, remove signature shadows, and let our compressor reach target KB.
            </p>
          </div>

          <div className="flex flex-col items-start">
            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center mb-4 text-base shadow-sm">
              4
            </div>
            <h4 className="font-semibold text-base mb-1">Validate &amp; Download</h4>
            <p className="text-sm text-secondary-text">
              Inspect the real-time PASS/FAIL report against official criteria, then download your prepared file in one click.
            </p>
          </div>
        </div>
      </section>

      {/* Helpful FAQs Section */}
      <section className="mb-16 max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="font-heading text-2xl md:text-3xl font-bold">Frequently Asked Questions</h2>
          <p className="text-secondary-text text-sm mt-1">
            Everything you need to know about exam document guidelines and privacy.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="border border-border rounded-2xl bg-card p-6">
              <h3 className="font-semibold text-base text-foreground mb-2 flex items-start gap-3">
                <span className="text-primary font-bold">Q.</span>
                {faq.q}
              </h3>
              <p className="text-sm text-secondary-text pl-7 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Tools & Guides (Verified Zero-404 Links) */}
      <section className="border-t border-border pt-12">
        <h3 className="font-heading text-xl font-bold mb-6">Related Guides &amp; Utilities</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Link
            href="/guides/how-to-prepare-exam-documents-photo-signature"
            className="p-5 rounded-xl border border-border bg-card hover:border-primary/50 transition-all flex flex-col group"
          >
            <BookOpen className="w-5 h-5 text-primary mb-2" />
            <h4 className="font-semibold text-sm group-hover:text-primary transition-colors mb-1">
              Guide: Exam Photo &amp; Signature Prep
            </h4>
            <p className="text-xs text-secondary-text">
              Complete walkthrough on DPI math, aspect ratio, and avoiding SSC/RRB/IBPS rejections.
            </p>
          </Link>

          <Link
            href="/tools/pdf/image-to-pdf"
            className="p-5 rounded-xl border border-border bg-card hover:border-primary/50 transition-all flex flex-col group"
          >
            <FileText className="w-5 h-5 text-primary mb-2" />
            <h4 className="font-semibold text-sm group-hover:text-primary transition-colors mb-1">
              Image to PDF Converter
            </h4>
            <p className="text-xs text-secondary-text">
              Convert your certificates, identity proofs, and marksheets into portal-compliant single PDFs.
            </p>
          </Link>

          <Link
            href="/blog/how-to-compress-pdf-for-government-and-job-portals"
            className="p-5 rounded-xl border border-border bg-card hover:border-primary/50 transition-all flex flex-col group"
          >
            <Sparkles className="w-5 h-5 text-primary mb-2" />
            <h4 className="font-semibold text-sm group-hover:text-primary transition-colors mb-1">
              Portal PDF Compression Guide
            </h4>
            <p className="text-xs text-secondary-text">
              How to bring certificates under 100 KB or 200 KB while keeping text sharp and readable.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
