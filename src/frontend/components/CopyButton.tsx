"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { copyText } from "@backend/files/clipboard";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";
import { toast } from "./Toaster";

export interface CopyButtonProps {
  value: string | (() => string);
  label?: string;
  copiedLabel?: string;
  toastMessage?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
  disabled?: boolean;
  className?: string;
}

export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  toastMessage = "Copied to clipboard",
  variant = "secondary",
  size = "sm",
  iconOnly = false,
  disabled = false,
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const text = typeof value === "function" ? value() : value;
    if (!text) return;
    const ok = await copyText(text);
    if (!ok) {
      toast("Unable to copy to clipboard", { tone: "error" });
      return;
    }
    setCopied(true);
    toast(toastMessage, { tone: "success" });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1200);
  };

  return (
    <Button
      variant={variant}
      size={size}
      disabled={disabled}
      onClick={handleCopy}
      aria-label={iconOnly ? (copied ? copiedLabel : label) : undefined}
      leftIcon={
        copied ? (
          <Check className="h-3.5 w-3.5 text-[var(--success)]" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        )
      }
      className={className}
    >
      {iconOnly ? null : copied ? copiedLabel : label}
    </Button>
  );
}
