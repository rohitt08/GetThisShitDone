"use client";

import { useEffect, useId, useState } from "react";
import { Dropzone, Input, InspectorMetricGrid, InspectorSection, InspectorValidatorLayout } from "@frontend/workspace";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import { inspectFontBytes, type FontMetadata } from "@backend/processors/font-inspector";

export default function FontInspectorEngine({ initialFiles }: ToolEngineProps) {
  const [meta, setMeta] = useState<FontMetadata | null>(null);
  const [fileName, setFileName] = useState("");
  const [sampleText, setSampleText] = useState("Pack my box with five dozen liquor jugs — 0123456789");
  const [fontLoadedName, setFontLoadedName] = useState<string | null>(null);
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const uid = useId().replace(/:/g, "");

  const loadFontFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setFileName(file.name);
    const buf = new Uint8Array(await file.arrayBuffer());
    const res = inspectFontBytes(buf);
    if (!res.ok) {
      setMeta(null);
      setError(res.error);
      return;
    }
    setError(null);
    setMeta(res.data);

    try {
      const familyAlias = `GtsdPreview_${uid}_${Date.now()}`;
      const ab = new ArrayBuffer(buf.byteLength);
      new Uint8Array(ab).set(buf);
      const face = new FontFace(familyAlias, ab);
      const loaded = await face.load();
      document.fonts.add(loaded);
      setFontLoadedName(familyAlias);
    } catch {
      setFontLoadedName(null);
    }
  };

  useEffect(() => {
    if (initialFiles && initialFiles[0]) void loadFontFiles([initialFiles[0]]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <div className="space-y-3">
          <Dropzone
            onFiles={loadFontFiles}
            accept=".ttf,.otf,.woff,.woff2"
            title={fileName ? `Loaded: ${fileName}` : "Drop TTF, OTF, WOFF, or WOFF2 font"}
            subtitle="Inspect OpenType tables, glyph counts, unitsPerEm, and type custom specimens live."
            badges={["TTF", "OTF", "WOFF", "WOFF2"]}
          />
          <Input aria-label="Specimen text" value={sampleText} onChange={(e) => setSampleText(e.target.value)} />
        </div>
      }
      error={error}
      statusText={meta ? `${meta.familyName} · ${meta.sfntVersion}` : "Drop a font file"}
    >
      {meta ? (
        <>
          <InspectorMetricGrid
            metrics={[
              { label: "Family", value: meta.familyName, monospace: false },
              { label: "Style", value: meta.subfamilyName, monospace: false },
              { label: "Format", value: meta.sfntVersion, monospace: false },
              { label: "Units Per EM", value: meta.unitsPerEm },
              { label: "Glyph Count", value: meta.numGlyphs || "Compressed" },
              { label: "SFNT Tables", value: meta.numTables },
            ]}
          />
          <InspectorSection title="Live Font Specimen" badge={fontLoadedName ? "Loaded" : "System fallback"}>
            <div className="space-y-3" style={fontLoadedName ? { fontFamily: `"${fontLoadedName}", sans-serif` } : undefined}>
              <p className="text-[30px] leading-snug text-[var(--ink)]">{sampleText}</p>
              <p className="text-[16px] text-[var(--ink-2)]">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 !@#$%^&*()</p>
            </div>
          </InspectorSection>
          <InspectorSection title="OpenType Tables" copyValue={meta.tableTags.join(", ")}>
            <div className="flex flex-wrap gap-1.5 font-mono text-[12px]">
              {meta.tableTags.map((tag) => (
                <span key={tag} className="rounded border border-[var(--edge)] bg-[var(--surface-2)] px-2 py-0.5">{tag}</span>
              ))}
            </div>
          </InspectorSection>
        </>
      ) : null}
    </InspectorValidatorLayout>
  );
}
