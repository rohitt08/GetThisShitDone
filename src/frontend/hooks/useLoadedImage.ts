import { useEffect, useState } from "react";

export interface LoadedImageInfo {
  file: File;
  url: string;
  width: number;
  height: number;
  element: HTMLImageElement;
}

export function loadImageFile(file: File): Promise<LoadedImageInfo> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        file,
        url,
        width: img.naturalWidth || 1,
        height: img.naturalHeight || 1,
        element: img,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode image "${file.name}".`));
    };
    img.src = url;
  });
}

export function createSamplePngFile(name = "sample.png", w = 640, h = 400): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#4D6FFF");
    grad.addColorStop(0.55, "#B8A7FF");
    grad.addColorStop(1, "#FFD84D");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.25, 70, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#161513";
    ctx.font = "900 44px system-ui, sans-serif";
    ctx.fillText("GetThisShitDone Sample Image", 44, h * 0.52);
    ctx.font = "600 18px monospace";
    ctx.fillText(`${w}×${h} · Local Canvas`, 44, h * 0.65);

    canvas.toBlob((blob) => {
      resolve(new File([blob ?? new Blob()], name, { type: "image/png" }));
    }, "image/png");
  });
}

export function useLoadedImage(initialFiles?: File[]) {
  const [image, setImage] = useState<LoadedImageInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    try {
      const next = await loadImageFile(f);
      setImage((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return next;
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    }
  };

  useEffect(() => {
    if (initialFiles && initialFiles[0]) void loadFiles([initialFiles[0]]);
  }, [initialFiles]);

  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image.url);
    };
  }, [image]);

  return { image, error, loadFiles, clear: () => setImage(null) };
}
