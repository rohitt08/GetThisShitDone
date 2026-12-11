"use client";

import { useEffect, useState } from "react";
import {
  Dropzone,
  Input,
  InspectorSection,
  InspectorValidatorLayout,
  Textarea,
} from "@frontend/workspace";
import { Checkbox, SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import { formatBytes } from "@backend/files/clipboard";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  computeHmacHex,
  type DigestResult,
} from "@backend/processors/hash";
import { computeAllHashesAsync } from "@backend/processors/dev-workers";

const TAB_OPTIONS: readonly SegmentOption<"text" | "file">[] = [
  { value: "text", label: "Text" },
  { value: "file", label: "File Checksum" },
];

export default function HashGeneratorEngine({
  preset,
  initialFiles,
  initialText,
}: ToolEngineProps) {
  const [tab, setTab] = useState<"text" | "file">(() =>
    preset?.tab === "file" ? "file" : "text"
  );
  const [text, setText] = useState<string>(() => initialText ?? "");
  const [uppercase, setUppercase] = useState(false);
  const [hmacKey, setHmacKey] = useState("");
  const [hmacSha256, setHmacSha256] = useState("");
  const [compareHash, setCompareHash] = useState("");

  const [fileLabel, setFileLabel] = useState<string | null>(null);
  const [digests, setDigests] = useState<DigestResult | null>(null);
  const [busy, setBusy] = useState(false);

  const hashFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setTab("file");
    setBusy(true);
    setFileLabel(`${file.name} (${formatBytes(file.size)})`);
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const res = await computeAllHashesAsync(buf);
      if (res.ok) setDigests(res.data);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const file = initialFiles?.[0];
    if (!file) return;
    void hashFile([file]);
  }, [initialFiles]);

  useEffect(() => {
    if (tab !== "text") return;
    let active = true;
    const run = async () => {
      if (!text) {
        if (active) {
          setDigests(null);
          setHmacSha256("");
        }
        return;
      }
      const bytes = new TextEncoder().encode(text);
      const res = await computeAllHashesAsync(bytes);
      if (!active) return;
      if (res.ok) setDigests(res.data);
      if (hmacKey) {
        const hmac = await computeHmacHex(text, hmacKey, "SHA-256");
        if (active) setHmacSha256(hmac.ok ? hmac.data : "");
      } else if (active) {
        setHmacSha256("");
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [hmacKey, tab, text]);

  const fmt = (v: string) => (uppercase ? v.toUpperCase() : v.toLowerCase());

  const rows = digests
    ? [
        { id: "SHA-256", value: fmt(digests.sha256) },
        { id: "SHA-512", value: fmt(digests.sha512) },
        { id: "SHA-384", value: fmt(digests.sha384) },
        { id: "SHA-1", value: fmt(digests.sha1) },
        { id: "MD5", value: fmt(digests.md5) },
        { id: "CRC32", value: fmt(digests.crc32) },
        ...(hmacSha256 ? [{ id: "HMAC-SHA256", value: fmt(hmacSha256) }] : []),
      ]
    : [];

  const matchedAlgo = compareHash.trim()
    ? rows.find((r) => r.value.toLowerCase() === compareHash.trim().toLowerCase())
    : null;

  return (
    <InspectorValidatorLayout
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl ariaLabel="Input type" options={TAB_OPTIONS} value={tab} onChange={setTab} />
          <Checkbox checked={uppercase} onCheckedChange={setUppercase} label="Uppercase hex" />
        </div>
      }
      inputSection={
        <div className="space-y-3">
          {tab === "text" ? (
            <>
              <Textarea
                aria-label="Text to hash"
                monospace
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type or paste text to hash locally..."
                className="min-h-[110px]"
              />
              <Input
                aria-label="Optional HMAC key"
                monospace
                value={hmacKey}
                onChange={(e) => setHmacKey(e.target.value)}
                placeholder="Optional HMAC-SHA256 secret key..."
              />
            </>
          ) : (
            <Dropzone
              onFiles={hashFile}
              title={fileLabel ?? "Drop any file to compute checksums"}
              subtitle="All MD5, CRC32 & SHA digests run 100% locally in your browser."
              badges={["ISO", "ZIP", "EXE", "PDF", "Any File"]}
            />
          )}
          <Input
            aria-label="Verify checksum (optional)"
            monospace
            value={compareHash}
            onChange={(e) => setCompareHash(e.target.value)}
            placeholder="Paste expected hash to verify match..."
          />
        </div>
      }
      validation={
        compareHash.trim()
          ? matchedAlgo
            ? { valid: true, label: `Matches ${matchedAlgo.id}`, detail: matchedAlgo.value }
            : { valid: false, label: "No digest match", detail: "None of the computed checksums match the expected value." }
          : undefined
      }
      onSample={() => {
        setTab("text");
        setText("GetThisShitDone local cryptographic checksum verification");
      }}
      onClear={() => {
        setText("");
        setHmacKey("");
        setCompareHash("");
        setFileLabel(null);
        setDigests(null);
      }}
      copyValue={rows.map((r) => `${r.id}: ${r.value}`).join("\n")}
      busy={busy}
      statusText={digests ? `Computed ${rows.length} digests (${formatBytes(digests.byteLength)})` : "Ready"}
    >
      <div className="space-y-2.5">
        {rows.map((row) => (
          <InspectorSection key={row.id} title={row.id} copyValue={row.value}>
            <p className="break-all font-mono text-[13px] text-[var(--ink)]">{row.value}</p>
          </InspectorSection>
        ))}
      </div>
    </InspectorValidatorLayout>
  );
}
