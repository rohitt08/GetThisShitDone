import type { LucideIcon } from "lucide-react";
import type { CategoryId } from "@backend/catalog/types";

export interface ToolIconProps {
  icon: LucideIcon;
  category: CategoryId;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ToolIconProps["size"]>, { box: string; icon: string }> = {
  sm: { box: "h-8 w-8 rounded-[var(--r)]", icon: "h-4 w-4" },
  md: { box: "h-10 w-10 rounded-[var(--r)]", icon: "h-5 w-5" },
  lg: { box: "h-12 w-12 rounded-[var(--r)]", icon: "h-6 w-6" },
};

export function ToolIcon({
  icon: Icon,
  category,
  size = "md",
  className = "",
}: ToolIconProps) {
  const dims = SIZE_CLASSES[size];

  return (
    <span
      data-cat={category}
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink)] ${dims.box} ${className}`.trim()}
    >
      <Icon className={dims.icon} strokeWidth={1.75} />
    </span>
  );
}
