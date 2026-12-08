import type { LucideIcon } from "lucide-react";
import type { CategoryId } from "@/lib/registry/types";

export interface ToolIconProps {
  icon: LucideIcon;
  category: CategoryId;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ToolIconProps["size"]>, { box: string; icon: string }> = {
  sm: { box: "h-8 w-8 rounded-[var(--r-sm)]", icon: "h-4 w-4" },
  md: { box: "h-10 w-10 rounded-[var(--r-sm)]", icon: "h-5 w-5" },
  lg: { box: "h-14 w-14 rounded-[var(--r)]", icon: "h-7 w-7" },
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
      className={`inline-flex shrink-0 items-center justify-center border-[1.5px] border-[var(--edge)] bg-[var(--cat)] text-[var(--on-cat)] shadow-[var(--sh-sm)] ${dims.box} ${className}`.trim()}
    >
      <Icon className={dims.icon} strokeWidth={2.25} />
    </span>
  );
}
