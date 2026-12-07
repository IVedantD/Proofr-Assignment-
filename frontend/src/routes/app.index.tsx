import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";

import { Avatar, PageHeader, ScoreRing, StatusPill } from "@/components/bits";
import type { RankedResult } from "@/lib/api";
import type { OutreachStatus } from "@/lib/data";
import { useFounders } from "@/lib/founders-store";
import { useOutreach } from "@/lib/outreach-store";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [
      { title: "Overview — Foundry Mail" },
      { name: "description", content: "Your cold outreach at a glance." },
      { property: "og:title", content: "Overview — Foundry Mail" },
      { property: "og:description", content: "Your cold outreach at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Overview,
});

function Overview() {
  const { profile, shortlist, statuses } = useOutreach();
  const { rank } = useFounders();
  const [ranked, setRanked] = useState<Array<RankedResult>>([]);

  useEffect(() => {
    let cancelled = false;
    void rank(profile).then((results) => {
      if (!cancelled) {
        setRanked(results);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [profile, rank]);

  const values: Array<OutreachStatus> = Object.values(statuses);
  const sent = values.filter((s) => s !== "draft").length;
  const replied = values.filter((s) => s === "replied").length;
  const opened = values.filter((s) => s === "opened" || s === "replied").length;

  const stats = [
    { label: "Founders matched", value: ranked.filter((r) => r.match.score > 0).length },
    { label: "Shortlisted", value: shortlist.length },
    { label: "Emails sent", value: sent },
    { label: "Reply rate", value: sent > 0 ? `${Math.round((replied / sent) * 100)}%` : "—" },
  ];
  const steps = [
    {
      label: "Add your background",
      done: profile.skills.length > 0,
      to: "/app/background" as const,
    },
    { label: "Shortlist founders", done: shortlist.length > 0, to: "/app/people" as const },
    { label: "Review & send emails", done: sent > 0, to: "/app/emails" as const },
    { label: "Track replies", done: opened > 0, to: "/app/tracker" as const },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title={`Good evening, ${profile.name.split(" ")[0] ?? ""}`}
        description="Here is where your outreach to Indian startup founders stands today."
        action={
          <Link
            to="/app/people"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-soft hover:bg-primary/90"
          >
            Find founders <ArrowRight className="size-4" />
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card p-6">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className="mt-2 font-display text-5xl">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-semibold">Your flow</h2>
          <ol className="mt-4 space-y-1">
            {steps.map((s) => (
              <li key={s.label}>
                <Link
                  to={s.to}
                  className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted"
                >
                  {s.done ? (
                    <CheckCircle2 className="size-4 text-success" />
                  ) : (
                    <Circle className="size-4 text-muted-foreground" />
                  )}
                  <span className={s.done ? "text-foreground" : "text-muted-foreground"}>
                    {s.label}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Top matches</h2>
            <Link to="/app/people" className="text-sm text-accent">
              See all
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {ranked.slice(0, 4).map(({ founder, match }) => (
              <li key={founder.id}>
                <Link
                  to="/app/people/$id"
                  params={{ id: founder.id }}
                  className="flex items-center gap-3 rounded-xl border border-transparent px-2 py-2 hover:border-border hover:bg-muted/40"
                >
                  <Avatar name={founder.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{founder.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {founder.role} · {founder.company}
                    </p>
                  </div>
                  <ScoreRing score={match.score} size={40} />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {Object.entries(statuses)
              .slice(0, 3)
              .map(([id, status]) => (
                <StatusPill key={id} status={status} />
              ))}
          </div>
        </section>
      </div>
    </>
  );
}
