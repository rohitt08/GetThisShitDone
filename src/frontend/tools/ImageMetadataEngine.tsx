"use client";

import { Download, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone, InspectorMetricGrid, InspectorSection, InspectorValidatorLayout } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { formatBytes } from "@backend/files/clipboard";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";
import type { ToolEngineProps } from "@backend/catalog/types";
import { parseImageExifBinary, type ParsedExifInfo } from "@backend/processors/exif";

export default function ImageMetadataEngine({ initialFiles }: ToolEngineProps) {
  const { image, loadFiles, clear } = useLoadedImage(initialFiles);
  const [exif, setExif] = useState<ParsedExifInfo | null>(null);
  const [cleanUrl, setCleanUrl] = useState("");

  useEffect(() => {
    if (!image) { setExif(null); setCleanUrl(""); return; }
    let active = true;
    void image.file.arrayBuffer().then((buf) => {
      if (!active) return;
      setExif(parseImageExifBinary(new Uint8Array(buf), image.width, image.height));
    });
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext("2d")!.drawImage(image.element, 0, 0);
    let url = "";
    canvas.toBlob((b) => {
      if (!active || !b) return;
      url = URL.createObjectURL(b);
      setCleanUrl(url);
    }, "image/png");
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [image]);

  return (
    <InspectorValidatorLayout
      controls={
        cleanUrl ? (
          <a href={cleanUrl} download={`clean-${image?.file.name.replace(/\.[^.]+$/, "") || "image"}.png`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" /> Download Metadata-Stripped PNG
          </a>
        ) : (
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
        )
      }
      inputSection={
        <Dropzone onFiles={loadFiles} accept="image/*" title={image ? image.file.name : "Drop image to inspect EXIF & dimensions or scrub private metadata"} subtitle="Inspects TIFF IFD0 headers and creates a fresh Canvas copy with GPS/EXIF removed." badges={["EXIF", "GPS Scrub", "Offline"]} />
      }
      onClear={clear}
      statusText={exif ? `${exif.width}×${exif.height} · ${exif.hasExif ? "EXIF Present" : "No EXIF"}` : "Drop image"}
    >
      {image && exif ? (
        <>
          <InspectorMetricGrid
            metrics={[
              { label: "Dimensions", value: `${exif.width} × ${exif.height} px` },
              { label: "Aspect Ratio", value: `${(exif.width / exif.height).toFixed(3)}:1` },
              { label: "File Size", value: formatBytes(image.file.size) },
              { label: "EXIF APP1 Segment", value: exif.hasExif ? "Detected" : "Clean / None", tone: exif.hasExif ? "warning" : "success", monospace: false },
            ]}
          />
          <InspectorSection title="EXIF Tags" badge={`${exif.tags.length}`}>
            {exif.tags.length === 0 ? (
              <p className="flex items-center gap-2 text-[13px] text-[var(--success)]">
                <ShieldCheck className="h-4 w-4" /> No camera/location EXIF headers detected in file.
              </p>
            ) : (
              <div className="divide-y divide-[var(--line-soft)] font-mono text-[12.5px]">
                {exif.tags.map((t, i) => (
                  <div key={`${t.tag}-${i}`} className="flex justify-between py-1.5">
                    <span className="font-bold">{t.tag}</span>
                    <span>{t.value}</span>
                  </div>
                ))}
              </div>
            )}
          </InspectorSection>
        </>
      ) : null}
    </InspectorValidatorLayout>
  );
}
