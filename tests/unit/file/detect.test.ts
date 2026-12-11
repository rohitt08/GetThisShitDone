import { describe, expect, it } from "vitest";
import { classifyText, detectFiles, sniffSignature } from "@backend/files/detect";

describe("Phase 2 magic-byte & text file classifier", () => {
  it("sniffs PNG, PDF, and ZIP binary magic signatures accurately", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
    expect(sniffSignature(png, "unknown.bin")).toEqual({ kind: "image", format: "png" });

    const pdf = new TextEncoder().encode("%PDF-1.7\n%âãÏÓ");
    expect(sniffSignature(pdf, "doc")).toEqual({ kind: "pdf", format: "pdf" });

    const zip = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]);
    expect(sniffSignature(zip, "archive")).toEqual({ kind: "zip", format: "zip" });
    expect(sniffSignature(zip, "deck.pptx")).toEqual({ kind: "zip", format: "pptx" });

    const binary = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);
    expect(sniffSignature(binary, "module.wasm")).toEqual({ kind: "unknown", format: "wasm" });
  });

  it("classifies JSON, SQL, YAML, HTML, SVG, CSV, and Markdown text buffers", () => {
    expect(classifyText('{"name": "getthisshitdone", "local": true}')).toEqual({
      kind: "json",
      format: "json",
    });

    expect(classifyText("-- query\nSELECT id, email FROM users WHERE active = 1;")).toEqual({
      kind: "sql",
      format: "sql",
    });

    expect(classifyText("name: getthisshitdone\nversion: 1.0\nprivate: true")).toEqual({
      kind: "yaml",
      format: "yaml",
    });

    expect(classifyText("<!DOCTYPE html><html><body><h1>Hi</h1></body></html>")).toEqual({
      kind: "html",
      format: "html",
    });

    expect(classifyText('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"></svg>')).toEqual({
      kind: "svg",
      format: "svg",
    });

    expect(classifyText("id,name,role\n1,Ada,admin\n2,Linus,dev")).toEqual({
      kind: "csv",
      format: "csv",
    });

    expect(classifyText("# Heading\n\n- item one\n```ts\nconst x = 1;\n```")).toEqual({
      kind: "markdown",
      format: "markdown",
    });
  });

  it("detects File instances end-to-end via detectFiles()", async () => {
    const files = [
      new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], "logo.png"),
      new File(['[{"a":1}]'], "payload.json"),
      new File(["SELECT * FROM orders;"], "query.sql"),
      new File(["plain unstructured note"], "notes.txt"),
    ];

    const detected = await detectFiles(files);
    expect(detected.map((d) => [d.kind, d.format])).toEqual([
      ["image", "png"],
      ["json", "json"],
      ["sql", "sql"],
      ["text", "txt"],
    ]);
  });
});
