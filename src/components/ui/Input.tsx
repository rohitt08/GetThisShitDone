"use client";

import { ChevronDown } from "lucide-react";
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

export interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: (controlProps: {
    id: string;
    "aria-invalid": boolean | undefined;
    "aria-describedby": string | undefined;
  }) => ReactNode;
  className?: string;
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className = "",
}: FieldProps) {
  const autoId = useId();
  const id = htmlFor ?? autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      <label
        htmlFor={id}
        className="text-[12.5px] font-medium leading-snug text-[var(--ink)]"
      >
        {label}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
      })}
      {hint && !error ? (
        <p id={hintId} className="text-[12px] text-[var(--ink-3)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-[12px] font-medium text-[var(--danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
  monospace?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { leftAdornment, rightAdornment, monospace = false, className = "", ...rest },
  ref
) {
  if (!leftAdornment && !rightAdornment) {
    return (
      <input
        ref={ref}
        className={`field h-9 w-full px-3 text-[13.5px] placeholder:text-[var(--ink-4)] disabled:cursor-not-allowed disabled:opacity-55 ${
          monospace ? "font-mono text-[12.5px]" : ""
        } ${className}`.trim()}
        {...rest}
      />
    );
  }

  return (
    <div
      data-invalid={rest["aria-invalid"] ? "true" : undefined}
      className={`field flex h-9 w-full items-center gap-2 px-2.5 ${className}`.trim()}
    >
      {leftAdornment ? (
        <span className="inline-flex shrink-0 items-center text-[var(--ink-3)]">
          {leftAdornment}
        </span>
      ) : null}
      <input
        ref={ref}
        className={`min-w-0 flex-1 bg-transparent text-[13.5px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-4)] disabled:cursor-not-allowed disabled:opacity-55 ${
          monospace ? "font-mono text-[12.5px]" : ""
        }`}
        {...rest}
      />
      {rightAdornment ? (
        <span className="inline-flex shrink-0 items-center text-[var(--ink-3)]">
          {rightAdornment}
        </span>
      ) : null}
    </div>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  monospace?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { monospace = false, className = "", ...rest },
  ref
) {
  return (
    <textarea
      ref={ref}
      className={`field min-h-[112px] w-full resize-y px-3 py-2.5 text-[13.5px] leading-relaxed placeholder:text-[var(--ink-4)] disabled:cursor-not-allowed disabled:opacity-55 ${
        monospace ? "font-mono text-[12.5px]" : ""
      } ${className}`.trim()}
      {...rest}
    />
  );
});

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className = "", children, ...rest },
  ref
) {
  return (
    <div className="relative inline-flex w-full items-center">
      <select
        ref={ref}
        className={`field h-9 w-full appearance-none pr-8 pl-3 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-55 ${className}`.trim()}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 h-4 w-4 text-[var(--ink-3)]"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </div>
  );
});

export interface NumberInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  value: number | string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  function NumberInput({ value, onChange, prefix, suffix, className = "", ...rest }, ref) {
    return (
      <div
        data-invalid={rest["aria-invalid"] ? "true" : undefined}
        className={`field flex h-9 w-full items-center gap-1.5 px-2.5 ${className}`.trim()}
      >
        {prefix ? (
          <span className="shrink-0 font-mono text-[12px] text-[var(--ink-3)]">{prefix}</span>
        ) : null}
        <input
          ref={ref}
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent font-mono text-[13px] tabular-nums text-[var(--ink)] outline-none placeholder:text-[var(--ink-4)]"
          {...rest}
        />
        {suffix ? (
          <span className="shrink-0 font-mono text-[12px] text-[var(--ink-3)]">{suffix}</span>
        ) : null}
      </div>
    );
  }
);

export interface ColorInputProps {
  id?: string;
  value: string;
  onChange: (hex: string) => void;
  label?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  className?: string;
}

export function ColorInput({
  id,
  value,
  onChange,
  label,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  className = "",
}: ColorInputProps) {
  const safePickerValue = /^#[0-9a-f]{6}$/i.test(value) ? value : "#000000";

  return (
    <div
      data-invalid={ariaInvalid ? "true" : undefined}
      className={`field flex h-9 items-center gap-2 px-2 ${className}`.trim()}
    >
      <label className="relative inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[var(--r)] border border-[var(--edge-strong)]">
        <span
          aria-hidden="true"
          className="h-full w-full"
          style={{ backgroundColor: safePickerValue }}
        />
        <input
          type="color"
          value={safePickerValue}
          onChange={(e) => onChange(e.target.value)}
          aria-label={ariaLabel ?? label ?? "Pick color"}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel ? `${ariaLabel} hex value` : "Color value"}
        aria-invalid={ariaInvalid}
        className="min-w-0 flex-1 bg-transparent font-mono text-[12.5px] text-[var(--ink)] outline-none"
      />
    </div>
  );
}
