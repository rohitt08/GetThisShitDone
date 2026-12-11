"use client";

import { ArrowRight, Clock, FileText, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DesktopBreadcrumbBar } from "@frontend/layout/AppShell";
import { Button } from "@frontend/components/Button";
import { ConfirmDialog } from "@frontend/components/Popover";
import { toast } from "@frontend/components/Toaster";
import { ToolCard } from "@frontend/components/ToolCard";
import { formatBytes, relativeTime } from "@backend/files/clipboard";
import { getTool } from "@backend/catalog";
import { FILE_KIND_LABEL } from "@backend/catalog/categories";
import type { ToolMetadata } from "@backend/catalog/types";
import { useFavorites } from "@backend/storage/favorites";
import { setHandoff } from "@backend/storage/handoff";
import {
  clearRecentFiles,
  clearRecentTools,
  useRecentFiles,
  useRecentTools,
} from "@backend/storage/recents";

export function RecentClient() {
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

      <div className="mx-auto w-full max-w-[1280px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="border-b border-[var(--edge)] pb-5">
          <h1 className="font-display text-[28px] font-bold tracking-[-0.025em] text-[var(--ink)] md:text-[32px]">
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
              className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              Recent tools ({toolEntries.length})
            </h2>
            {toolEntries.length > 0 ? (
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
                onClick={() => setClearToolsOpen(true)}
              >
                Clear tools
              </Button>
            ) : null}
          </div>

          {toolEntries.length === 0 ? (
            <div className="studio-card flex flex-col items-center p-8 text-center">
              <Clock className="mb-2 h-5 w-5 text-[var(--ink-3)]" strokeWidth={1.75} aria-hidden="true" />
              <p className="font-display text-[15px] font-bold text-[var(--ink)]">No recent tools yet</p>
              <p className="mt-1 text-[13px] text-[var(--ink-3)]">
                Tools you open appear here automatically for quick resumption.
              </p>
              <Link
                href="/"
                className="mt-4 inline-flex h-8 items-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] px-3 text-[12.5px] font-medium text-[var(--ink)] no-underline hover:border-[var(--accent)]"
              >
                Explore toolbox
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
              className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              Recent files ({recentFiles.length})
            </h2>
            {recentFiles.length > 0 ? (
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
                onClick={() => setClearFilesOpen(true)}
              >
                Clear files
              </Button>
            ) : null}
          </div>

          {recentFiles.length === 0 ? (
            <div className="studio-card p-6 text-center">
              <p className="font-display text-[14px] font-bold text-[var(--ink)]">No recent files recorded</p>
              <p className="mt-1 text-[13px] text-[var(--ink-3)]">
                Drop a file on Home or inside any tool when file history is enabled in Settings.
              </p>
            </div>
          ) : (
            <div className="studio-panel divide-y divide-[var(--edge)] overflow-hidden">
              {recentFiles.map((file) => {
                const targetTool = getTool(file.toolId);
                return (
                  <div
                    key={file.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <FileText className="h-4 w-4 shrink-0 text-[var(--ink-3)]" strokeWidth={1.75} aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate font-display text-[13.5px] font-semibold text-[var(--ink)]">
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
                      rightIcon={<ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" strokeWidth={1.75} aria-hidden="true" />}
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
