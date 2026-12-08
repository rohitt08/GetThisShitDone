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
  primary: "tactile-primary font-semibold",
  secondary: "tactile font-semibold",
  ghost:
    "border border-transparent bg-transparent text-[var(--ink-2)] font-semibold hover:bg-[var(--hover)] hover:text-[var(--ink)]",
  cat: "border border-[var(--edge)] bg-[var(--cat)] text-[var(--on-cat)] font-semibold shadow-[var(--sh-sm)] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[var(--sh)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none",
  danger:
    "border border-[var(--edge)] bg-[var(--danger)] text-[var(--accent-fg)] font-semibold shadow-[var(--sh-sm)] hover:opacity-95 active:translate-y-[1px]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-2.5 text-[12.5px] gap-1.5 rounded-[var(--r-sm)]",
  md: "h-9 px-3.5 text-[13px] gap-2 rounded-[var(--r-sm)]",
  lg: "h-11 px-5 text-[14px] gap-2 rounded-[var(--r)]",
  icon: "h-8 w-8 p-0 rounded-[var(--r-sm)]",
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
      className={`inline-flex items-center justify-center whitespace-nowrap transition-[transform,box-shadow,background-color,border-color,color] duration-[var(--dur-fast)] ease-[var(--ease)] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} aria-hidden="true" />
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
  sm: "h-8 w-8 rounded-[var(--r-sm)]",
  md: "h-9 w-9 rounded-[var(--r-sm)]",
  lg: "h-10 w-10 rounded-[var(--r)]",
  icon: "h-8 w-8 rounded-[var(--r-sm)]",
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
        className={`inline-flex shrink-0 items-center justify-center transition-[transform,box-shadow,background-color,border-color,color] duration-[var(--dur-fast)] ease-[var(--ease)] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${ICON_SIZE_CLASSES[size]} ${
          active ? "bg-[var(--cat)] text-[var(--on-cat)] border-[var(--edge-strong)]" : ""
        } ${className}`.trim()}
        {...rest}
      >
        {children}
      </button>
    );
  }
);
