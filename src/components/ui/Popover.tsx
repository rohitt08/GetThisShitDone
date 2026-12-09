"use client";

import { X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { createPortal } from "react-dom";
import { Button, IconButton } from "./Button";

export interface PopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: (props: {
    ref: React.RefObject<HTMLButtonElement | null>;
    onClick: () => void;
    "aria-expanded": boolean;
    "aria-haspopup": "dialog";
  }) => ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
}

export function Popover({
  open,
  onOpenChange,
  trigger,
  children,
  align = "end",
  className = "",
}: PopoverProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        onOpenChange(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onOpenChange(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={containerRef} className="relative inline-flex">
      {trigger({
        ref: triggerRef,
        onClick: () => onOpenChange(!open),
        "aria-expanded": open,
        "aria-haspopup": "dialog",
      })}
      {open ? (
        <div
          role="dialog"
          className={`glass-floating anim-pop absolute top-[calc(100%+8px)] z-50 min-w-[240px] rounded-[var(--r-lg)] p-3.5 ${
            align === "end" ? "right-0" : "left-0"
          } ${className}`.trim()}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

export interface TooltipProps {
  content: string;
  side?: "top" | "right" | "bottom" | "left";
  disabled?: boolean;
  children: ReactNode;
}

export function Tooltip({
  content,
  side = "right",
  disabled = false,
  children,
}: TooltipProps) {
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);

  const show = () => {
    if (disabled || !anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    const gap = 8;
    if (side === "right") {
      setCoords({ top: rect.top + rect.height / 2, left: rect.right + gap });
    } else if (side === "left") {
      setCoords({ top: rect.top + rect.height / 2, left: rect.left - gap });
    } else if (side === "top") {
      setCoords({ top: rect.top - gap, left: rect.left + rect.width / 2 });
    } else {
      setCoords({ top: rect.bottom + gap, left: rect.left + rect.width / 2 });
    }
  };

  const hide = () => setCoords(null);

  const transformClass =
    side === "right"
      ? "-translate-y-1/2"
      : side === "left"
        ? "-translate-x-full -translate-y-1/2"
        : side === "top"
          ? "-translate-x-1/2 -translate-y-full"
          : "-translate-x-1/2";

  return (
    <>
      <span
        ref={anchorRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className="inline-flex"
      >
        {children}
      </span>
      {coords && typeof document !== "undefined"
        ? createPortal(
            <span
              role="tooltip"
              style={{ top: coords.top, left: coords.left }}
              className={`pointer-events-none fixed z-[100] whitespace-nowrap rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--ink)] px-2 py-1 text-[11.5px] font-semibold text-[var(--paper)] shadow-[var(--sh)] ${transformClass}`}
            >
              {content}
            </span>,
            document.body
          )
        : null}
    </>
  );
}

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  maxWidthClass?: string;
  hideHeader?: boolean;
  children: ReactNode;
  className?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  maxWidthClass = "w-[min(94vw,560px)]",
  hideHeader = false,
  children,
  className = "",
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialog = dialogRef.current;
    if (dialog) {
      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      if (dialog) {
        if (typeof dialog.close === "function") {
          if (dialog.open) dialog.close();
        } else {
          dialog.removeAttribute("open");
        }
      }
      previousFocusRef.current?.focus?.();
      previousFocusRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    dialog.addEventListener("click", onBackdropClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      dialog.removeEventListener("click", onBackdropClick);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={`glass-floating anim-pop m-auto rounded-[var(--r-lg)] p-0 text-[var(--ink)] ${maxWidthClass} ${className}`.trim()}
    >
      {!hideHeader && (title || description) ? (
        <div className="flex items-start justify-between gap-3 border-b border-[var(--edge)] px-5 py-4">
          <div>
            {title ? (
              <h2 id={titleId} className="text-[16px] font-bold tracking-[-0.02em]">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p id={descId} className="mt-0.5 text-[13px] text-[var(--ink-3)]">
                {description}
              </p>
            ) : null}
          </div>
          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          </IconButton>
        </div>
      ) : null}
      {children}
    </dialog>
  );
}

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      maxWidthClass="w-[min(94vw,520px)]"
    >
      <div className="flex items-center justify-end gap-2.5 bg-[var(--surface-2)] px-5 py-3.5">
        <Button variant="secondary" size="sm" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button
          variant={tone === "danger" ? "danger" : "primary"}
          size="sm"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}

export function BottomSheet({
  open,
  onClose,
  title,
  children,
  className = "",
}: BottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const dragStartY = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialog = dialogRef.current;
    if (dialog) {
      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      if (dialog) {
        if (typeof dialog.close === "function") {
          if (dialog.open) dialog.close();
        } else {
          dialog.removeAttribute("open");
        }
      }
      previousFocusRef.current?.focus?.();
      previousFocusRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    dialog.addEventListener("click", onBackdropClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      dialog.removeEventListener("click", onBackdropClick);
    };
  }, [open, onClose]);

  if (!open) return null;

  const onTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    dragStartY.current = e.touches[0]?.clientY ?? null;
  };

  const onTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return;
    const currentY = e.touches[0]?.clientY ?? dragStartY.current;
    const delta = Math.max(0, currentY - dragStartY.current);
    setDragOffset(delta);
  };

  const onTouchEnd = () => {
    if (dragOffset >= 72) {
      setDragOffset(0);
      onClose();
    } else {
      setDragOffset(0);
    }
    dragStartY.current = null;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      style={dragOffset > 0 ? { transform: `translateY(${dragOffset}px)` } : undefined}
      className={`glass-floating fixed inset-x-0 bottom-0 top-auto m-0 max-h-[82dvh] w-full max-w-none rounded-t-[var(--r-lg)] rounded-b-none p-0 text-[var(--ink)] ${className}`.trim()}
    >
      <div
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="flex flex-col items-center border-b border-[var(--edge)] px-4 pt-2.5 pb-3"
      >
        <span
          aria-hidden="true"
          className="mb-2.5 h-1 w-10 rounded-full bg-[var(--edge-strong)]"
        />
        <div className="flex w-full items-center justify-between gap-2">
          <h2 id={titleId} className="text-[15px] font-bold tracking-[-0.02em]">
            {title}
          </h2>
          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Close sheet"
            onClick={onClose}
          >
            <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          </IconButton>
        </div>
      </div>
      <div className="max-h-[calc(82dvh-68px)] overflow-y-auto p-4">{children}</div>
    </dialog>
  );
}
