"use client";

import { Loader2 } from "lucide-react";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "cat" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-semibold hover:bg-[var(--accent-hover)] hover:border-[var(--accent-hover)]",
  secondary:
    "border border-[var(--edge-strong)] bg-[var(--surface)] text-[var(--ink)] font-medium hover:border-[var(--accent)] hover:bg-[var(--surface-hover)]",
  ghost:
    "border border-transparent bg-transparent text-[var(--ink-2)] font-medium hover:bg-[var(--surface)] hover:text-[var(--ink)]",
  cat:
    "border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)] font-medium hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]",
  danger:
    "border border-[var(--danger)] bg-[var(--danger)] text-[var(--danger-fg)] font-semibold hover:opacity-90",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-2.5 text-[12.5px] gap-1.5 rounded-[var(--r)]",
  md: "h-9 px-3.5 text-[13px] gap-2 rounded-[var(--r)]",
  lg: "h-11 px-5 text-[14px] gap-2 rounded-[var(--r)]",
  icon: "h-8 w-8 p-0 rounded-[var(--r)]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "secondary",
    size = "md",
    loading = false,
    leftIcon,
    rightIcon,
    className = "",
    disabled,
    type = "button",
    children,
    ...rest
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center whitespace-nowrap transition-[background-color,border-color,color,opacity] duration-[var(--dur-fast)] ease-[var(--ease)] disabled:cursor-not-allowed disabled:opacity-55 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        leftIcon
      )}
      {children}
      {rightIcon}
    </button>
  );
});

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  variant?: "primary" | "secondary" | "ghost" | "cat";
  size?: ButtonSize;
  active?: boolean;
}

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 w-8 rounded-[var(--r)]",
  md: "h-9 w-9 rounded-[var(--r)]",
  lg: "h-10 w-10 rounded-[var(--r)]",
  icon: "h-8 w-8 rounded-[var(--r)]",
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    {
      variant = "secondary",
      size = "md",
      active,
      className = "",
      type = "button",
      children,
      ...rest
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        aria-pressed={active}
        className={`inline-flex shrink-0 items-center justify-center transition-[background-color,border-color,color,opacity] duration-[var(--dur-fast)] ease-[var(--ease)] disabled:cursor-not-allowed disabled:opacity-55 ${VARIANT_CLASSES[variant]} ${ICON_SIZE_CLASSES[size]} ${
          active ? "!border-[var(--accent)] !bg-[var(--accent)] !text-[var(--accent-fg)]" : ""
        } ${className}`.trim()}
        {...rest}
      >
        {children}
      </button>
    );
  }
);
