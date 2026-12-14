"use client";

import { useState, useMemo } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Download, Receipt } from "lucide-react";

interface LineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

const CURRENCIES = [
  { code: "USD", symbol: "$", pdfPrefix: "$" },
  { code: "EUR", symbol: "€", pdfPrefix: "EUR " },
  { code: "GBP", symbol: "£", pdfPrefix: "GBP " },
  { code: "INR", symbol: "₹", pdfPrefix: "INR " },
  { code: "CAD", symbol: "CA$", pdfPrefix: "CAD " },
];

export default function InvoiceGeneratorPage() {
  const [fromName, setFromName] = useState("Alex Morgan Studio");
  const [fromEmail, setFromEmail] = useState("alex@example.com");
  const [toName, setToName] = useState("Acme Digital Corp");
  const [toEmail, setToEmail] = useState("billing@acmedigital.example");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-042");
  const [issueDate, setIssueDate] = useState("2026-12-14");
  const [dueDate, setDueDate] = useState("2026-12-28");
  const [currencyCode, setCurrencyCode] = useState("USD");
  const [taxRate, setTaxRate] = useState("10");
  const [discountRate, setDiscountRate] = useState("0");
  const [notes, setNotes] = useState("Thank you for your business. Please remit payment within 14 days.");

  const [items, setItems] = useState<LineItem[]>([
    { id: "1", description: "Web Application UI/UX Design", qty: 1, rate: 1200 },
    { id: "2", description: "Frontend Performance Optimization (Hours)", qty: 8, rate: 95 },
  ]);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const currency = useMemo(
    () => CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0],
    [currencyCode]
  );

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.qty * item.rate, 0);
    const discountPct = Math.max(0, Math.min(100, parseFloat(discountRate) || 0));
    const taxPct = Math.max(0, Math.min(100, parseFloat(taxRate) || 0));

    const discountAmount = subtotal * (discountPct / 100);
    const taxableBase = Math.max(0, subtotal - discountAmount);
    const taxAmount = taxableBase * (taxPct / 100);
    const grandTotal = taxableBase + taxAmount;

    return { subtotal, discountAmount, taxAmount, grandTotal, discountPct, taxPct };
  }, [items, discountRate, taxRate]);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), description: "New Service / Item", qty: 1, rate: 100 },
    ]);
  };

  const updateItem = (id: string, field: keyof LineItem, val: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === "description") return { ...item, description: val };
        const num = Math.max(0, parseFloat(val) || 0);
        return { ...item, [field]: num };
      })
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const formatScreen = (n: number) => `${currency.symbol}${n.toFixed(2)}`;
  const formatPdfMoney = (n: number) => `${currency.pdfPrefix}${n.toFixed(2)}`;

  const handleDownloadPdf = async () => {
    setGeneratingPdf(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595.28, 841.89]); // A4
      const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      const dark = rgb(0.1, 0.12, 0.16);
      const muted = rgb(0.4, 0.45, 0.52);
      const accent = rgb(0.92, 0.35, 0.05);
      const lineGray = rgb(0.86, 0.88, 0.91);

      let y = 785;
      // Header
      page.drawText("INVOICE", { x: 48, y, size: 26, font: fontBold, color: accent });
      page.drawText(`#${invoiceNumber}`, { x: 420, y: y + 4, size: 12, font: fontBold, color: dark });
      y -= 22;
      page.drawText(`Issue Date: ${issueDate}`, { x: 420, y, size: 9.5, font: fontRegular, color: muted });
      page.drawText(`Due Date: ${dueDate}`, { x: 420, y: y - 14, size: 9.5, font: fontRegular, color: muted });

      // From & Bill To
      y -= 34;
      page.drawText("FROM", { x: 48, y, size: 8.5, font: fontBold, color: muted });
      page.drawText("BILL TO", { x: 300, y, size: 8.5, font: fontBold, color: muted });
      y -= 16;
      page.drawText(fromName.slice(0, 42), { x: 48, y, size: 11, font: fontBold, color: dark });
      page.drawText(toName.slice(0, 42), { x: 300, y, size: 11, font: fontBold, color: dark });
      y -= 15;
      page.drawText(fromEmail.slice(0, 45), { x: 48, y, size: 9.5, font: fontRegular, color: muted });
      page.drawText(toEmail.slice(0, 45), { x: 300, y, size: 9.5, font: fontRegular, color: muted });

      // Table Header
      y -= 42;
      page.drawRectangle({ x: 48, y: y - 6, width: 499, height: 24, color: rgb(0.96, 0.97, 0.98) });
      page.drawText("DESCRIPTION", { x: 56, y: y + 2, size: 8.5, font: fontBold, color: muted });
      page.drawText("QTY", { x: 350, y: y + 2, size: 8.5, font: fontBold, color: muted });
      page.drawText("RATE", { x: 405, y: y + 2, size: 8.5, font: fontBold, color: muted });
      page.drawText("AMOUNT", { x: 475, y: y + 2, size: 8.5, font: fontBold, color: muted });
      y -= 28;

      for (const item of items.slice(0, 14)) {
        page.drawText(item.description.slice(0, 52), { x: 56, y, size: 10, font: fontRegular, color: dark });
        page.drawText(String(item.qty), { x: 350, y, size: 10, font: fontRegular, color: dark });
        page.drawText(formatPdfMoney(item.rate), { x: 405, y, size: 10, font: fontRegular, color: dark });
        page.drawText(formatPdfMoney(item.qty * item.rate), { x: 475, y, size: 10, font: fontBold, color: dark });
        page.drawLine({ start: { x: 48, y: y - 8 }, end: { x: 547, y: y - 8 }, thickness: 0.5, color: lineGray });
        y -= 24;
      }

      // Totals
      y -= 16;
      page.drawText("Subtotal:", { x: 380, y, size: 10, font: fontRegular, color: muted });
      page.drawText(formatPdfMoney(totals.subtotal), { x: 475, y, size: 10, font: fontRegular, color: dark });
      y -= 16;

      if (totals.discountPct > 0) {
        page.drawText(`Discount (${totals.discountPct}%):`, { x: 380, y, size: 10, font: fontRegular, color: muted });
        page.drawText(`-${formatPdfMoney(totals.discountAmount)}`, { x: 475, y, size: 10, font: fontRegular, color: dark });
        y -= 16;
      }

      if (totals.taxPct > 0) {
        page.drawText(`Tax (${totals.taxPct}%):`, { x: 380, y, size: 10, font: fontRegular, color: muted });
        page.drawText(formatPdfMoney(totals.taxAmount), { x: 475, y, size: 10, font: fontRegular, color: dark });
        y -= 18;
      }

      page.drawLine({ start: { x: 375, y: y + 10 }, end: { x: 547, y: y + 10 }, thickness: 1, color: accent });
      page.drawText("TOTAL DUE:", { x: 380, y: y - 4, size: 11.5, font: fontBold, color: dark });
      page.drawText(formatPdfMoney(totals.grandTotal), { x: 475, y: y - 4, size: 11.5, font: fontBold, color: accent });

      // Notes
      if (notes.trim()) {
        page.drawText("NOTES & PAYMENT TERMS", { x: 48, y: 120, size: 8.5, font: fontBold, color: muted });
        page.drawText(notes.trim().slice(0, 95), { x: 48, y: 104, size: 9.5, font: fontRegular, color: dark });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${invoiceNumber || "invoice"}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setGeneratingPdf(false);
    }
  };

  const howToSteps = [
    "Fill in your business/sender details, client billing information, and invoice dates.",
    "Add line items with quantities and unit rates, plus optional tax or discount percentages.",
    "Inspect the live invoice preview and click 'Download PDF Invoice' to save a crisp A4 PDF.",
  ];

  const faqs = [
    {
      question: "Is my client billing information stored on UtilitySpace servers?",
      answer:
        "Never. Your invoice PDF is generated 100% locally inside your web browser using pdf-lib. Client names, rates, and totals never leave your device.",
    },
  ];

  return (
    <ToolLayout
      title="Free PDF Invoice Generator"
      description="Create clean, professional A4 PDF invoices for freelance work and small businesses 100% locally in your browser with zero watermarks."
      category="Files"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <div className="lg:col-span-7 p-6 bg-card rounded-2xl border border-border shadow-sm space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-primary">From (Your Business)</Label>
              <Input value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="Your Name / Company" className="h-9 text-xs" />
              <Input value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} placeholder="Your Email" className="h-9 text-xs" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-primary">Bill To (Client)</Label>
              <Input value={toName} onChange={(e) => setToName(e.target.value)} placeholder="Client Name / Company" className="h-9 text-xs" />
              <Input value={toEmail} onChange={(e) => setToEmail(e.target.value)} placeholder="Client Email" className="h-9 text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border">
            <div>
              <Label className="text-[11px] text-secondary-text mb-1 block">Invoice #</Label>
              <Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="h-8 text-xs font-mono" />
            </div>
            <div>
              <Label className="text-[11px] text-secondary-text mb-1 block">Issue Date</Label>
              <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-[11px] text-secondary-text mb-1 block">Due Date</Label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-[11px] text-secondary-text mb-1 block">Currency</Label>
              <select
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value)}
                className="w-full h-8 px-2 rounded-md border border-border bg-background text-xs font-semibold"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-3 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-foreground">Line Items</Label>
              <Button variant="outline" size="sm" onClick={addItem} className="h-7 text-xs">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Item
              </Button>
            </div>

            {items.map((item) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                <Input
                  value={item.description}
                  onChange={(e) => updateItem(item.id, "description", e.target.value)}
                  className="col-span-6 h-8 text-xs"
                  placeholder="Description"
                />
                <Input
                  type="number"
                  min={0}
                  value={item.qty}
                  onChange={(e) => updateItem(item.id, "qty", e.target.value)}
                  className="col-span-2 h-8 text-xs font-mono"
                />
                <Input
                  type="number"
                  min={0}
                  value={item.rate}
                  onChange={(e) => updateItem(item.id, "rate", e.target.value)}
                  className="col-span-3 h-8 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="col-span-1 text-secondary-text hover:text-destructive flex justify-center"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
            <div>
              <Label className="text-[11px] text-secondary-text mb-1 block">Discount (%)</Label>
              <Input type="number" min={0} max={100} value={discountRate} onChange={(e) => setDiscountRate(e.target.value)} className="h-8 text-xs font-mono" />
            </div>
            <div>
              <Label className="text-[11px] text-secondary-text mb-1 block">Tax (%)</Label>
              <Input type="number" min={0} max={100} value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="h-8 text-xs font-mono" />
            </div>
          </div>

          <div>
            <Label className="text-[11px] text-secondary-text mb-1 block">Notes / Payment Instructions</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} className="h-8 text-xs" />
          </div>
        </div>

        {/* Live Summary & PDF Export */}
        <div className="lg:col-span-5 p-6 bg-card rounded-2xl border border-border shadow-sm space-y-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-primary" />
              <span className="font-heading font-bold text-sm text-foreground">Live Invoice Preview</span>
            </div>
            <span className="font-mono text-xs text-secondary-text">#{invoiceNumber}</span>
          </div>

          <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-3 text-xs">
            <div className="flex justify-between">
              <div>
                <p className="font-bold text-foreground">{fromName}</p>
                <p className="text-secondary-text">{fromEmail}</p>
              </div>
              <div className="text-right">
                <p className="text-secondary-text">Bill To:</p>
                <p className="font-semibold text-foreground">{toName}</p>
              </div>
            </div>

            <div className="border-t border-border pt-2.5 space-y-1.5">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span className="truncate text-secondary-text">
                    {item.description} (×{item.qty})
                  </span>
                  <span className="font-mono font-semibold text-foreground shrink-0">
                    {formatScreen(item.qty * item.rate)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-2.5 space-y-1">
              <div className="flex justify-between text-secondary-text">
                <span>Subtotal</span>
                <span className="font-mono">{formatScreen(totals.subtotal)}</span>
              </div>
              {totals.discountPct > 0 && (
                <div className="flex justify-between text-secondary-text">
                  <span>Discount ({totals.discountPct}%)</span>
                  <span className="font-mono">-{formatScreen(totals.discountAmount)}</span>
                </div>
              )}
              {totals.taxPct > 0 && (
                <div className="flex justify-between text-secondary-text">
                  <span>Tax ({totals.taxPct}%)</span>
                  <span className="font-mono">{formatScreen(totals.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-primary pt-1.5 border-t border-border">
                <span>Total Due</span>
                <span className="font-mono">{formatScreen(totals.grandTotal)}</span>
              </div>
            </div>
          </div>

          <Button onClick={handleDownloadPdf} disabled={generatingPdf} className="w-full font-bold">
            <Download className="w-4 h-4 mr-2" />
            {generatingPdf ? "Building PDF..." : "Download PDF Invoice"}
          </Button>
        </div>
      </div>
    </ToolLayout>
  );
}
