"use client";

import { Check, ExternalLink, Mail, Minus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/Popover";
import { toast } from "@/components/ui/Toaster";
import { siteConfig } from "@/config/site";
import { formatBytes } from "@/lib/file/clipboard";
import { clearAllLocalData } from "@/lib/storage/clear";
import { getStorageSummary } from "@/lib/storage/idb";

interface CapabilityCheck {
  readonly id: string;
  readonly name: string;
  readonly caption: string;
  readonly supported: boolean;
}

const DEFAULT_CAPABILITIES: readonly CapabilityCheck[] = [
  { id: "workers", name: "Web Workers", caption: "background processing off main thread", supported: true },
  { id: "offscreen", name: "OffscreenCanvas", caption: "worker-based image encoding", supported: false },
  { id: "crypto", name: "Web Crypto", caption: "SHA hashing, AES-GCM & secure UUIDs", supported: true },
  { id: "webp", name: "WebP encoding", caption: "export compressed WebP images", supported: false },
  { id: "avif", name: "AVIF encoding", caption: "export next-gen AVIF images", supported: false },
  { id: "fsa", name: "File System Access", caption: "native open/save pickers (optional)", supported: false },
];

function checkCanvasMimeSupport(mime: string): boolean {
  if (typeof document === "undefined") return false;
  if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    return canvas.toDataURL(mime).startsWith(`data:${mime}`);
  } catch {
    return false;
  }
}

