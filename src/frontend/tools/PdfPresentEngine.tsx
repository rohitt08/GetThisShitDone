"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, FilePlus2, Maximize2 } from "lucide-react";
import { Button, Dropzone, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import { createSamplePdfBytes, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";

export default function PdfPresentEngine() {
  const [slides, setSlides] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState<ToolError | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const loadDeck = async (file: File) => {
    setError(null);
    setFileName(file.name);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const jsDoc = await openPdfJsDoc(bytes);
      const imgs: string[] = [];
      try {
        for (let i = 1; i <= jsDoc.numPages; i += 1) {
          const { canvas } = await renderPdfPageToCanvas(jsDoc, i, 1.8);
          imgs.push(canvas.toDataURL("image/png"));
        }
      } finally {
        await jsDoc.destroy();
      }
      setSlides(imgs);
      setIndex(0);
    } catch (err) {
      setError({ title: "Deck load failed", reason: err instanceof Error ? err.message : "Could not render slides.", action: "Drop an unencrypted PDF." });
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Keynote Presentation Deck", 5);
    await loadDeck(new File([bytes], "keynote-sample.pdf", { type: "application/pdf" }));
  };

  const go = useCallback(
    (delta: number) => setIndex((i) => Math.max(0, Math.min(Math.max(0, slides.length - 1), i + delta))),
    [slides.length]
  );

  useEffect(() => {
    if (slides.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, slides.length]);

  const enterFullscreen = () => {
    void stageRef.current?.requestFullscreen?.();
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={slides.length ? `Slide ${index + 1} / ${slides.length}` : "Drop PDF deck"}>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample Deck</Button>
          {slides.length > 0 ? (
            <>
              <Button size="icon" variant="secondary" aria-label="Previous slide" disabled={index <= 0} onClick={() => go(-1)}><ChevronLeft className="h-4 w-4" /></Button>
              <Button size="icon" variant="secondary" aria-label="Next slide" disabled={index >= slides.length - 1} onClick={() => go(1)}><ChevronRight className="h-4 w-4" /></Button>
            </>
          ) : null}
        </div>
        {slides.length > 0 ? (
          <Button size="sm" variant="primary" onClick={enterFullscreen}>
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" /> Fullscreen Present
          </Button>
        ) : null}
      </ToolActionBar>
      <ToolErrorBanner error={error} />

      {slides.length === 0 ? (
        <Dropzone onFiles={(f) => { if (f[0]) void loadDeck(f[0]); }} accept="application/pdf,.pdf" title={fileName || "Drop any PDF slide deck to present fullscreen with keyboard arrows"} badges={["Fullscreen Stage", "Arrow / Space Nav"]} />
      ) : (
        <div ref={stageRef} className="card flex flex-col items-center justify-center bg-[#141311] p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={slides[index]!} alt={`Slide ${index + 1}`} className="max-h-[640px] rounded border border-neutral-800 bg-white object-contain shadow-xl" />
          <p className="mt-3 font-mono text-[12px] text-neutral-400">
            Slide {index + 1} of {slides.length} · Use Left/Right arrows or Spacebar to advance
          </p>
        </div>
      )}
    </ToolPage>
  );
}
