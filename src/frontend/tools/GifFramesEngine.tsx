"use client";

import JSZip from "jszip";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";

interface ExtractedFrame {
  index: number;
  url: string;
  blob: Blob;
}

export default function GifFramesEngine({ initialFiles }: ToolEngineProps) {
  const [frames, setFrames] = useState<ExtractedFrame[]>([]);
  const [error, setError] = useState<ToolErrorDetail | null>(null);

  const decodeGif = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    const extracted: ExtractedFrame[] = [];

    const ImgDecoder = (window as unknown as {
      ImageDecoder?: new (init: { data: BufferSource; type: string }) => {
        tracks: { selectedTrack: { frameCount: number } | null; ready: Promise<void> };
        decode: (opts: { frameIndex: number }) => Promise<{ image: CanvasImageSource & { displayWidth?: number; displayHeight?: number; close?: () => void } }>;
      };
    }).ImageDecoder;

    if (ImgDecoder) {
      try {
        const decoder = new ImgDecoder({ data: await f.arrayBuffer(), type: "image/gif" });
        await decoder.tracks.ready;
        const count = Math.min(60, decoder.tracks.selectedTrack?.frameCount ?? 1);
        for (let i = 0; i < count; i++) {
          const { image } = await decoder.decode({ frameIndex: i });
          const canvas = document.createElement("canvas");
          canvas.width = image.displayWidth ?? 320;
          canvas.height = image.displayHeight ?? 240;
          canvas.getContext("2d")!.drawImage(image, 0, 0);
          image.close?.();
          const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b ?? new Blob()), "image/png"));
          extracted.push({ index: i + 1, blob, url: URL.createObjectURL(blob) });
        }
        setFrames(extracted);
        return;
      } catch {
        // fall through to single-frame canvas fallback
      }
    }

    const url = URL.createObjectURL(f);
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const el = new Image();
      el.onload = () => res(el);
      el.onerror = rej;
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 320;
    canvas.height = img.naturalHeight || 240;
    canvas.getContext("2d")!.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b ?? new Blob()), "image/png"));
    setFrames([{ index: 1, blob, url: URL.createObjectURL(blob) }]);
  };

  useEffect(() => {
    if (initialFiles?.[0]) void decodeGif([initialFiles[0]]);
  }, [initialFiles]);

  useSyncToolStatus(`${frames.length} GIF frames extracted`, error, false);

  const downloadZip = async () => {
    const zip = new JSZip();
    for (const fr of frames) zip.file(`frame-${String(fr.index).padStart(3, "0")}.png`, fr.blob);
    const blob = await zip.generateAsync({ type: "blob" });
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u;
    a.download = "gif-frames.zip";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <Button size="sm" variant="primary" disabled={frames.length === 0} onClick={() => void downloadZip()}>
          <Download className="h-3.5 w-3.5" /> Download All Frames ZIP
        </Button>
      </ToolActionBar>
      <ToolErrorBanner error={error} />
      <Dropzone onFiles={decodeGif} accept=".gif,image/gif" title="Drop a .gif animation to extract individual frames" badges={["GIF89a", "PNG ZIP"]} />
      {frames.length > 0 ? (
        <WorkbenchPane title={`Extracted Frames (${frames.length})`}>
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 lg:grid-cols-6">
            {frames.map((fr) => (
              <a key={fr.index} href={fr.url} download={`frame-${fr.index}.png`} className="card-flat p-1.5 text-center no-underline">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={fr.url} alt={`Frame ${fr.index}`} className="w-full object-contain" />
                <span className="mt-1 block font-mono text-[11px]">#{fr.index}</span>
              </a>
            ))}
          </div>
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
