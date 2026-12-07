import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, MapPin, Search, Sparkles } from "lucide-react";

import { Avatar, Chip, ConfidenceBadge, PageHeader, ScoreRing } from "@/components/bits";
import type { RankedResult } from "@/lib/api";
import { useFounders } from "@/lib/founders-store";
import { useOutreach } from "@/lib/outreach-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/people/")({
  head: () => ({
    meta: [
      { title: "Find people — Foundry Mail" },
      {
        name: "description",
        content: "Indian startup founders ranked by what you have in common.",
      },
      { property: "og:title", content: "Find people — Foundry Mail" },
      {
        property: "og:description",
        content: "Indian startup founders ranked by what you have in common.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: People,
});

function People() {
  const { profile, shortlist, toggleShortlist } = useOutreach();
  const { rank } = useFounders();
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All");
  const [ranked, setRanked] = useState<Array<RankedResult>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void rank(profile).then((results) => {
      if (!cancelled) {
        setRanked(results);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [profile, rank]);

  const sectors = ["All", ...new Set(ranked.map((r) => r.founder.sector))];
  const q = query.toLowerCase();
  const visible = ranked.filter(
    ({ founder }) =>
      (sector === "All" || founder.sector === sector) &&
      (q === "" ||
        `${founder.name} ${founder.company} ${founder.oneLiner}`.toLowerCase().includes(q)),
  );

  return (
    <>
      <PageHeader
        eyebrow="Step 02"
        title="Find the right people"
        description={`${ranked.length} Indian startup founders, ranked by what you have in common.`}
        action={
          <Link
            to="/app/emails"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-soft hover:bg-primary/90"
          >
            <Sparkles className="size-4" /> Write {shortlist.length} emails
          </Link>
        }
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            aria-label="Search founders"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
            placeholder="Search founders, companies…"
            className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm outline-hidden focus:ring-2 focus:ring-ring/30"
          />
        </div>
        <div className="flex gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1">
          {sectors.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setSector(s);
              }}
              className={cn(
                "shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                sector === s
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {visible.map(({ founder, match }, i) => {
          const saved = shortlist.includes(founder.id);
          return (
            <article
              key={founder.id}
              className="group grid grid-cols-[minmax(0,1fr)_auto] gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift sm:grid-cols-[auto_auto_minmax(0,1fr)_auto] sm:items-center"
            >
              <span className="hidden font-mono text-xs text-muted-foreground sm:block">
                #{String(i + 1).padStart(2, "0")}
              </span>
              <Link
                to="/app/people/$id"
                params={{ id: founder.id }}
                className="col-span-2 flex min-w-0 items-center gap-3 sm:col-span-1"
              >
                <Avatar name={founder.name} />
                <div className="min-w-0 sm:w-52">
                  <p className="truncate font-medium group-hover:text-accent">{founder.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {founder.role}, {founder.company}
                  </p>
                </div>
              </Link>
              <div className="min-w-0">
                <p className="truncate text-sm">{founder.oneLiner}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <Chip>{founder.sector}</Chip>
                  <Chip>
                    {founder.stage} · {founder.raised}
                  </Chip>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3" />
                    {founder.city}
                  </span>
                  <ConfidenceBadge level={founder.emailConfidence} />
                </div>
                {match.reasons.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {match.reasons.map((r) => (
                      <li key={r}>
                        <Chip active>{r}</Chip>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex items-center gap-3 self-start sm:self-center">
                <ScoreRing score={match.score} />
                <button
                  type="button"
                  aria-label={
                    saved ? `Remove ${founder.name} from shortlist` : `Shortlist ${founder.name}`
                  }
                  onClick={() => {
                    toggleShortlist(founder.id);
                  }}
                  className={cn(
                    "grid size-10 place-items-center rounded-lg border transition-colors",
                    saved
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border hover:border-accent hover:text-accent",
                  )}
                >
                  {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
                </button>
              </div>
            </article>
          );
        })}
        {visible.length === 0 && !loading && (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            No founders match that search.
          </p>
        )}
      </div>
    </>
  );
}
