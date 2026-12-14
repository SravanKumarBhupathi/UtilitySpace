"use client";

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRightLeft, Copy, Check, Ruler } from "lucide-react";

type UnitCategory =
  | "length"
  | "weight"
  | "temperature"
  | "area"
  | "volume"
  | "speed"
  | "data";

interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  factorToBase: number; // relative to base unit (ignored for temperature)
}

const CATEGORIES: { id: UnitCategory; label: string; units: UnitDef[] }[] = [
  {
    id: "length",
    label: "Length",
    units: [
      { id: "m", label: "Meters", symbol: "m", factorToBase: 1 },
      { id: "km", label: "Kilometers", symbol: "km", factorToBase: 1000 },
      { id: "cm", label: "Centimeters", symbol: "cm", factorToBase: 0.01 },
      { id: "mm", label: "Millimeters", symbol: "mm", factorToBase: 0.001 },
      { id: "mi", label: "Miles", symbol: "mi", factorToBase: 1609.344 },
      { id: "yd", label: "Yards", symbol: "yd", factorToBase: 0.9144 },
      { id: "ft", label: "Feet", symbol: "ft", factorToBase: 0.3048 },
      { id: "in", label: "Inches", symbol: "in", factorToBase: 0.0254 },
    ],
  },
  {
    id: "weight",
    label: "Weight & Mass",
    units: [
      { id: "kg", label: "Kilograms", symbol: "kg", factorToBase: 1 },
      { id: "g", label: "Grams", symbol: "g", factorToBase: 0.001 },
      { id: "mg", label: "Milligrams", symbol: "mg", factorToBase: 0.000001 },
      { id: "lb", label: "Pounds", symbol: "lb", factorToBase: 0.45359237 },
      { id: "oz", label: "Ounces", symbol: "oz", factorToBase: 0.0283495231 },
      { id: "t", label: "Metric Tons", symbol: "t", factorToBase: 1000 },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    units: [
      { id: "c", label: "Celsius", symbol: "°C", factorToBase: 1 },
      { id: "f", label: "Fahrenheit", symbol: "°F", factorToBase: 1 },
      { id: "k", label: "Kelvin", symbol: "K", factorToBase: 1 },
    ],
  },
  {
    id: "area",
    label: "Area",
    units: [
      { id: "sqm", label: "Square Meters", symbol: "m²", factorToBase: 1 },
      { id: "sqkm", label: "Square Kilometers", symbol: "km²", factorToBase: 1_000_000 },
      { id: "sqft", label: "Square Feet", symbol: "ft²", factorToBase: 0.09290304 },
      { id: "sqyd", label: "Square Yards", symbol: "yd²", factorToBase: 0.83612736 },
      { id: "acre", label: "Acres", symbol: "ac", factorToBase: 4046.8564224 },
      { id: "ha", label: "Hectares", symbol: "ha", factorToBase: 10000 },
    ],
  },
  {
    id: "volume",
    label: "Volume",
    units: [
      { id: "l", label: "Liters", symbol: "L", factorToBase: 1 },
      { id: "ml", label: "Milliliters", symbol: "mL", factorToBase: 0.001 },
      { id: "gal", label: "US Gallons", symbol: "gal", factorToBase: 3.785411784 },
      { id: "qt", label: "US Quarts", symbol: "qt", factorToBase: 0.946352946 },
      { id: "cup", label: "US Cups", symbol: "cup", factorToBase: 0.2365882365 },
      { id: "floz", label: "Fluid Ounces", symbol: "fl oz", factorToBase: 0.0295735296 },
    ],
  },
  {
    id: "speed",
    label: "Speed",
    units: [
      { id: "kmh", label: "Kilometers / Hour", symbol: "km/h", factorToBase: 1 / 3.6 },
      { id: "mph", label: "Miles / Hour", symbol: "mph", factorToBase: 0.44704 },
      { id: "ms", label: "Meters / Second", symbol: "m/s", factorToBase: 1 },
      { id: "kn", label: "Knots", symbol: "kn", factorToBase: 0.514444 },
    ],
  },
  {
    id: "data",
    label: "Digital Storage",
    units: [
      { id: "mb", label: "Megabytes (MB)", symbol: "MB", factorToBase: 1024 * 1024 },
      { id: "gb", label: "Gigabytes (GB)", symbol: "GB", factorToBase: 1024 * 1024 * 1024 },
      { id: "tb", label: "Terabytes (TB)", symbol: "TB", factorToBase: 1024 * 1024 * 1024 * 1024 },
      { id: "kb", label: "Kilobytes (KB)", symbol: "KB", factorToBase: 1024 },
      { id: "b", label: "Bytes (B)", symbol: "B", factorToBase: 1 },
    ],
  },
];

function convertValue(val: number, fromId: string, toId: string, cat: UnitCategory, units: UnitDef[]): number {
  if (isNaN(val)) return 0;
  if (cat === "temperature") {
    let celsius = val;
    if (fromId === "f") celsius = (val - 32) * (5 / 9);
    else if (fromId === "k") celsius = val - 273.15;

    if (toId === "c") return celsius;
    if (toId === "f") return celsius * (9 / 5) + 32;
    return celsius + 273.15;
  }

  const fromUnit = units.find((u) => u.id === fromId);
  const toUnit = units.find((u) => u.id === toId);
  if (!fromUnit || !toUnit) return 0;
  const baseVal = val * fromUnit.factorToBase;
  return baseVal / toUnit.factorToBase;
}

function formatNum(num: number): string {
  if (Math.abs(num) < 1e-9) return "0";
  if (Math.abs(num) >= 1e9 || (Math.abs(num) > 0 && Math.abs(num) < 0.0001)) {
    return num.toExponential(4);
  }
  return Number(num.toPrecision(8)).toString();
}

export default function UnitConverterPage() {
  const [category, setCategory] = useState<UnitCategory>("length");
  const [inputValue, setInputValue] = useState("100");
  const [fromUnit, setFromUnit] = useState("cm");
  const [toUnit, setToUnit] = useState("in");
  const [copied, setCopied] = useState(false);

  const activeCat = useMemo(
    () => CATEGORIES.find((c) => c.id === category) || CATEGORIES[0],
    [category]
  );

  const handleCategorySwitch = (newCat: UnitCategory) => {
    setCategory(newCat);
    const catObj = CATEGORIES.find((c) => c.id === newCat);
    if (catObj && catObj.units.length >= 2) {
      setFromUnit(catObj.units[0].id);
      setToUnit(catObj.units[1].id);
    }
  };

  const numVal = parseFloat(inputValue);
  const converted = useMemo(
    () => convertValue(isNaN(numVal) ? 0 : numVal, fromUnit, toUnit, category, activeCat.units),
    [numVal, fromUnit, toUnit, category, activeCat.units]
  );

  const allComparisons = useMemo(
    () =>
      activeCat.units.map((u) => ({
        unit: u,
        value: convertValue(isNaN(numVal) ? 0 : numVal, fromUnit, u.id, category, activeCat.units),
      })),
    [numVal, fromUnit, category, activeCat.units]
  );

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const copyResult = () => {
    navigator.clipboard.writeText(formatNum(converted));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const howToSteps = [
    "Choose a measurement category (Length, Weight, Temperature, Area, Volume, Speed, or Digital Storage).",
    "Enter your input number and select the 'From' and 'To' units.",
    "View the exact converted value immediately alongside a full all-units comparison table.",
  ];

  const faqs = [
    {
      question: "How accurate are the unit conversion factors?",
      answer:
        "All conversions use exact international NIST / SI standard definitions (for example, 1 inch = 0.0254 meters exact, 1 pound = 0.45359237 kg exact).",
    },
    {
      question: "Are Digital Storage units calculated using binary (1024) multiples?",
      answer:
        "Yes, our Digital Storage converter uses standard 1024-byte binary multiples (1 KB = 1024 B, 1 MB = 1024 KB) used by Windows and memory specifications.",
    },
  ];

  return (
    <ToolLayout
      title="All-in-One Unit Converter"
      description="Convert measurements instantly across Length, Weight, Temperature, Area, Volume, Speed, and Digital Storage using exact international SI constants."
      category="Student"
      howToSteps={howToSteps}
      faqs={faqs}
    >
      <div className="space-y-6">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategorySwitch(cat.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                category === cat.id
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card border-border text-secondary-text hover:text-foreground hover:border-primary/50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Main Converter Card */}
        <div className="p-6 md:p-8 bg-card rounded-2xl border border-border shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-end">
            <div className="md:col-span-5 space-y-2">
              <Label htmlFor="from-val" className="text-xs font-semibold text-foreground">
                From Value &amp; Unit
              </Label>
              <Input
                id="from-val"
                type="number"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="font-mono text-lg h-11"
              />
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-medium"
                aria-label="From unit"
              >
                {activeCat.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1 flex justify-center pb-1">
              <Button
                variant="outline"
                size="icon"
                onClick={handleSwap}
                className="h-10 w-10 rounded-full"
                title="Swap units"
              >
                <ArrowRightLeft className="w-4 h-4 text-primary" />
              </Button>
            </div>

            <div className="md:col-span-5 space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-foreground">Converted Result</Label>
                <Button variant="ghost" size="sm" onClick={copyResult} className="h-6 text-xs px-2">
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 mr-1 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 mr-1" /> Copy
                    </>
                  )}
                </Button>
              </div>
              <div className="h-11 px-3 rounded-lg border border-primary/30 bg-primary/5 flex items-center font-mono text-lg font-bold text-primary overflow-x-auto">
                {formatNum(converted)}
              </div>
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-medium"
                aria-label="To unit"
              >
                {activeCat.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* All Units Comparison Grid */}
        <div className="p-6 bg-card rounded-2xl border border-border shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Ruler className="w-4 h-4 text-primary" />
            <h3 className="font-heading font-bold text-sm text-foreground">
              Equivalent Values Across All {activeCat.label} Units
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {allComparisons.map((item) => (
              <div
                key={item.unit.id}
                className={`p-3.5 rounded-xl border ${
                  item.unit.id === toUnit
                    ? "bg-primary/5 border-primary/30"
                    : "bg-muted/30 border-border"
                }`}
              >
                <span className="text-[11px] font-semibold text-secondary-text block mb-1">
                  {item.unit.label}
                </span>
                <span className="font-mono text-sm font-bold text-foreground">
                  {formatNum(item.value)} {item.unit.symbol}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
