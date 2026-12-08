import type { ReactNode } from "react";

export interface ToolPageProps {
  children: ReactNode;
  wide?: boolean;
  className?: string;
}

export function ToolPage({
  children,
  wide = false,
  className = "",
}: ToolPageProps) {
  return (
    <div
      className={`mx-auto flex w-full flex-col gap-5 px-4 py-5 md:px-8 md:py-6 ${
        wide ? "max-w-6xl" : "max-w-4xl"
      } ${className}`.trim()}
    >
      {children}
    </div>
  );
}
