import type { LucideIcon } from "lucide-react";
import type { CategoryId } from "@backend/catalog/types";

export interface ToolIconProps {
  icon: LucideIcon;
  category: CategoryId;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const CATEGORY_COLORS: Record<CategoryId, string> = {
  images: "border-pink-500/25 bg-pink-500/10 text-pink-600 dark:text-pink-400",
  pdf: "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400",
  data: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  developer: "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  text: "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  design: "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  files: "border-cyan-500/25 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  utilities: "border-orange-500/25 bg-orange-500/10 text-orange-600 dark:text-orange-400",
  business: "border-teal-500/25 bg-teal-500/10 text-teal-600 dark:text-teal-400",
  social: "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  security: "border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  media: "border-fuchsia-500/25 bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400",
};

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
  const colorClasses = CATEGORY_COLORS[category] ?? "border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink)]";

  return (
    <span
      data-cat={category}
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border ${colorClasses} ${dims.box} ${className}`.trim()}
    >
      <Icon className={dims.icon} strokeWidth={1.75} />
    </span>
  );
}
