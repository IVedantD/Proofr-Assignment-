import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  FileUp,
  Mail,
  Radar,
  Send,
  Sparkles,
} from "lucide-react";

import { Avatar, Chip, ScoreRing } from "@/components/bits";
import { LogoMark } from "@/components/logo";
import { defaultProfile, rankFounders } from "@/lib/data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Foundry Mail — Cold email India's best founders" },
      {
        name: "description",
        content:
          "Upload your CV, find Indian startup founders who share your background, and send each a personal cold email.",
      },
      { property: "og:title", content: "Foundry Mail — Cold email India's best founders" },
      {
        property: "og:description",
        content:
          "Upload your CV, find Indian startup founders who share your background, and send each a personal cold email.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const steps = [
  {
    icon: FileUp,
    title: "Add your background",
    body: "Drop your CV. We pull out your schools, companies, skills and interests.",
  },
  {
    icon: Radar,
    title: "Find the right founders",
    body: "A hand-built list of Indian startups, ranked by what each founder shares with you.",
  },
  {
    icon: Mail,
    title: "Review a personal email",
    body: "Every line comes from a real shared fact. Edit it, keep it short, make it yours.",
  },
  {
    icon: Send,
    title: "Send and track",
    body: "Send the email, then track replies in one simple board.",
  },
];

function Landing() {
  const preview = rankFounders(defaultProfile).slice(0, 3);
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <LogoMark />
            <span className="font-semibold tracking-tight">Foundry Mail</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#how" className="hover:text-foreground">
              How it works
            </a>
            <a href="#data" className="hover:text-foreground">
              Our data
            </a>
          </nav>
          <Link
            to="/app"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Open app <ArrowRight className="size-4" />
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-50 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="relative mx-auto grid max-w-6xl gap-14 px-5 pb-24 pt-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pt-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground shadow-soft">
              <span className="size-1.5 rounded-full bg-success" /> 120+ Indian startups, founders
              checked by hand
            </span>
            <h1 className="mt-6 font-display text-6xl leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
              Cold emails <span className="text-gradient-accent italic">founders</span> actually
              answer.
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              Foundry Mail finds the Indian startup founders who share your school, your old team or
              your stack — and writes each one a short, true, personal note.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/app/background"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-accent px-6 py-3.5 font-medium text-accent-foreground shadow-lift transition-transform hover:-translate-y-0.5"
              >
                Start with your CV <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/app/people"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 font-medium hover:bg-muted"
              >
                Browse founders
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-accent opacity-15 blur-3xl" />
            <div className="relative rounded-3xl border border-border bg-card p-5 shadow-lift">
              <div className="flex items-center justify-between px-1 pb-4">
                <p className="text-sm font-medium">Top matches for you</p>
                <span className="font-mono text-xs text-muted-foreground">ranked by overlap</span>
              </div>
              <ul className="space-y-2">
                {preview.map(({ founder, match }) => (
                  <li
                    key={founder.id}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border p-3"
                  >
                    <Avatar name={founder.name} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {founder.name} · {founder.company}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{match.reasons[0]}</p>
                    </div>
                    <ScoreRing score={match.score} size={40} />
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-2xl bg-ink p-5 text-ink-foreground">
                <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                  <Sparkles className="size-3.5 text-accent" /> Draft for Aarav
                </p>
                <p className="mt-2 text-sm leading-relaxed">
                  Hi Aarav — both IIT Bombay, both ex-Razorpay, so Ledgerline caught my eye straight
                  away. AI bookkeeping on UPI rails is a problem I'd love to work on…
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">How it works</p>
          <h2 className="mt-3 max-w-2xl font-display text-5xl tracking-tight">
            From CV to sent email in four steps.
          </h2>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.title} className="bg-background p-7">
                <div className="flex items-center justify-between">
                  <div className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent">
                    <s.icon className="size-5" />
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                </div>
                <h3 className="mt-6 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="data"
        className="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-2 lg:items-center"
      >
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Our data</p>
          <h2 className="mt-3 font-display text-5xl tracking-tight">
            Built around Indian startups you would want to join.
          </h2>
          <p className="mt-5 text-muted-foreground">
            Every company is curated from public sources — funding news, accelerator batches and
            company sites — so matches stay relevant to the roles you actually want.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {[
              "Fintech",
              "AI",
              "Developer tools",
              "Healthtech",
              "Agritech",
              "Edtech",
              "Logistics",
            ].map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { k: "120+", v: "startups in the list" },
            { k: "84%", v: "founder emails verified" },
            { k: "₹0", v: "paid tools to run it" },
            { k: "~$2", v: "to check 1,000 emails" },
          ].map((s) => (
            <div key={s.v} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <p className="font-display text-5xl">{s.k}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.v}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-8 py-16 text-center text-ink-foreground">
          <div className="absolute inset-0 bg-grid opacity-[0.06]" />
          <BadgeCheck className="relative mx-auto size-8 text-accent" />
          <h2 className="relative mx-auto mt-4 max-w-2xl font-display text-5xl tracking-tight">
            Your next role starts with one good email.
          </h2>
          <Link
            to="/app/background"
            className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-accent px-6 py-3.5 font-medium text-accent-foreground"
          >
            Get started free <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-8 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <LogoMark className="size-5" /> Foundry Mail
          </span>
          <span>Made in India</span>
        </div>
      </footer>
    </div>
  );
}
