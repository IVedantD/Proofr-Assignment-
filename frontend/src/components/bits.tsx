import type { ReactNode } from "react";
import { BadgeCheck, CircleHelp, ShieldQuestion } from "lucide-react";

import { initials, statusLabel } from '@/lib/data';
import type { EmailConfidence, OutreachStatus } from '@/lib/data';
import { cn } from "@/lib/utils";

const avatarTones = [
  "bg-accent-soft text-accent",
  "bg-info-soft text-info",
  "bg-success-soft text-success",
  "bg-warning-soft text-warning",
];

export function Avatar({
  name,
  size = "md",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
}): ReactNode {
  const tone = avatarTones[name.length % avatarTones.length] ?? "";
  const sizes = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-16 text-xl" };
  return (
    <div
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-semibold",
        tone,
        sizes[size],
      )}
    >
      {initials(name)}
    </div>
  );
}

export function ScoreRing({ score, size = 44 }: { score: number; size?: number }): ReactNode {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="fill-none stroke-border"
          strokeWidth={3}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="fill-none stroke-accent transition-all duration-700"
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (score / 100) * c}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-mono text-xs font-semibold">
        {score}
      </span>
    </div>
  );
}

const statusStyle: Record<OutreachStatus, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-info-soft text-info",
  opened: "bg-warning-soft text-warning",
  replied: "bg-success-soft text-success",
  bounced: "bg-destructive-soft text-destructive",
};

export function StatusPill({ status }: { status: OutreachStatus }): ReactNode {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusStyle[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {statusLabel[status]}
    </span>
  );
}

export function ConfidenceBadge({ level }: { level: EmailConfidence }): ReactNode {
  if (level === "verified") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
        <BadgeCheck className="size-3.5" /> Verified
      </span>
    );
  }
  if (level === "likely") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
        <ShieldQuestion className="size-3.5" /> Likely
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
      <CircleHelp className="size-3.5" /> Unverified
    </span>
  );
}

export function Chip({
  children,
  active = false,
}: {
  children: ReactNode;
  active?: boolean;
}): ReactNode {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs",
        active
          ? "border-accent/30 bg-accent-soft text-accent"
          : "border-border bg-card text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}): ReactNode {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">{eyebrow}</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
