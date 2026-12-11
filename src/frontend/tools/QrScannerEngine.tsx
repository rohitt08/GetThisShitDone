"use client";

import jsQR from "jsqr";
import QRCode from "qrcode";
import { useCallback, useEffect, useState } from "react";
import { Dropzone, InspectorSection, InspectorValidatorLayout } from "@frontend/workspace";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";

export default function QrScannerEngine({ initialFiles }: ToolEngineProps) {
  const [decoded, setDecoded] = useState<string>("");
  const { url: previewUrl, setUrl: setPreviewUrl, clearUrl: clearPreviewUrl } = useObjectUrl();
  const [error, setError] = useState<ToolErrorDetail | null>(null);

  const scanFile = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    }).catch(() => null);

    if (!img) {
      setError({ title: "Unreadable image", reason: "Could not decode image file.", action: "Drop a valid PNG, JPG, WebP, or SVG QR image." });
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 400;
    canvas.height = img.naturalHeight || 400;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imgData.data, imgData.width, imgData.height);

    if (!code) {
      setDecoded("");
      setError({ title: "No QR code detected", reason: "jsQR could not find a readable QR matrix inside the image.", action: "Ensure quiet border margin around the QR code." });
      return;
    }

    setError(null);
    setDecoded(code.data);
  }, [setPreviewUrl]);

  useEffect(() => {
    if (initialFiles?.[0]) void scanFile([initialFiles[0]]);
  }, [initialFiles, scanFile]);

  const handleSample = async () => {
    const url = await QRCode.toDataURL("https://getthisshitdone.com/developer/", { width: 320, margin: 3 });
    const img = await new Promise<HTMLImageElement>((resolve) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 320;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, 320, 320);
    const qr = jsQR(d.data, 320, 320);
    setPreviewUrl(url);
    setDecoded(qr?.data ?? "https://getthisshitdone.com/developer/");
    setError(null);
  };

  return (
    <InspectorValidatorLayout
      inputSection={
        <Dropzone
          onFiles={scanFile}
          accept="image/*"
          title="Drop a QR Code image to decode locally"
          subtitle="Scans QR symbols via client-side jsQR pixel decoding with zero network calls."
          badges={["PNG", "JPG", "WebP", "SVG"]}
        />
      }
      onSample={() => void handleSample()}
      onClear={() => { setDecoded(""); clearPreviewUrl(); setError(null); }}
      copyValue={decoded}
      validation={decoded ? { valid: true, label: "QR Code Decoded", detail: `${decoded.length} chars` } : undefined}
      error={error}
      statusText={decoded ? "QR payload extracted" : "Drop a QR image"}
    >
      {previewUrl ? (
        <div className="flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Scanned QR preview" className="max-h-48 rounded border border-[var(--edge)] bg-white p-2" />
        </div>
      ) : null}
      {decoded ? (
        <InspectorSection title="Decoded QR Content" copyValue={decoded}>
          <p className="break-all font-mono text-[14px] font-bold text-[var(--ink)]">{decoded}</p>
        </InspectorSection>
      ) : null}
    </InspectorValidatorLayout>
  );
}
