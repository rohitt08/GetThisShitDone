import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { convertCsvDelimiter, csvToJsonText, jsonToCsvText, validateCsvStructure } from "@backend/processors/csv-tools";
import { decryptTextAesGcm, encryptTextAesGcm } from "@backend/processors/encryptor";
import { calculateCompoundInterest, calculateLoanAmortization } from "@backend/processors/finance";
import { extractMarkdownLinks, extractMarkdownToc, htmlToMarkdownText, markdownToSafeHtml } from "@backend/processors/markdown-tools";
import { createSamplePdfBytes, encryptPdfRc4128, parsePageSelection } from "@backend/processors/pdf-shared";
import { computeStatistics } from "@backend/processors/statistics";
import { convertUnitValue } from "@backend/processors/units";

describe("Domain Tool Suites — Data, Finance, Security, Markdown & PDF", () => {
  it("converts CSV/TSV/JSON cleanly and flags ragged CSV rows", () => {
    const tsv = convertCsvDelimiter("id,name\n1,Alice\n2,Bob", ",", "\t");
    expect(tsv.ok).toBe(true);
    if (tsv.ok) expect(tsv.data.text).toContain("1\tAlice");

    const check = validateCsvStructure("a,b\n1,2\n3");
    expect(check.ok).toBe(true);
    if (check.ok) expect(check.data.valid).toBe(false);

    const jsonRes = csvToJsonText("id,score\n1,42");
    expect(jsonRes.ok).toBe(true);
    if (jsonRes.ok) {
      const roundTrip = jsonToCsvText(jsonRes.data);
      expect(roundTrip.ok).toBe(true);
      if (roundTrip.ok) expect(roundTrip.data).toContain("score");
    }
  });

  it("encrypts and decrypts payloads offline using Web Crypto AES-256-GCM", async () => {
    const enc = await encryptTextAesGcm("Secret GetThisShitDone Payload", "pass-99!");
    expect(enc.ok).toBe(true);
    if (!enc.ok) return;
    expect(enc.data.startsWith("GTSD1:")).toBe(true);

    const decOk = await decryptTextAesGcm(enc.data, "pass-99!");
    expect(decOk.ok).toBe(true);
    if (decOk.ok) expect(decOk.data).toBe("Secret GetThisShitDone Payload");

    const decBad = await decryptTextAesGcm(enc.data, "wrong-pass");
    expect(decBad.ok).toBe(false);
  });

  it("computes accurate compounding, loan amortization, statistics, and physical units", () => {
    const ci = calculateCompoundInterest(10000, 0, 10, 2, 1);
    expect(ci.futureValue).toBeCloseTo(12100, 1);

    const loan = calculateLoanAmortization(12000, 12, 12);
    expect(loan.firstRows).toHaveLength(12);
    expect(loan.monthlyPayment).toBeGreaterThan(1000);

    const stats = computeStatistics("10, 20, 30, 40, 50");
    expect(stats.ok).toBe(true);
    if (stats.ok) {
      expect(stats.data.mean).toBe(30);
      expect(stats.data.median).toBe(30);
    }

    const lengths = convertUnitValue("length", "km", 10);
    const mi = lengths.find((u) => u.id === "mi");
    expect(mi?.value).toBeCloseTo(6.21371, 3);
  });

  it("renders Markdown, extracts TOC & links, converts HTML, and validates PDF RC4-128 security", async () => {
    const html = markdownToSafeHtml("# Intro\nHello **world** [Docs](https://getthisshitdone.com)");
    expect(html).toContain("<h1>Intro</h1>");
    expect(html).toContain("<strong>world</strong>");

    const toc = extractMarkdownToc("# Title\n## Setup");
    expect(toc).toContain("[Title](#title)");

    const links = extractMarkdownLinks("[Home](https://getthisshitdone.com)");
    expect(links[0]?.url).toBe("https://getthisshitdone.com");
    expect(htmlToMarkdownText("<h1>Hi</h1><p><strong>Bold</strong></p>")).toContain("**Bold**");

    const sel = parsePageSelection("1-2, 4, end", 5);
    expect(sel.ok).toBe(true);
    if (sel.ok) expect(sel.data).toEqual([0, 1, 3, 4]);

    const pdfBytes = await createSamplePdfBytes("Unit Test Doc", 2);
    const loaded = await PDFDocument.load(pdfBytes);
    expect(loaded.getPageCount()).toBe(2);

    const encrypted = await encryptPdfRc4128(pdfBytes, { userPassword: "secret" });
    const latin = new TextDecoder("latin1").decode(encrypted);
    expect(latin.startsWith("%PDF-")).toBe(true);
    expect(latin).toContain("/Filter /Standard");
    expect(latin).toContain("/V 2");
    expect(latin).toContain("/R 3");
    expect(latin).toContain("/Encrypt ");
  });
});
