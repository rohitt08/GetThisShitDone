"use client";

import { useEffect, useMemo, useState } from "react";
import { DualPaneLayout, readFileAsText } from "@frontend/workspace";
import { Dropzone } from "@frontend/components/Dropzone";
import { Checkbox, SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import { formatBytes } from "@backend/files/clipboard";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  bytesToBase64,
  decodeTextBase64,
  encodeTextBase64,
} from "@backend/processors/base64";

const TAB_OPTIONS: readonly SegmentOption<"text" | "file">[] = [
  { value: "text", label: "Text" },
  { value: "file", label: "Image / File" },
];

const DIR_OPTIONS: readonly SegmentOption<"encode" | "decode">[] = [
  { value: "encode", label: "Encode" },
  { value: "decode", label: "Decode" },
];

const SAMPLE_TEXT = '{"service":"getthisshitdone","local":true,"greeting":"Hello GetThisShitDone 🚀"}';
const SAMPLE_B64 = "eyJzZXJ2aWNlIjoidW5pa2l0IiwibG9jYWwiOnRydWUsImdyZWV0aW5nIjoiSGVsbG8gVW5pS2l0IPCfmIAifQ==";

export default function Base64Engine({ preset, initialFiles, initialText }: ToolEngineProps) {
  const [tab, setTab] = useState<"text" | "file">(() =>
    preset?.tab === "file" ? "file" : "text"
  );
  const [dir, setDir] = useState<"encode" | "decode">(() =>
    preset?.dir === "decode" ? "decode" : "encode"
  );
  const [urlSafe, setUrlSafe] = useState(false);
  const [wrap76, setWrap76] = useState(false);
  const [includeDataPrefix, setIncludeDataPrefix] = useState(true);

  const [input, setInput] = useState<string>(() => initialText ?? "");
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    mime: string;
    size: number;
    base64: string;
  } | null>(null);

  useEffect(() => {
    const file = initialFiles?.[0];
    if (!file) return;
    let active = true;
    if (file.type.startsWith("image/") || tab === "file") {
      void file.arrayBuffer().then((buf) => {
        if (!active) return;
        setTab("file");
        setFileInfo({
          name: file.name,
          mime: file.type || "application/octet-stream",
          size: file.size,
          base64: bytesToBase64(new Uint8Array(buf), urlSafe),
        });
      });
    } else {
      void readFileAsText(file).then((text) => {
        if (active) setInput(text);
      });
    }
    return () => {
      active = false;
    };
  }, [initialFiles, tab, urlSafe]);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    setFileInfo({
      name: file.name,
      mime: file.type || "application/octet-stream",
      size: file.size,
      base64: bytesToBase64(new Uint8Array(buf), false),
    });
  };

  const textResult = useMemo(() => {
    if (tab !== "text" || !input) return null;
    return dir === "encode" ? encodeTextBase64(input, { urlSafe, wrap76 }) : decodeTextBase64(input);
  }, [dir, input, tab, urlSafe, wrap76]);

  const fileOutput = useMemo(() => {
    if (!fileInfo) return "";
    const b64 = urlSafe
      ? fileInfo.base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
      : fileInfo.base64;
    return includeDataPrefix ? `data:${fileInfo.mime};base64,${b64}` : b64;
  }, [fileInfo, includeDataPrefix, urlSafe]);

  const output = tab === "file" ? fileOutput : textResult?.ok ? textResult.data : "";

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <SegmentedControl ariaLabel="Mode" options={TAB_OPTIONS} value={tab} onChange={setTab} />
      {tab === "text" ? (
        <SegmentedControl ariaLabel="Direction" options={DIR_OPTIONS} value={dir} onChange={setDir} />
      ) : (
        <Checkbox
          checked={includeDataPrefix}
          onCheckedChange={setIncludeDataPrefix}
          label="Data URI prefix"
        />
      )}
      <Checkbox checked={urlSafe} onCheckedChange={setUrlSafe} label="URL-safe" />
      {tab === "text" && dir === "encode" ? (
        <Checkbox checked={wrap76} onCheckedChange={setWrap76} label="Wrap 76" />
      ) : null}
    </div>
  );

  return (
    <DualPaneLayout
      inputValue={tab === "text" ? input : fileInfo?.base64 ?? ""}
      onInputChange={tab === "text" ? setInput : undefined}
      outputValue={output}
      inputLabel={tab === "file" ? "File Input" : dir === "encode" ? "Plain Text" : "Base64 String"}
      outputLabel={tab === "file" ? "Base64 / Data URI" : dir === "encode" ? "Base64 Output" : "Decoded Text"}
      renderInput={
        tab === "file"
          ? () => (
              <div className="flex flex-col gap-3 p-4">
                <Dropzone
                  onFiles={handleFile}
                  title={fileInfo ? `${fileInfo.name} (${formatBytes(fileInfo.size)})` : "Drop any image or file"}
                  subtitle={fileInfo ? `MIME: ${fileInfo.mime}` : "Converts bytes locally to Base64 or Data URI"}
                  badges={["PNG", "JPG", "SVG", "PDF", "Binary"]}
                />
                {fileInfo && fileInfo.mime.startsWith("image/") ? (
                  <div className="flex justify-center rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface-2)] p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`data:${fileInfo.mime};base64,${fileInfo.base64}`}
                      alt={fileInfo.name}
                      className="max-h-48 object-contain"
                    />
                  </div>
                ) : null}
              </div>
            )
          : undefined
      }
      controls={controls}
      onSample={
        tab === "text"
          ? () => setInput(dir === "encode" ? SAMPLE_TEXT : SAMPLE_B64)
          : undefined
      }
      onClear={() => {
        setInput("");
        setFileInfo(null);
      }}
      onSwap={
        tab === "text" && textResult?.ok
          ? () => {
              setInput(textResult.data);
              setDir((d) => (d === "encode" ? "decode" : "encode"));
            }
          : undefined
      }
      swapDisabled={tab !== "text" || !textResult?.ok}
      downloadFilename={tab === "file" ? "file-base64.txt" : dir === "encode" ? "encoded.b64.txt" : "decoded.txt"}
      showStats
      showDelta
      error={tab === "text" && textResult && !textResult.ok ? textResult.error : null}
      statusText={
        tab === "file"
          ? fileInfo
            ? `${fileInfo.name} · ${formatBytes(fileInfo.size)}`
            : "Drop a file to convert"
          : textResult?.ok
            ? textResult.meta?.statusNote ?? null
            : "Ready"
      }
    />
  );
}
