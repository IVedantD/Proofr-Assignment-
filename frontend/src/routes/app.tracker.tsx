import { createFileRoute, Link } from "@tanstack/react-router";

import { Avatar, PageHeader, StatusPill } from "@/components/bits";
import { statusLabel } from "@/lib/data";
import type { OutreachStatus } from "@/lib/data";
import { useFounders } from "@/lib/founders-store";
import { useOutreach } from "@/lib/outreach-store";

export const Route = createFileRoute("/app/tracker")({
  head: () => ({
    meta: [
      { title: "Track outreach — Foundry Mail" },
      { name: "description", content: "See who you contacted and what happened next." },
      { property: "og:title", content: "Track outreach — Foundry Mail" },
      { property: "og:description", content: "See who you contacted and what happened next." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Tracker,
});

const columns: Array<OutreachStatus> = ["sent", "opened", "replied", "bounced"];
const options: Array<OutreachStatus> = ["draft", "sent", "opened", "replied", "bounced"];

function Tracker() {
  const { statuses, sentAt, setStatus } = useOutreach();
  const { findFounder } = useFounders();
  const rows = Object.entries(statuses)
    .map(([id, status]) => ({ id, status, founder: findFounder(id) }))
    .filter((r) => r.founder !== undefined);

  return (
    <>
      <PageHeader
        eyebrow="Step 04"
        title="Track outreach"
        description="Everyone you've contacted, and what happened next. Update a status when a reply lands."
      />
      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {columns.map((c) => (
          <div key={c} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <StatusPill status={c} />
            <p className="mt-3 font-display text-4xl">
              {rows.filter((r) => r.status === c).length}
            </p>
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1fr)_120px_160px] gap-4 border-b border-border bg-muted/50 px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:grid">
          <span>Founder</span>
          <span>Company</span>
          <span>Sent</span>
          <span>Status</span>
        </div>
        {rows.length === 0 && (
          <div className="p-10 text-center text-sm text-muted-foreground">
            Nothing sent yet.{" "}
            <Link to="/app/emails" className="text-accent">
              Write your first email
            </Link>
          </div>
        )}
        <ul className="divide-y divide-border">
          {rows.map(({ id, status, founder }) => (
            <li
              key={id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_120px_160px]"
            >
              <Link
                to="/app/people/$id"
                params={{ id }}
                className="flex min-w-0 items-center gap-3"
              >
                <Avatar name={founder?.name ?? ""} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{founder?.name}</p>
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {founder?.email}
                  </p>
                </div>
              </Link>
              <span className="hidden truncate text-sm text-muted-foreground sm:block">
                {founder?.company}
              </span>
              <span className="hidden text-sm text-muted-foreground sm:block">
                {sentAt[id] ?? "—"}
              </span>
              <select
                aria-label={`Status for ${founder?.name ?? id}`}
                value={status}
                onChange={(e) => {
                  const next = options.find((o) => o === e.target.value);
                  if (next !== undefined) {
                    setStatus(id, next);
                  }
                }}
                className="h-9 rounded-lg border border-input bg-card px-2 text-sm outline-hidden focus:ring-2 focus:ring-ring/30"
              >
                {options.map((o) => (
                  <option key={o} value={o}>
                    {statusLabel[o]}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
