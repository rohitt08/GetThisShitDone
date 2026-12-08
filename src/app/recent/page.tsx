"use client";

import { ArrowRight, Clock, FileText, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Popover";
import { toast } from "@/components/ui/Toaster";
import { ToolCard } from "@/components/ui/ToolCard";
import { formatBytes, relativeTime } from "@/lib/file/clipboard";
import { getTool } from "@/lib/registry";
import { FILE_KIND_LABEL } from "@/lib/registry/categories";
import type { ToolMetadata } from "@/lib/registry/types";
import { useFavorites } from "@/lib/storage/favorites";
import { setHandoff } from "@/lib/storage/handoff";
import {
  clearRecentFiles,
  clearRecentTools,
  useRecentFiles,
  useRecentTools,
} from "@/lib/storage/recents";

export default function RecentPage() {
  const router = useRouter();
  const recentTools = useRecentTools();
  const recentFiles = useRecentFiles();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [clearToolsOpen, setClearToolsOpen] = useState(false);
  const [clearFilesOpen, setClearFilesOpen] = useState(false);

  const toolEntries = recentTools
    .map((rec) => ({ rec, tool: getTool(rec.toolId) }))
    .filter((entry): entry is { rec: (typeof recentTools)[number]; tool: ToolMetadata } =>
      Boolean(entry.tool)
    );

  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="Recent" />

      <div className="mx-auto w-full max-w-[1180px] space-y-10 px-4 py-6 md:px-10 md:py-10">
        <div>
          <h1 className="text-[32px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
            Recent
          </h1>
          <p className="mt-1 text-[14px] text-[var(--ink-3)]">
            Your last 12 opened tools and 24 files, stored locally in IndexedDB.
          </p>
        </div>

        {/* Recent Tools */}
        <section aria-labelledby="recent-tools-heading">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2
              id="recent-tools-heading"
              className="text-[20px] font-extrabold tracking-[-0.02em] text-[var(--ink)]"
            >
              Recent tools ({toolEntries.length})
            </h2>
            {toolEntries.length > 0 ? (
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
                onClick={() => setClearToolsOpen(true)}
              >
                Clear tools
              </Button>
            ) : null}
          </div>

          {toolEntries.length === 0 ? (
            <div className="card-flat stripes flex flex-col items-center p-8 text-center">
              <Clock className="mb-2 h-5 w-5 text-[var(--ink-3)]" strokeWidth={2.25} aria-hidden="true" />
              <p className="text-[15px] font-bold text-[var(--ink)]">No recent tools yet</p>
              <p className="mt-1 text-[13px] text-[var(--ink-3)]">
                Tools you open appear here automatically for quick resumption.
              </p>
              <Link
                href="/developer/"
                className="tactile mt-4 inline-flex h-8 items-center rounded-[var(--r-sm)] px-3 text-[12.5px] font-semibold no-underline"
              >
                Open Developer tools
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {toolEntries.map(({ rec, tool }) => (
                <div key={tool.id} className="flex flex-col gap-1.5">
                  <ToolCard
                    tool={tool}
                    variant="standard"
                    favorited={isFavorite(tool.id)}
                    onToggleFavorite={(id) => void toggleFavorite(id)}
                  />
                  <p className="px-1 font-mono text-[11px] text-[var(--ink-3)]">
                    Used {rec.count}× · {relativeTime(rec.usedAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Files */}
        <section aria-labelledby="recent-files-heading">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2
              id="recent-files-heading"
              className="text-[20px] font-extrabold tracking-[-0.02em] text-[var(--ink)]"
            >
              Recent files ({recentFiles.length})
            </h2>
            {recentFiles.length > 0 ? (
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
                onClick={() => setClearFilesOpen(true)}
              >
                Clear files
              </Button>
            ) : null}
          </div>

          {recentFiles.length === 0 ? (
            <div className="card-flat stripes p-6 text-center">
              <p className="text-[14px] font-bold text-[var(--ink)]">No recent files recorded</p>
              <p className="mt-1 text-[13px] text-[var(--ink-3)]">
                Drop a file on Home or inside any tool when file history is enabled in Settings.
              </p>
            </div>
          ) : (
            <div className="card divide-y divide-[var(--line-soft)] overflow-hidden">
              {recentFiles.map((file) => {
                const targetTool = getTool(file.toolId);
                return (
                  <div
                    key={file.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <FileText className="h-4 w-4 shrink-0 text-[var(--ink-3)]" strokeWidth={2.25} aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-bold text-[var(--ink)]">
                          {file.name}
                        </p>
                        <p className="font-mono text-[11.5px] text-[var(--ink-3)]">
                          {FILE_KIND_LABEL[file.kind]} ({file.format.toUpperCase()}) ·{" "}
                          {formatBytes(file.size)} · {relativeTime(file.openedAt)}
                        </p>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="secondary"
                      rightIcon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
                      onClick={() => {
                        if (file.blob) {
                          const restored = new File([file.blob], file.name, {
                            type: file.type,
                          });
                          setHandoff(file.toolId, { files: [restored], source: "recent" });
                        }
                        router.push(`/tools/${file.toolId}/`);
                      }}
                    >
                      {file.blob
                        ? `Reopen in ${targetTool?.name ?? file.toolId}`
                        : `Open ${targetTool?.name ?? file.toolId}`}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={clearToolsOpen}
        onClose={() => setClearToolsOpen(false)}
        onConfirm={() => {
          void clearRecentTools().then(() => toast("Cleared recent tools"));
        }}
        title="Clear recent tools?"
        description="Removes your recent tool history from this browser."
        confirmLabel="Clear tools"
        tone="danger"
      />

      <ConfirmDialog
        open={clearFilesOpen}
        onClose={() => setClearFilesOpen(false)}
        onConfirm={() => {
          void clearRecentFiles().then(() => toast("Cleared recent files"));
        }}
        title="Clear recent files?"
        description="Removes all recent file metadata and cached copies from this browser."
        confirmLabel="Clear files"
        tone="danger"
      />
    </div>
  );
}
