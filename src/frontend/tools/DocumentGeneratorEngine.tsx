"use client";

import { Download, Plus, Trash2 } from "lucide-react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { useMemo, useState } from "react";
import { Input, Select, Textarea, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus, type ToolError } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { downloadBlob } from "@backend/files/clipboard";
import type { ToolEngineProps } from "@backend/catalog/types";

interface LineItem {
  description: string;
  qty: number;
  rate: number;
}

const DOC_KINDS: Record<string, string> = {
  invoice: "INVOICE",
  receipt: "RECEIPT",
  quote: "QUOTE",
  bill: "BILL",
  expense: "EXPENSE REPORT",
  packing: "PACKING SLIP",
  purchase: "PURCHASE ORDER",
  proforma: "PROFORMA INVOICE",
  credit: "CREDIT NOTE",
};

function toWinAnsiPdfText(value: string): string {
  return value
    .replace(/₹/g, "INR ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/\u00B7/g, "-")
    .replace(/[^\x20-\xFF]/g, "?");
}

export default function DocumentGeneratorEngine({ preset }: ToolEngineProps) {
  const initKind = typeof preset?.kind === "string" && DOC_KINDS[preset.kind] ? preset.kind : "invoice";
  const [kind, setKind] = useState(initKind);
  const [docNumber, setDocNumber] = useState("INV-2026-0042");
  const [fromOrg, setFromOrg] = useState("GetThisShitDone Studio LLC\nhello@getthisshitdone.com");
  const [toOrg, setToOrg] = useState("Acme Digital Inc.\naccounts@acme.example");
  const [currency, setCurrency] = useState("$");
  const [taxRate, setTaxRate] = useState(10);
  const [items, setItems] = useState<LineItem[]>([
    { description: preset?.hourly ? "Frontend Engineering Hours" : "Design System Package", qty: preset?.hourly ? 24 : 1, rate: preset?.hourly ? 140 : 1200 },
    { description: "Accessibility & QA Audit", qty: 1, rate: 450 },
  ]);
  const [error, setError] = useState<ToolError | null>(null);

  const subtotal = useMemo(() => items.reduce((s, it) => s + it.qty * it.rate, 0), [items]);
  const taxAmount = (subtotal * taxRate) / 100;
  const total = subtotal + taxAmount;

  useSyncToolStatus(`${DOC_KINDS[kind]} · Total ${currency}${total.toFixed(2)}`, error, false);

  const handleExportPdf = async () => {
    setError(null);
    try {
      const doc = await PDFDocument.create();
      const page = doc.addPage([595.28, 841.89]);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const reg = await doc.embedFont(StandardFonts.Helvetica);

      const pdfCurrency = toWinAnsiPdfText(currency);
      let y = 785;
      page.drawText(toWinAnsiPdfText(DOC_KINDS[kind] ?? "INVOICE"), { x: 50, y, size: 22, font: bold, color: rgb(0.08, 0.08, 0.08) });
      page.drawText(toWinAnsiPdfText(`# ${docNumber}`), { x: 420, y, size: 13, font: bold, color: rgb(0.25, 0.25, 0.25) });
      y -= 35;

      page.drawText(toWinAnsiPdfText(`From: ${fromOrg.replace(/\n/g, " - ")}`), { x: 50, y, size: 10.5, font: reg });
      y -= 18;
      page.drawText(toWinAnsiPdfText(`To: ${toOrg.replace(/\n/g, " - ")}`), { x: 50, y, size: 10.5, font: reg });
      y -= 34;

      page.drawText("Description", { x: 50, y, size: 10.5, font: bold });
      page.drawText("Qty", { x: 350, y, size: 10.5, font: bold });
      page.drawText("Rate", { x: 410, y, size: 10.5, font: bold });
      page.drawText("Amount", { x: 485, y, size: 10.5, font: bold });
      y -= 16;

      for (const item of items) {
        if (y < 90) break;
        page.drawText(toWinAnsiPdfText(item.description.slice(0, 48)), { x: 50, y, size: 10.5, font: reg });
        page.drawText(String(item.qty), { x: 350, y, size: 10.5, font: reg });
        page.drawText(`${pdfCurrency}${item.rate.toFixed(2)}`, { x: 410, y, size: 10.5, font: reg });
        page.drawText(`${pdfCurrency}${(item.qty * item.rate).toFixed(2)}`, { x: 485, y, size: 10.5, font: reg });
        y -= 18;
      }

      y -= 16;
      page.drawText(`Subtotal: ${pdfCurrency}${subtotal.toFixed(2)}`, { x: 410, y, size: 11, font: reg });
      y -= 16;
      page.drawText(`Tax (${taxRate}%): ${pdfCurrency}${taxAmount.toFixed(2)}`, { x: 410, y, size: 11, font: reg });
      y -= 20;
      page.drawText(`TOTAL: ${pdfCurrency}${total.toFixed(2)}`, { x: 410, y, size: 13.5, font: bold });

      const bytes = await doc.save();
      const copy = new Uint8Array(bytes.length);
      copy.set(bytes);
      downloadBlob(
        new Blob([copy], { type: "application/pdf" }),
        `${(docNumber || "document").toLowerCase().replace(/[^a-z0-9_-]+/g, "-")}.pdf`
      );
    } catch (err) {
      setError({
        title: "PDF export failed",
        reason: err instanceof Error ? err.message : "Could not generate PDF.",
        action: "Check field values and try downloading again.",
      });
    }
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Document type" value={kind} onChange={(e) => setKind(e.target.value)} className="h-8 w-44 text-[12px]">
            {Object.entries(DOC_KINDS).map(([k, lbl]) => (
              <option key={k} value={k}>{lbl}</option>
            ))}
          </Select>
          <Input aria-label="Document number" value={docNumber} onChange={(e) => setDocNumber(e.target.value)} className="h-8 w-36 font-mono text-[12px]" />
          <Select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className="h-8 w-24 text-[12px]">
            <option value="$">USD $</option>
            <option value="€">EUR €</option>
            <option value="£">GBP £</option>
            <option value="₹">INR ₹</option>
          </Select>
        </div>
        <Button size="sm" variant="primary" onClick={() => void handleExportPdf()}>
          <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Download PDF
        </Button>
      </ToolActionBar>

      <ToolErrorBanner error={error} onDismiss={() => setError(null)} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="card space-y-3 p-4 lg:col-span-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="doc-from-org" className="text-[12px] font-semibold">From</label>
              <Textarea id="doc-from-org" value={fromOrg} onChange={(e) => setFromOrg(e.target.value)} className="mt-1 min-h-[70px]" />
            </div>
            <div>
              <label htmlFor="doc-bill-to" className="text-[12px] font-semibold">Bill To</label>
              <Textarea id="doc-bill-to" value={toOrg} onChange={(e) => setToOrg(e.target.value)} className="mt-1 min-h-[70px]" />
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-bold">Line Items</span>
              <Button size="sm" variant="secondary" onClick={() => setItems([...items, { description: "New service", qty: 1, rate: 100 }])}>
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Add Item
              </Button>
            </div>
            {items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input
                  aria-label={`Item description ${idx + 1}`}
                  value={item.description}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, description: e.target.value };
                    setItems(next);
                  }}
                />
                <Input
                  aria-label={`Quantity ${idx + 1}`}
                  type="number"
                  min={0}
                  value={String(item.qty)}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, qty: Number(e.target.value) || 0 };
                    setItems(next);
                  }}
                  className="w-20 font-mono"
                />
                <Input
                  aria-label={`Rate ${idx + 1}`}
                  type="number"
                  min={0}
                  value={String(item.rate)}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, rate: Number(e.target.value) || 0 };
                    setItems(next);
                  }}
                  className="w-24 font-mono"
                />
                <Button size="icon" variant="ghost" aria-label="Remove item" onClick={() => setItems(items.filter((_, i) => i !== idx))}>
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <label htmlFor="doc-tax" className="text-[12px] font-semibold">Tax Rate %</label>
            <Input id="doc-tax" type="number" min={0} max={50} value={String(taxRate)} onChange={(e) => setTaxRate(Number(e.target.value) || 0)} className="h-8 w-20 font-mono" />
          </div>
        </div>

        <div className="card p-6 lg:col-span-6">
          <div className="flex items-start justify-between border-b border-[var(--edge)] pb-4">
            <div>
              <p className="text-[22px] font-black tracking-tight">{DOC_KINDS[kind]}</p>
              <p className="mt-1 whitespace-pre-line text-[12.5px] text-[var(--ink-2)]">{fromOrg}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[13px] font-bold">{docNumber}</p>
              <p className="mt-1 whitespace-pre-line text-[12.5px] text-[var(--ink-3)]">{toOrg}</p>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-[13px]">
            {items.map((item, i) => (
              <div key={i} className="flex items-center justify-between border-b border-[var(--line-soft)] py-1.5">
                <span>{item.description} <span className="font-mono text-[11px] text-[var(--ink-3)]">({item.qty} × {currency}{item.rate.toFixed(2)})</span></span>
                <span className="font-mono font-semibold">{currency}{(item.qty * item.rate).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-1 text-right text-[13px]">
            <p className="text-[var(--ink-2)]">Subtotal: <span className="font-mono">{currency}{subtotal.toFixed(2)}</span></p>
            <p className="text-[var(--ink-2)]">Tax ({taxRate}%): <span className="font-mono">{currency}{taxAmount.toFixed(2)}</span></p>
            <p className="text-[18px] font-black">Total: <span className="font-mono">{currency}{total.toFixed(2)}</span></p>
          </div>
        </div>
      </div>
    </ToolPage>
  );
}
