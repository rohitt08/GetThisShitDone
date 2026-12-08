import { siteConfig } from "@/config/site";

export interface BrandMarkProps {
  size?: 20 | 24 | 28 | 32;
  className?: string;
}

export function BrandMark({ size = 24, className = "" }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      <rect x="1" y="1" width="22" height="22" rx="5" fill="#111111" />
      <path
        d="M4.5 5.5A1 1 0 0 1 5.5 4.5H7.5A1 1 0 0 1 8.5 5.5V12A3.5 3.5 0 0 0 15.5 12V5.5A1 1 0 0 1 16.5 4.5H18.5A1 1 0 0 1 19.5 5.5V12A7.5 7.5 0 0 1 4.5 12Z"
        fill="#fdfcf9"
      />
      <rect x="9.8" y="4.5" width="4.4" height="4.4" rx="1" fill="#ffd84d" />
      <rect x="9.8" y="9.9" width="4.4" height="2.4" rx="0.8" fill="#4d6fff" />
    </svg>
  );
}

export interface WordmarkProps {
  size?: "sm" | "md";
  className?: string;
}

export function Wordmark({ size = "md", className = "" }: WordmarkProps) {
  const markSize = size === "sm" ? 20 : 24;
  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`.trim()}>
      <BrandMark size={markSize} />
      <span
        className={`font-extrabold uppercase tracking-[-0.03em] text-[var(--ink)] ${
          size === "sm" ? "text-[15px]" : "text-[17px]"
        }`}
      >
        {siteConfig.wordmark}
      </span>
    </span>
  );
}
