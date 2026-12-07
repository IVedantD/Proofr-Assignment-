import type { ReactNode } from "react";

export function LogoMark({ className = "size-7" }: { className?: string }): ReactNode {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-accent" />
      <path
        d="M8 11.5 16 17l8-5.5M8 11h16v10H8z"
        className="fill-none stroke-accent-foreground"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
