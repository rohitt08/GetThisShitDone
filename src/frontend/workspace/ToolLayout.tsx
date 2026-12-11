"use client";

import { SlidersHorizontal, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@frontend/components/Button";
import { BottomSheet, Tooltip } from "@frontend/components/Popover";
import { useIsDesktop } from "@frontend/hooks/useIsDesktop";
import { ToolActionBar, ToolErrorBanner, type ToolErrorInput } from "./ToolControls";
import { useSyncToolStatus } from "./ToolShell";

export interface RailItem {
  readonly id: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly disabled?: boolean;
}

export interface RailButtonProps {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export function RailButton({
  icon: Icon,
  label,
  active = false,
  disabled = false,
  onClick,
}: RailButtonProps) {
  return (
    <Tooltip content={label} side="right">
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        disabled={disabled}
        onClick={onClick}
        className={`inline-flex h-10 w-10 items-center justify-center rounded-[var(--r)] border transition-colors duration-[var(--dur-fast)] ease-[var(--ease)] disabled:cursor-not-allowed disabled:opacity-50 ${
          active
            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
            : "border-transparent bg-transparent text-[var(--ink-2)] hover:border-[var(--edge-strong)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
        }`}
      >
        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </Tooltip>
  );
}

const STAGE_SURFACE_CLASS: Record<NonNullable<ToolLayoutProps["stageSurface"]>, string> = {
  plain: "",
  checker: "checker",
  "grid-paper": "bg-[var(--paper)]",
  stripes: "bg-[var(--surface)]",
};

export interface ToolLayoutProps {
  railItems?: readonly RailItem[];
  activeRailId?: string;
  onRailChange?: (id: string) => void;
  stageHeader?: ReactNode;
  stageSurface?: "plain" | "checker" | "grid-paper" | "stripes";
  inspector?: ReactNode;
  inspectorTitle?: string;
  inspectorFooter?: ReactNode;
  onSample?: () => void;
  sampleLabel?: string;
  onReset?: () => void;
  onClear?: () => void;
  copyValue?: string | (() => string);
  copyLabel?: string;
  downloadValue?: string | (() => string);
  downloadBlob?: Blob | (() => Blob | null);
  downloadFilename?: string;
  downloadMimeType?: string;
  onDownload?: () => void;
  downloadLabel?: string;
  error?: ToolErrorInput;
  onRetryError?: () => void;
  onDismissError?: () => void;
  statusText?: string | null;
  busy?: boolean;
  children: ReactNode;
  className?: string;
}

export function ToolLayout({
  railItems,
  activeRailId,
  onRailChange,
  stageHeader,
  stageSurface = "plain",
  inspector,
  inspectorTitle = "Options",
  inspectorFooter,
  onSample,
  sampleLabel,
  onReset,
  onClear,
  copyValue,
  copyLabel,
  downloadValue,
  downloadBlob,
  downloadFilename,
  downloadMimeType,
  onDownload,
  downloadLabel = "Export",
  error,
  onRetryError,
  onDismissError,
  statusText,
  busy = false,
  children,
  className = "",
}: ToolLayoutProps) {
  const isDesktop = useIsDesktop();
  const [sheetOpen, setSheetOpen] = useState(false);

  useSyncToolStatus(statusText, error, busy);

  const hasActions = Boolean(
    onSample ||
      onReset ||
      onClear ||
      copyValue !== undefined ||
      onDownload ||
      downloadValue !== undefined ||
      downloadBlob !== undefined
  );

  return (
    <div className={`flex min-h-0 flex-1 flex-col md:flex-row ${className}`.trim()}>
      {/* Desktop 56px Left Rail */}
      {railItems && railItems.length > 0 ? (
        <nav
          aria-label="Tool modes"
          className="hidden w-[56px] shrink-0 flex-col items-center gap-1.5 border-e border-[var(--edge)] bg-[var(--surface)] py-3 md:flex"
        >
          {railItems.map((item) => (
            <RailButton
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={item.id === activeRailId}
              disabled={item.disabled}
              onClick={() => onRailChange?.(item.id)}
            />
          ))}
        </nav>
      ) : null}

      {/* Fluid Canvas / Stage */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto p-4 max-md:pb-24 md:p-6">
        {stageHeader || hasActions ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">{stageHeader}</div>
            {hasActions ? (
              <ToolActionBar
                onSample={onSample}
                sampleLabel={sampleLabel}
                onReset={onReset}
                onClear={onClear}
                copyValue={copyValue}
                copyLabel={copyLabel}
                downloadValue={downloadValue}
                downloadBlob={downloadBlob}
                downloadFilename={downloadFilename}
                downloadMimeType={downloadMimeType}
                onDownload={onDownload}
                downloadLabel={downloadLabel}
              />
            ) : null}
          </div>
        ) : null}

        <ToolErrorBanner
          error={error}
          onRetry={onRetryError}
          onDismiss={onDismissError}
          className="mb-4"
        />

        <div
          className={`flex min-h-0 flex-1 flex-col rounded-[var(--r)] ${STAGE_SURFACE_CLASS[stageSurface]}`.trim()}
        >
          {children}
        </div>
      </div>

      {/* Desktop Right Inspector */}
      {isDesktop && (inspector || inspectorFooter) ? (
        <aside
          aria-label={inspectorTitle}
          className="flex w-[288px] shrink-0 flex-col border-s border-[var(--edge)] bg-[var(--surface)] lg:w-[304px]"
        >
          <div className="flex items-center justify-between border-b border-[var(--edge)] bg-[var(--surface-2)] px-4 py-2.5">
            <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.03em] text-[var(--ink)]">
              {inspectorTitle}
            </h2>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">{inspector}</div>

          {inspectorFooter ? (
            <div className="border-t border-[var(--edge)] bg-[var(--surface-2)] p-3.5">
              {inspectorFooter}
            </div>
          ) : null}
        </aside>
      ) : null}

      {/* Mobile Bottom Dock + Options BottomSheet */}
      {!isDesktop ? (
        <>
          <div className="fixed inset-x-0 bottom-0 z-20 flex h-16 items-center justify-between gap-2 border-t border-[var(--edge)] bg-[var(--surface)] px-3 pb-[env(safe-area-inset-bottom)] md:hidden">
            {railItems && railItems.length > 0 ? (
              <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
                {railItems.map((item) => {
                  const Icon = item.icon;
                  const active = item.id === activeRailId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      disabled={item.disabled}
                      onClick={() => onRailChange?.(item.id)}
                      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[var(--r)] border px-2.5 text-[12px] font-medium ${
                        active
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink-2)]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="text-[12.5px] font-medium text-[var(--ink-3)]">
                Local studio
              </span>
            )}

            <div className="flex shrink-0 items-center gap-1.5">
              {inspector || inspectorFooter ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSheetOpen(true)}
                  leftIcon={
                    <SlidersHorizontal
                      className="h-3.5 w-3.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  }
                >
                  {inspectorTitle}
                </Button>
              ) : null}
              {onDownload || downloadValue !== undefined || downloadBlob !== undefined ? (
                <ToolActionBar
                  downloadValue={downloadValue}
                  downloadBlob={downloadBlob}
                  downloadFilename={downloadFilename}
                  downloadMimeType={downloadMimeType}
                  onDownload={onDownload}
                  downloadLabel={downloadLabel}
                />
              ) : null}
            </div>
          </div>

          {inspector || inspectorFooter ? (
            <BottomSheet
              open={sheetOpen}
              onClose={() => setSheetOpen(false)}
              title={inspectorTitle}
            >
              <div className="space-y-4">
                {inspector}
                {inspectorFooter ? (
                  <div className="border-t border-[var(--edge)] pt-3">{inspectorFooter}</div>
                ) : null}
              </div>
            </BottomSheet>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
