"use client";

import { useState, useEffect, useRef, ChangeEvent } from "react";
import JSZip from "jszip";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Download, Copy, Check, Globe, Sparkles, Image as ImageIcon } from "lucide-react";

const ICON_SIZES = [
  { size: 16, name: "favicon-16x16.png", label: "Browser Tab (16×16)" },
  { size: 32, name: "favicon-32x32.png", label: "Standard Favicon (32×32)" },
  { size: 48, name: "favicon-48x48.png", label: "Desktop Shortcut (48×48)" },
  { size: 180, name: "apple-touch-icon.png", label: "Apple Touch (180×180)" },
  { size: 192, name: "android-chrome-192x192.png", label: "Android / PWA (192×192)" },
  { size: 512, name: "android-chrome-512x512.png", label: "High-Res PWA (512×512)" },
];

export default function FaviconGeneratorPage() {
  const [sourceMode, setSourceMode] = useState<"text" | "upload">("text");
  const [uploadedImg, setUploadedImg] = useState<HTMLImageElement | null>(null);

  // Text / Emoji generator state
  const [iconText, setIconText] = useState("U");
  const [bgColor, setBgColor] = useState("#ea580c");
  const [textColor, setTextColor] = useState("#ffffff");
  const [borderRadiusPct, setBorderRadiusPct] = useState(22);

  // Preview URLs
  const [previewDataUrl, setPreviewDataUrl] = useState<string>("");
  const [tabTitle, setTabTitle] = useState("UtilitySpace — My Website");
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const drawToCanvas = (canvas: HTMLCanvasElement, targetSize: number) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = targetSize;
    canvas.height = targetSize;
    ctx.clearRect(0, 0, targetSize, targetSize);

    const radius = (targetSize * borderRadiusPct) / 100;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(radius, 0);
    ctx.lineTo(targetSize - radius, 0);
    ctx.quadraticCurveTo(targetSize, 0, targetSize, radius);
    ctx.lineTo(targetSize, targetSize - radius);
    ctx.quadraticCurveTo(targetSize, targetSize, targetSize - radius, targetSize);
    ctx.lineTo(radius, targetSize);
    ctx.quadraticCurveTo(0, targetSize, 0, targetSize - radius);
    ctx.lineTo(0, radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
    ctx.closePath();
    ctx.clip();

    if (sourceMode === "upload" && uploadedImg) {
      const minSide = Math.min(uploadedImg.width, uploadedImg.height);
      const sx = (uploadedImg.width - minSide) / 2;
      const sy = (uploadedImg.height - minSide) / 2;
      ctx.drawImage(uploadedImg, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
    } else {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, targetSize, targetSize);

      ctx.fillStyle = textColor;
      const charCount = Array.from(iconText.trim() || "U").length;
      const fontSize = Math.round(targetSize * (charCount > 1 ? 0.45 : 0.62));
      ctx.font = `bold ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(iconText.trim() || "U", targetSize / 2, targetSize / 2 + targetSize * 0.03);
    }
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current || document.createElement("canvas");
    canvasRef.current = canvas;
    drawToCanvas(canvas, 192);
    setPreviewDataUrl(canvas.toDataURL("image/png"));
  });

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        setUploadedImg(img);
        setSourceMode("upload");
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const renderSizeBlob = (size: number): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const c = document.createElement("canvas");
      drawToCanvas(c, size);
      c.toBlob((blob) => resolve(blob), "image/png");
    });
  };

  const downloadSingle = async (size: number, name: string) => {
    const blob = await renderSizeBlob(size);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadAllZip = async () => {
    setDownloadingZip(true);
    try {
      const zip = new JSZip();
      for (const item of ICON_SIZES) {
        const blob = await renderSizeBlob(item.size);
        if (blob) zip.file(item.name, blob);
      }
      const manifest = {
        name: tabTitle || "My Website",
        short_name: tabTitle.split(" ")[0] || "App",
        icons: [
          { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
        ],
        theme_color: bgColor,
        background_color: "#ffffff",
        display: "standalone",
      };
      zip.file("site.webmanifest", JSON.stringify(manifest, null, 2));

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "favicon-package.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingZip(false);
    }
  };

  const htmlSnippet = `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;

  const copySnippet = () => {
    navigator.clipboard.writeText(htmlSnippet);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 2000);
  };

  const howToSteps = [
    "Upload a square logo/image OR switch to Text/Emoji mode to craft a clean monogram icon instantly.",
    "Adjust corner rounding and inspect how your icon looks inside Light and Dark browser tabs.",
    "Download the complete favicon-package.zip (including site.webmanifest) or individual PNG sizes.",
  ];

  const faqs = [
    {
      question: "What favicon sizes do modern websites need in 2026?",
      answer:
        "Modern browsers and mobile devices look for 16×16 and 32×32 PNGs for desktop tabs, 180×180 for iOS Apple Touch icons, and 192×192 + 512×512 PNGs inside site.webmanifest for Android and Progressive Web Apps.",
    },
    {
      question: "Are my uploaded brand logos stored on any server?",
      answer:
        "No. All icon resizing, rounding, and ZIP packaging execute 100% locally in your browser using HTML5 Canvas.",
    },
  ];

  return (
    <ToolLayout
      title="Favicon & App Icon Generator"
      description="Create crisp website favicons, Apple Touch icons, and PWA icon packages from any image or monogram locally in your browser."
      category="Images"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-6 p-6 bg-card rounded-2xl border border-border shadow-sm space-y-5">
          <div className="inline-flex p-1 rounded-xl bg-muted border border-border">
            <button
              type="button"
              onClick={() => setSourceMode("text")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                sourceMode === "text"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-secondary-text hover:text-foreground"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Text / Emoji Icon
            </button>
            <button
              type="button"
              onClick={() => setSourceMode("upload")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                sourceMode === "upload"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-secondary-text hover:text-foreground"
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" /> Upload Logo Image
            </button>
          </div>

          {sourceMode === "text" ? (
            <div className="space-y-4">
              <div>
                <Label className="text-xs font-semibold text-foreground mb-1.5 block">
                  Initials or Emoji (1–2 characters)
                </Label>
                <Input
                  value={iconText}
                  maxLength={3}
                  onChange={(e) => setIconText(e.target.value)}
                  className="font-bold text-lg text-center w-28"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold text-secondary-text mb-1.5 block">Background</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-9 h-9 rounded border border-border cursor-pointer"
                    />
                    <span className="font-mono text-xs">{bgColor}</span>
                  </div>
                </div>
                <div>
                  <Label className="text-xs font-semibold text-secondary-text mb-1.5 block">Text Color</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-9 h-9 rounded border border-border cursor-pointer"
                    />
                    <span className="font-mono text-xs">{textColor}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl border-2 border-dashed border-border text-center">
              <label className="cursor-pointer flex flex-col items-center gap-2">
                <Upload className="w-6 h-6 text-primary" />
                <span className="text-xs font-semibold text-foreground">
                  Upload PNG, JPG, or SVG logo (auto-centered square crop)
                </span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          )}

          <div>
            <div className="flex justify-between text-xs font-medium mb-1.5">
              <span className="text-secondary-text">Corner Radius</span>
              <span className="font-mono text-foreground">{borderRadiusPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={50}
              value={borderRadiusPct}
              onChange={(e) => setBorderRadiusPct(Number(e.target.value))}
              className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
            />
          </div>

          <div>
            <Label className="text-xs font-semibold text-secondary-text mb-1 block">
              Browser Tab Preview Title
            </Label>
            <Input value={tabTitle} onChange={(e) => setTabTitle(e.target.value)} className="h-9 text-xs" />
          </div>

          <Button onClick={downloadAllZip} disabled={downloadingZip} className="w-full font-semibold">
            <Download className="w-4 h-4 mr-2" />
            {downloadingZip ? "Packaging ZIP..." : "Download Complete Favicon ZIP"}
          </Button>
        </div>

        {/* Right Preview & Sizes */}
        <div className="lg:col-span-6 space-y-5">
          {/* Live Browser Tab Mockups */}
          <div className="p-6 bg-card rounded-2xl border border-border shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
              <Globe className="w-4 h-4 text-primary" /> Live Browser Tab Preview
            </div>

            <div className="space-y-3">
              {/* Light Chrome Tab */}
              <div className="p-3 rounded-xl bg-slate-200 border border-slate-300">
                <div className="inline-flex items-center gap-2 bg-white text-slate-900 px-3 py-1.5 rounded-t-lg text-xs font-medium shadow-sm max-w-full">
                  {previewDataUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previewDataUrl} alt="Light tab favicon" className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate max-w-[200px]">{tabTitle}</span>
                </div>
              </div>

              {/* Dark Chrome Tab */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="inline-flex items-center gap-2 bg-slate-800 text-slate-100 px-3 py-1.5 rounded-t-lg text-xs font-medium shadow-sm max-w-full">
                  {previewDataUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previewDataUrl} alt="Dark tab favicon" className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate max-w-[200px]">{tabTitle}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Individual Sizes */}
          <div className="p-5 bg-card rounded-2xl border border-border shadow-sm space-y-3">
            <h3 className="font-heading font-bold text-sm text-foreground">Download Individual Sizes</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ICON_SIZES.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => downloadSingle(item.size, item.name)}
                  className="p-2.5 rounded-lg border border-border bg-muted/30 hover:border-primary/50 text-left flex items-center justify-between text-xs transition-colors"
                >
                  <span className="font-medium text-foreground">{item.label}</span>
                  <Download className="w-3.5 h-3.5 text-primary shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* HTML Snippet */}
          <div className="p-5 bg-card rounded-2xl border border-border shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">HTML &lt;head&gt; Tags</span>
              <Button variant="ghost" size="sm" onClick={copySnippet} className="h-7 text-xs">
                {copiedHtml ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <pre className="p-3 rounded-lg bg-muted/40 border border-border font-mono text-[11px] text-foreground overflow-x-auto">
              {htmlSnippet}
            </pre>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
