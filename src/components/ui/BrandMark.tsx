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
      <rect x="1" y="1" width="22" height="22" rx="4" fill="#1C1917" />
      <path
        d="M5.5 5.5H8V13.2C8 15.1 9.5 16.5 11.4 16.5H12.6C14.5 16.5 16 15.1 16 13.2V5.5H18.5V13.3C18.5 16.5 15.9 19 12.6 19H11.4C8.1 19 5.5 16.5 5.5 13.3V5.5Z"
        fill="#F5F2EB"
      />
      <rect x="9.75" y="5.5" width="4.5" height="4.5" rx="1" fill="#EA580C" />
      <rect x="9.75" y="11.2" width="4.5" height="2.2" rx="0.6" fill="#EAE4D7" />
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
        className={`font-display font-bold uppercase tracking-[-0.025em] text-[var(--ink)] ${
          size === "sm" ? "text-[15px]" : "text-[16.5px]"
        }`}
      >
        {siteConfig.wordmark}
      </span>
    </span>
  );
}
