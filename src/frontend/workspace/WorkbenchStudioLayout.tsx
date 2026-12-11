"use client";

import { Play } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@frontend/components/Button";
import { SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import { ToolActionBar, ToolErrorBanner, type ToolErrorInput } from "./ToolControls";
import { useSyncToolStatus } from "./ToolShell";
import { WorkbenchConsole, WorkbenchPane, type WorkbenchLogEntry } from "./WorkbenchPane";

export { WorkbenchConsole, WorkbenchPane };
export type { WorkbenchLogEntry, WorkbenchPaneProps } from "./WorkbenchPane";

export interface WorkbenchPrimaryAction {
  readonly label: string;
  readonly onClick: () => void;
  readonly loading?: boolean;
  readonly disabled?: boolean;
  readonly icon?: ReactNode;
}

export interface WorkbenchStudioLayoutProps<T extends string = string> {
  tabs?: readonly SegmentOption<T>[];
  activeTab?: T;
  onTabChange?: (tab: T) => void;
  tabsAriaLabel?: string;
  toolbar?: ReactNode;
  commandBar?: ReactNode;
  primaryAction?: WorkbenchPrimaryAction;
  draftSavedLabel?: string;
  onSample?: () => void;
  sampleLabel?: string;
  onFiles?: (files: File[]) => void;
  onFileText?: (text: string, file: File) => void;
  accept?: string;
  onClear?: () => void;
  clearDisabled?: boolean;
  copyValue?: string | (() => string);
  downloadValue?: string | (() => string);
  downloadFilename?: string;
  downloadMimeType?: string;
  onDownload?: () => void;
  layout?: "single" | "split" | "grid";
  children: ReactNode;
  preview?: ReactNode;
  previewTitle?: string;
  previewBadge?: string;
  previewActions?: ReactNode;
  consoleLogs?: readonly WorkbenchLogEntry[];
  onClearConsole?: () => void;
  consoleTitle?: string;
  error?: ToolErrorInput;
  onRetryError?: () => void;
  onDismissError?: () => void;
  statusText?: string | null;
  busy?: boolean;
  className?: string;
}

export function WorkbenchStudioLayout<T extends string = string>({
  tabs,
  activeTab,
  onTabChange,
  tabsAriaLabel = "Workspace view",
  toolbar,
  commandBar,
  primaryAction,
  draftSavedLabel,
  onSample,
  sampleLabel,
  onFiles,
  onFileText,
  accept,
  onClear,
  clearDisabled,
  copyValue,
  downloadValue,
  downloadFilename,
  downloadMimeType,
  onDownload,
  layout,
  children,
  preview,
  previewTitle = "Preview",
  previewBadge,
  previewActions,
  consoleLogs,
  onClearConsole,
  consoleTitle = "Console",
  error,
  onRetryError,
  onDismissError,
  statusText,
  busy = false,
  className = "",
}: WorkbenchStudioLayoutProps<T>) {
  useSyncToolStatus(statusText, error, busy);

  const effectiveLayout = layout ?? (preview ? "split" : "single");

  return (
    <div className={`flex min-h-0 flex-1 flex-col ${className}`.trim()}>
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--edge)] bg-[var(--surface)] px-4 py-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          {tabs && tabs.length > 0 && activeTab !== undefined && onTabChange ? (
            <SegmentedControl
              aria-label={tabsAriaLabel}
              value={activeTab}
              onChange={onTabChange}
              options={tabs}
            />
          ) : null}
          {toolbar}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {draftSavedLabel ? (
            <span className="rounded-[var(--r-xs)] border border-[var(--edge)] bg-[var(--paper)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-3)]">
              {draftSavedLabel}
            </span>
          ) : null}

          <ToolActionBar
            onSample={onSample}
            sampleLabel={sampleLabel}
            onFiles={onFiles}
            onFileText={onFileText}
            accept={accept}
            onClear={onClear}
            clearDisabled={clearDisabled}
            copyValue={copyValue}
            downloadValue={downloadValue}
            downloadFilename={downloadFilename}
            downloadMimeType={downloadMimeType}
            onDownload={onDownload}
          />

          {primaryAction ? (
            <Button
              size="sm"
              variant="primary"
              loading={primaryAction.loading}
              disabled={primaryAction.disabled}
              onClick={primaryAction.onClick}
              leftIcon={
                primaryAction.icon ?? (
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                )
              }
            >
              {primaryAction.label}
            </Button>
          ) : null}
        </div>
      </div>

      {/* Optional Request / Query / Preset Bar */}
      {commandBar ? (
        <div className="border-b border-[var(--edge)] bg-[var(--paper-2)] px-4 py-2.5">
          {commandBar}
        </div>
      ) : null}

      {/* Studio Body */}
      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-5">
        <ToolErrorBanner
          error={error}
          onRetry={onRetryError}
          onDismiss={onDismissError}
        />

        <div
          className={
            effectiveLayout === "split"
              ? "grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2"
              : effectiveLayout === "grid"
                ? "grid min-h-0 flex-1 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
                : "flex min-h-0 flex-1 flex-col gap-4"
          }
        >
          {children}

          {preview ? (
            <WorkbenchPane
              title={previewTitle}
              badge={previewBadge}
              actions={previewActions}
            >
              {preview}
            </WorkbenchPane>
          ) : null}
        </div>

        {consoleLogs ? (
          <WorkbenchConsole
            logs={consoleLogs}
            onClear={onClearConsole}
            title={consoleTitle}
          />
        ) : null}
      </div>
    </div>
  );
}
