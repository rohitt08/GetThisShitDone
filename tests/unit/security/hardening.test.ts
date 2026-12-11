import { describe, expect, it, vi } from "vitest";
import { buildPlaygroundSrcDoc } from "@backend/processors/code-playground";
import { sanitizeSvg } from "@backend/processors/design-tools";
import { parseCurlCommand, sendHttpRequest } from "@backend/processors/http-client";
import { markdownToSafeHtml } from "@backend/processors/markdown-tools";
import { findPdfRedactionBoxes } from "@backend/processors/pdf-redact";

describe("Security, Playground CSP, HTTP Client & PDF Redaction Hardening", () => {
  it("injects strict CSP into sandboxed playground srcDoc", () => {
    const doc = buildPlaygroundSrcDoc("<h1>Hi</h1>", "body{}", "console.log(1)", "c1");
    expect(doc).toContain('http-equiv="Content-Security-Policy"');
    expect(doc).toContain("default-src 'none'");
  });

  it("rejects non-HTTP(S) schemes in sendHttpRequest and handles UTF-8 Basic auth in parseCurlCommand", async () => {
    const fileRes = await sendHttpRequest({
      method: "GET",
      url: "file:///etc/passwd",
      headers: [],
      body: "",
    });
    expect(fileRes.ok).toBe(false);
    if (!fileRes.ok) {
      expect(fileRes.error.title).toBe("Unsupported URL scheme");
    }

    const dataRes = await sendHttpRequest({
      method: "GET",
      url: "data:text/plain,secret",
      headers: [],
      body: "",
    });
    expect(dataRes.ok).toBe(false);

    const curl = parseCurlCommand('curl -u "ada:päss🔑" https://api.getthisshitdone.com/v1');
    expect(curl.ok).toBe(true);
    if (curl.ok) {
      expect(curl.data.headers[0]?.value).toMatch(/^Basic /);
    }
  });

  it("matches PDF redaction phrases split across multiple PDF.js text runs", () => {
    const items = [
      { str: "Ref:", transform: [1, 0, 0, 12, 40, 500], width: 20, height: 12 },
      { str: "GTSD", transform: [1, 0, 0, 12, 70, 500], width: 42, height: 12 },
      { str: "-2026", transform: [1, 0, 0, 12, 112, 500], width: 32, height: 12 },
      { str: "-001", transform: [1, 0, 0, 12, 144, 500], width: 26, height: 12 },
    ];
    const res = findPdfRedactionBoxes(items, ["GTSD-2026-001"]);
    expect(res.matchCount).toBe(1);
    expect(res.boxes).toHaveLength(3);
  });

  it("escapes or strips dangerous markup safely in markdownToSafeHtml and sanitizeSvg", () => {
    const safeLinkMd = markdownToSafeHtml("[click](javascript:alert(1))");
    expect(safeLinkMd).not.toContain("<a ");

    const safeHtmlMd = markdownToSafeHtml('<a href="javascript:alert(1)">click</a><script>bad()</script>');
    expect(safeHtmlMd).not.toContain("<a ");
    expect(safeHtmlMd).not.toContain("<script");
    expect(safeHtmlMd).toContain("&lt;script&gt;");

    const safeSvg = sanitizeSvg('<svg><script>alert(1)</script><circle cx="5" cy="5" r="5" onclick="x()"/></svg>');
    expect(safeSvg).not.toContain("<script");
    expect(safeSvg).not.toContain("onclick");

    vi.stubGlobal("window", undefined);
    try {
      const ssrSvg = sanitizeSvg('<svg><script>alert(1)</script><a href="javascript:alert(1)"><circle cx="5" cy="5" r="5" onload="x()"/></a></svg>');
      expect(ssrSvg).not.toContain("<script");
      expect(ssrSvg).not.toContain("onload");
      expect(ssrSvg).not.toContain("javascript:");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
