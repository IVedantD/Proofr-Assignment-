import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Building2,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Users,
} from "lucide-react";

import { Avatar, Chip, ConfidenceBadge, ScoreRing } from "@/components/bits";
import { useFounders } from "@/lib/founders-store";
import { useOutreach } from "@/lib/outreach-store";

export const Route = createFileRoute("/app/people/$id")({
  head: () => ({
    meta: [
      { title: "Founder — Foundry Mail" },
      { name: "description", content: "Founder profile and what you have in common." },
      { property: "og:title", content: "Founder — Foundry Mail" },
      { property: "og:description", content: "Founder profile and what you have in common." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { id } = Route.useParams();
  const { profile, shortlist, toggleShortlist } = useOutreach();
  const { findFounder, score, loaded } = useFounders();
  const founder = findFounder(id);

  if (!loaded) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Loading founder…
      </p>
    );
  }

  if (founder === undefined) {
    return (
      <div className="text-center">
        <p className="text-sm text-muted-foreground">We couldn't find that founder.</p>
        <Link to="/app/people" className="mt-4 inline-block text-sm text-accent">
          Back to people
        </Link>
      </div>
    );
  }

  const match = score(profile, founder);
  const saved = shortlist.includes(founder.id);
  const facts = [
    { icon: Building2, label: `${founder.stage} · ${founder.raised} raised` },
    { icon: Users, label: `${founder.teamSize} people` },
    { icon: MapPin, label: founder.city },
    { icon: Globe, label: founder.website },
  ];

  return (
    <>
      <Link
        to="/app/people"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All founders
      </Link>
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
        <div className="relative h-32 bg-ink">
          <div className="absolute inset-0 bg-gradient-accent opacity-60" />
          <div className="absolute inset-0 bg-grid opacity-10" />
        </div>
        <div className="px-6 pb-6 sm:px-8">
          <div className="relative flex flex-col gap-4 pt-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="mt-[-3rem] rounded-full ring-4 ring-card">
                <Avatar name={founder.name} size="lg" />
              </div>
              <div className="min-w-0 pb-1">
                <h1 className="font-display text-4xl">{founder.name}</h1>
                <p className="text-sm text-muted-foreground">
                  {founder.role} at{" "}
                  <span className="font-medium text-foreground">{founder.company}</span>
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  toggleShortlist(founder.id);
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:border-accent"
              >
                {saved ? (
                  <BookmarkCheck className="size-4 text-accent" />
                ) : (
                  <Bookmark className="size-4" />
                )}
                {saved ? "Shortlisted" : "Shortlist"}
              </button>
              <Link
                to="/app/emails"
                search={{ id: founder.id }}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                <Mail className="size-4" /> Write email
              </Link>
            </div>
          </div>
          <p className="mt-6 max-w-2xl text-pretty">{founder.bio}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {facts.map((f) => (
              <span key={f.label} className="inline-flex items-center gap-1.5">
                <f.icon className="size-4" />
                {f.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-semibold">Experience</h2>
          <ol className="mt-5 space-y-5 border-l border-border pl-5">
            {founder.experience.map((e) => (
              <li key={`${e.org}-${e.title}`} className="relative">
                <span className="absolute -left-[25px] top-1.5 size-2.5 rounded-full border-2 border-card bg-accent" />
                <p className="font-medium">{e.title}</p>
                <p className="text-sm text-muted-foreground">
                  {e.org} · {e.period}
                </p>
              </li>
            ))}
          </ol>
          <h2 className="mt-8 font-semibold">Education</h2>
          <ul className="mt-3 space-y-2">
            {founder.education.map((ed) => (
              <li key={ed} className="inline-flex items-center gap-2 text-sm">
                <GraduationCap className="size-4 text-muted-foreground" />
                {ed}
              </li>
            ))}
          </ul>
          <h2 className="mt-8 font-semibold">Skills & interests</h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[...founder.skills, ...founder.interests].map((s) => (
              <Chip key={s} active={profile.skills.includes(s) || profile.interests.includes(s)}>
                {s}
              </Chip>
            ))}
          </div>
        </section>
        <aside className="space-y-6">
          <section className="rounded-2xl bg-ink p-6 text-ink-foreground">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Why this founder</h2>
              <ScoreRing score={match.score} size={52} />
            </div>
            <ul className="mt-4 space-y-2.5">
              {match.reasons.length === 0 && (
                <li className="text-sm text-ink-muted">
                  Nothing in common yet — add more to your background.
                </li>
              )}
              {match.reasons.map((r) => (
                <li key={r} className="flex gap-2 text-sm">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                  {r}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="font-semibold">Contact</h2>
            <p className="mt-3 font-mono text-sm">{founder.email}</p>
            <div className="mt-2">
              <ConfidenceBadge level={founder.emailConfidence} />
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
