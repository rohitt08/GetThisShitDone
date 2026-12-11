"use client";

import { Check } from "lucide-react";
import { useId, type ButtonHTMLAttributes, type ReactNode } from "react";

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  "aria-label"?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  "aria-label": ariaLabelProp,
  disabled = false,
  id,
  className = "",
}: SwitchProps) {
  const autoId = useId();
  const controlId = id ?? autoId;

  const button = (
    <button
      id={controlId}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabelProp ?? (!label ? "Toggle switch" : undefined)}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-[var(--r)] border border-[var(--edge-strong)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease)] disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "border-[var(--accent)] bg-[var(--accent)]" : "bg-[var(--surface-2)]"
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-4 w-4 rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--paper)] transition-transform duration-[var(--dur-fast)] ease-[var(--ease)] ${
          checked ? "translate-x-[22px]" : "translate-x-[3px]"
        }`}
      />
    </button>
  );

  if (!label && !description) {
    return <span className={className}>{button}</span>;
  }

  return (
    <div className={`flex items-center justify-between gap-3 ${className}`.trim()}>
      <label htmlFor={controlId} className="cursor-pointer select-none">
        {label ? (
          <span className="block text-[13.5px] font-semibold text-[var(--ink)]">
            {label}
          </span>
        ) : null}
        {description ? (
          <span className="block text-[12px] text-[var(--ink-3)]">{description}</span>
        ) : null}
      </label>
      {button}
    </div>
  );
}

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Checkbox({
  checked,
  onCheckedChange,
  label,
  disabled = false,
  id,
  className = "",
}: CheckboxProps) {
  const autoId = useId();
  const controlId = id ?? autoId;

  return (
    <div className={`inline-flex items-center gap-2 ${className}`.trim()}>
      <button
        id={controlId}
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[var(--r-xs)] border transition-colors duration-[var(--dur-fast)] ease-[var(--ease)] disabled:cursor-not-allowed disabled:opacity-50 ${
          checked
            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
            : "border-[var(--edge-strong)] bg-[var(--field)] text-transparent hover:border-[var(--accent)]"
        }`}
      >
        <Check className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
      </button>
      <label
        htmlFor={controlId}
        className="cursor-pointer text-[13px] font-medium text-[var(--ink)] select-none"
      >
        {label}
      </label>
    </div>
  );
}

export interface SegmentOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly icon?: ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: readonly SegmentOption<T>[];
  "aria-label"?: string;
  ariaLabel?: string;
  size?: "sm" | "md";
  className?: string;
}

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  "aria-label": ariaLabelProp,
  ariaLabel,
  size = "sm",
  className = "",
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabelProp ?? ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface-2)] p-1 ${className}`.trim()}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center gap-1.5 rounded-[var(--r)] font-medium transition-colors duration-[var(--dur-fast)] ease-[var(--ease)] ${
              size === "sm" ? "h-7 px-2.5 text-[12px]" : "h-8 px-3 text-[13px]"
            } ${
              selected
                ? "border border-[var(--accent)] bg-[var(--accent)] font-semibold text-[var(--accent-fg)]"
                : "border border-transparent text-[var(--ink-2)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  valueLabel?: string;
  id?: string;
  className?: string;
}

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  valueLabel,
  id,
  className = "",
}: SliderProps) {
  const autoId = useId();
  const controlId = id ?? autoId;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      {label || valueLabel ? (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label
              htmlFor={controlId}
              className="text-[12.5px] font-semibold text-[var(--ink)]"
            >
              {label}
            </label>
          ) : (
            <span />
          )}
          <span className="font-mono text-[12px] font-semibold tabular-nums text-[var(--ink-3)]">
            {valueLabel ?? value}
          </span>
        </div>
      ) : null}
      <input
        id={controlId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface-2)] accent-[var(--accent)]"
      />
    </div>
  );
}

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  pressed?: boolean;
  count?: number | string;
}

export function Chip({
  active = false,
  pressed,
  count,
  className = "",
  type = "button",
  children,
  ...rest
}: ChipProps) {
  const isPressed = pressed ?? active;
  return (
    <button
      type={type}
      aria-pressed={pressed !== undefined ? pressed : isPressed}
      className={`chip ${active ? "chip-on" : ""} ${className}`.trim()}
      {...rest}
    >
      <span>{children}</span>
      {count !== undefined ? (
        <span className="font-mono text-[10.5px] tabular-nums opacity-70">{count}</span>
      ) : null}
    </button>
  );
}