export function PrivacyClient() {
  const [confirmClear, setConfirmClear] = useState(false);
  const [capabilities, setCapabilities] = useState<readonly CapabilityCheck[]>(DEFAULT_CAPABILITIES);
  const [storageInfo, setStorageInfo] = useState<{
    usedBytes: number;
    quotaBytes: number | null;
    totalRecords: number;
  }>({
    usedBytes: 0,
    quotaBytes: null,
    totalRecords: 0,
  });

  const refreshStorage = async () => {
    const summary = await getStorageSummary();
    let quotaBytes: number | null = null;
    let browserUsage = summary.totalFileBytes;

    if (typeof navigator !== "undefined" && navigator.storage?.estimate) {
      try {
        const est = await navigator.storage.estimate();
        if (typeof est.usage === "number") browserUsage = Math.max(browserUsage, est.usage);
        if (typeof est.quota === "number") quotaBytes = est.quota;
      } catch {
        // ignore storage quota errors
      }
    }

    setStorageInfo({
      usedBytes: browserUsage,
      quotaBytes,
      totalRecords:
        summary.favoritesCount + summary.recentToolsCount + summary.recentFilesCount,
    });
  };

  useEffect(() => {
    let active = true;
    const probe = () => {
      if (!active) return;
      setCapabilities([
        {
          id: "workers",
          name: "Web Workers",
          caption: "background processing off main thread",
          supported: typeof Worker !== "undefined",
        },
        {
          id: "offscreen",
          name: "OffscreenCanvas",
          caption: "worker-based image processing",
          supported: typeof OffscreenCanvas !== "undefined",
        },
        {
          id: "crypto",
          name: "Web Crypto",
          caption: "SHA hashing, AES-GCM & secure UUIDs",
          supported: typeof crypto !== "undefined" && typeof crypto.subtle !== "undefined",
        },
        {
          id: "webp",
          name: "WebP encoding",
          caption: "export compressed WebP images",
          supported: checkCanvasMimeSupport("image/webp"),
        },
        {
          id: "avif",
          name: "AVIF encoding",
          caption: "export next-gen AVIF images",
          supported: checkCanvasMimeSupport("image/avif"),
        },
        {
          id: "fsa",
          name: "File System Access",
          caption: "native open/save pickers (optional)",
          supported: typeof window !== "undefined" && "showOpenFilePicker" in window,
        },
      ]);
    };
    void Promise.resolve().then(probe);
    void refreshStorage();
    return () => {
      active = false;
    };
  }, []);

  const handleEraseAll = async () => {
    await clearAllLocalData();
    await refreshStorage();
    toast("Erased all local browser data");
  };

  return (
    <article className="mx-auto w-full max-w-[1080px] px-4 pt-8 pb-24 md:px-10 md:pt-12">
      <header className="card card-ink anim-rise mb-12 p-6 md:p-10">
        <p className="local-note text-[var(--paper)] opacity-90">Privacy Center</p>
        <h1 className="mt-4 text-[52px] font-black uppercase leading-[0.86] tracking-[-0.055em] text-[var(--paper)] md:text-[88px]">
          Your files{" "}
          <br />
          stay{" "}
          <span
            data-cat="security"
            className="mark -rotate-1"
          >
            here.
          </span>
        </h1>
        <p className="mt-5 max-w-2xl text-[16px] font-medium leading-relaxed text-[var(--paper)] opacity-90 md:text-[18px]">
          Your files are processed inside this browser. Nothing is uploaded for processing, no account is required, and anything stored stays locally on this device until you clear it.
        </p>
      </header>

      <section className="grid gap-3 border-t border-[var(--edge)] py-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <h2 className="text-[20px] font-black uppercase leading-tight tracking-[-0.02em] text-[var(--ink)]">
          What happens to your files
        </h2>
        <div className="space-y-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
          <p>
            Selected files and pasted snippets are read into browser memory as{" "}
            <code className="rounded-[4px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--ink)]">
              ArrayBuffer
            </code>{" "}
            or{" "}
            <code className="rounded-[4px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--ink)]">
              Blob
            </code>{" "}
            objects and processed in place with TypeScript, Web Workers, Canvas 2D, PDF.js / pdf-lib, and Web Crypto.
          </p>
          <p>
            There are no backend upload endpoints, no cloud queues, and no third-party telemetry scripts reading your inputs.
          </p>
        </div>
      </section>

      <section className="grid gap-3 border-t border-[var(--edge)] py-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <h2 className="text-[20px] font-black uppercase leading-tight tracking-[-0.02em] text-[var(--ink)]">
          What the network is used for
        </h2>
        <div className="space-y-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
          <p>
            Standard tools never make network requests during execution. The browser only downloads the static HTML, JS, CSS, and{" "}
            <code className="rounded-[4px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--ink)]">
              /sw.js
            </code>{" "}
            Service Worker cache so routes work offline.
          </p>
          <p>
            SVG and Markdown previews sanitize inline scripts and strip untrusted remote content. The sole explicit network exception is the{" "}
            <Link href="/tools/http-client/" prefetch={false} className="font-semibold text-[var(--ink)] underline underline-offset-4">
              HTTP Client
            </Link>{" "}
            tool, which sends a direct browser request only when you click Send.
          </p>
        </div>
      </section>

      <section className="grid gap-3 border-t border-[var(--edge)] py-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <h2 className="text-[20px] font-black uppercase leading-tight tracking-[-0.02em] text-[var(--ink)]">
          What is stored on this device
        </h2>
        <div className="space-y-4 text-[15px] leading-relaxed text-[var(--ink-2)]">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Theme and shell language choices saved in browser storage (
              <code className="rounded-[4px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--ink)]">
                localStorage
              </code>
              ).
            </li>
            <li>
              Favorites, recent tool counts, and preferences stored strictly in{" "}
              <code className="rounded-[4px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--ink)]">
                IndexedDB
              </code>
              .
            </li>
            <li>Recent file metadata (optional file copy storage is disabled by default and capped at 25 MB).</li>
          </ul>

          <div className="card-flat flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <p className="text-[14px] font-bold text-[var(--ink)]">
                {formatBytes(storageInfo.usedBytes)} used
                {storageInfo.quotaBytes
                  ? ` of ~${formatBytes(storageInfo.quotaBytes)} available`
                  : ""}
              </p>
              <p className="text-[12.5px] text-[var(--ink-3)]">
                {storageInfo.totalRecords} saved records in this browser profile only. Not synced.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border-2 border-[var(--danger)] bg-transparent px-3 text-[13px] font-bold text-[var(--danger)] transition-colors hover:bg-[var(--danger-soft)]"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              <span>Erase local data</span>
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 border-t border-[var(--edge)] py-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <h2 className="text-[20px] font-black uppercase leading-tight tracking-[-0.02em] text-[var(--ink)]">
          Offline support
        </h2>
        <p className="text-[15px] leading-relaxed text-[var(--ink-2)]">
          The Service Worker precaches all 12 category hubs, core utility pages,{" "}
          <code className="rounded-[4px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--ink)]">
            /offline/
          </code>
          , and the PDF worker bundle so previously visited tools continue working offline.
        </p>
      </section>

      <section className="grid gap-3 border-t border-[var(--edge)] py-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <h2 className="text-[20px] font-black uppercase leading-tight tracking-[-0.02em] text-[var(--ink)]">
          Browser capabilities
        </h2>
        <div className="space-y-3">
          <p className="text-[15px] text-[var(--ink-2)]">
            Live checks against this browser session:
          </p>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {capabilities.map((cap) => (
              <li
                key={cap.id}
                className="card-flat flex items-center gap-3 px-3.5 py-2.5"
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border border-[var(--edge)] ${
                    cap.supported
                      ? "bg-[var(--mint)] text-[var(--on-cat)]"
                      : "bg-[var(--surface-2)] text-[var(--ink-3)]"
                  }`}
                >
                  {cap.supported ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  ) : (
                    <Minus className="h-3.5 w-3.5" strokeWidth={2.75} />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold text-[var(--ink)]">
                    {cap.name}{" "}
                    <span className="font-mono text-[11px] font-semibold text-[var(--ink-3)]">
                      ({cap.supported ? "Supported" : "Unavailable"})
                    </span>
                  </p>
                  <p className="truncate text-[12px] text-[var(--ink-3)]">
                    {cap.caption}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid gap-3 border-t border-[var(--edge)] py-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <h2 className="text-[20px] font-black uppercase leading-tight tracking-[-0.02em] text-[var(--ink)]">
          Limitations
        </h2>
        <div className="space-y-2.5 text-[15px] leading-relaxed text-[var(--ink-2)]">
          <p>
            Processing is bounded by browser tab memory (
            <code className="rounded-[4px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--ink)]">
              ArrayBuffer
            </code>{" "}
            limits vary by device). Very large videos or multi-hundred-megabyte PDFs should be split cleanly before batch raster operations.
          </p>
          <p>
            JWT verification checks HMAC secrets locally without fetching remote JWKS endpoints, and encrypted PDF unlocking rasterizes protected pages cleanly rather than stripping PDF encryption dicts on a server.
          </p>
        </div>
      </section>

      <section className="grid gap-3 border-t border-[var(--edge)] py-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <h2 className="text-[20px] font-black uppercase leading-tight tracking-[-0.02em] text-[var(--ink)]">
          Questions
        </h2>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${siteConfig.contactEmail}?subject=UniKit%20Privacy`}
              className="tactile inline-flex h-9 items-center gap-2 rounded-[var(--r-sm)] px-3.5 text-[13px] font-bold no-underline"
            >
              <Mail className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              <span>{siteConfig.contactEmail}</span>
            </a>
            <a
              href={siteConfig.issuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile inline-flex h-9 items-center gap-2 rounded-[var(--r-sm)] px-3.5 text-[13px] font-bold no-underline"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              <span>GitHub Issues</span>
            </a>
          </div>
          <p className="text-[12.5px] font-medium text-[var(--ink-3)]">
            {siteConfig.copyright}
          </p>
        </div>
      </section>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={() => void handleEraseAll()}
        title="Erase all local data?"
        description="This permanently deletes favorites, recent tools, file metadata, and saved copies from IndexedDB in this browser."
        confirmLabel="Erase data"
        tone="danger"
      />
    </article>
  );
}
