import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Check, RotateCcw, Send, Wand2 } from "lucide-react";
import { toast } from "sonner";

import { Avatar, PageHeader, StatusPill } from "@/components/bits";
import { checkHealth, draftEmailApi, sendTestEmailApi } from "@/lib/api";
import type { Draft, Founder } from "@/lib/data";
import { useFounders } from "@/lib/founders-store";
import { useOutreach } from "@/lib/outreach-store";
import { cn } from "@/lib/utils";

const searchSchema = z.object({ id: z.string().optional() });

export const Route = createFileRoute("/app/emails")({
  validateSearch: (search) => {
    const parsed = searchSchema.safeParse(search);
    return parsed.success ? parsed.data : {};
  },
  head: () => ({
    meta: [
      { title: "Review & send — Foundry Mail" },
      {
        name: "description",
        content: "Personal cold emails written from what you share with each founder.",
      },
      { property: "og:title", content: "Review & send — Foundry Mail" },
      {
        property: "og:description",
        content: "Personal cold emails written from what you share with each founder.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Emails,
});

function Editor({
  founder,
  initial,
  onSave,
  onSend,
  sent,
  reasons,
  fromEmail,
  toEmail,
}: {
  founder: Founder;
  initial: Draft;
  onSave: (d: Draft) => void;
  onSend: (d: Draft) => Promise<{ ok: boolean; message: string }>;
  sent: boolean;
  reasons: Array<string>;
  fromEmail: string;
  toEmail: string;
}) {
  const { profile } = useOutreach();
  const { draft: localDraft, score } = useFounders();
  const [draft, setDraft] = useState<Draft>(initial);
  const [justSent, setJustSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const words = draft.body.trim().split(/\s+/u).filter(Boolean).length;

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card shadow-soft">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border p-5">
        <Avatar name={founder.name} />
        <div className="min-w-0">
          <p className="truncate font-medium">{founder.name}</p>
          <p className="truncate font-mono text-xs text-muted-foreground">{founder.email}</p>
        </div>
      </div>
      <div className="space-y-1 border-b border-border px-5 py-3 text-sm">
        <p className="text-muted-foreground">
          From{" "}
          <span className="text-foreground">
            {profile.name || "You"} &lt;{fromEmail}&gt;
          </span>
        </p>
        <p className="text-muted-foreground">
          To <span className="text-foreground">{toEmail}</span>
        </p>
      </div>
      <input
        aria-label="Subject"
        value={draft.subject}
        onChange={(e) => {
          setDraft({ ...draft, subject: e.target.value });
        }}
        className="border-b border-border bg-transparent px-5 py-4 text-lg font-medium outline-hidden"
      />
      <textarea
        aria-label="Email body"
        value={draft.body}
        onChange={(e) => {
          setDraft({ ...draft, body: e.target.value });
        }}
        rows={14}
        className="min-h-80 resize-y whitespace-pre-wrap bg-transparent px-5 py-4 font-sans text-[15px] leading-relaxed outline-hidden"
      />
      <div className="flex flex-col gap-3 border-t border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">{words} words · aim for under 120</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              void (async () => {
                const remote = await draftEmailApi(profile, founder.id);
                if (remote !== null) {
                  setDraft(remote.draft);
                  return;
                }
                setDraft(localDraft(profile, founder, score(profile, founder)));
              })();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-4" /> Rewrite
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
            }}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Save draft
          </button>
          <button
            type="button"
            disabled={sending}
            onClick={() => {
              void (async () => {
                setSending(true);
                setSendError(null);
                setNotice(null);
                const result = await onSend(draft);
                setSending(false);
                if (result.ok) {
                  setJustSent(true);
                  setNotice(result.message);
                  toast.success("Email sent", {
                    description: result.message,
                    duration: 5000,
                  });
                } else {
                  setJustSent(false);
                  setSendError(result.message);
                  toast.error("Send failed", {
                    description: result.message,
                    duration: 5000,
                  });
                }
              })();
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            {justSent || sent ? <Check className="size-4" /> : <Send className="size-4" />}
            {sending ? "Sending…" : justSent || sent ? "Sent" : "Send"}
          </button>
        </div>
      </div>
      {sendError !== null && (
        <p className="border-t border-destructive/20 bg-destructive/5 px-5 py-3 text-sm font-medium text-destructive">
          {sendError}
        </p>
      )}
      {sendError === null && notice !== null && (
        <p className="flex items-center gap-2 border-t border-emerald-500/30 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-800">
          <Check className="size-4 shrink-0" />
          {notice}
        </p>
      )}
      {sendError === null && notice === null && reasons.length > 0 && (
        <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
          {reasons.join(" · ")}
        </p>
      )}
    </div>
  );
}

function Emails() {
  const { id } = Route.useSearch();
  const { profile, shortlist, drafts, statuses, saveDraft, setStatus, loaded } = useOutreach();
  const { findFounder, draft: localDraft, score } = useFounders();
  const ids = id !== undefined && !shortlist.includes(id) ? [id, ...shortlist] : shortlist;
  const people = ids
    .map((x) => findFounder(x))
    .filter((f): f is Founder => f !== undefined);
  const [activeId, setActiveId] = useState<string | undefined>(id ?? people[0]?.id);
  const [seed, setSeed] = useState<Draft | null>(null);
  const [reasons, setReasons] = useState<Array<string>>([]);
  // UI: From = CV email. To = SMTP test inbox (stand-in for founder; never email real founders).
  const [toEmail, setToEmail] = useState(profile.email);
  const fromEmail = profile.email.trim();
  const active = people.find((p) => p.id === activeId) ?? people[0];

  useEffect(() => {
    let cancelled = false;
    void checkHealth().then((health) => {
      if (cancelled || health === null) {
        return;
      }
      const smtpUser = health.smtp_user?.trim();
      if (smtpUser) {
        setToEmail(smtpUser);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (active === undefined) {
      return;
    }
    let cancelled = false;
    void (async () => {
      const remote = await draftEmailApi(profile, active.id);
      if (cancelled) {
        return;
      }
      if (remote !== null) {
        // Prefer fresh AI copy so empty-profile / offline templates don't stick.
        const saved = drafts[active.id];
        const useSaved =
          saved !== undefined &&
          statuses[active.id] === "sent" &&
          !/\bin\s*\.\s|\blooking for a\s*$/imu.test(saved.body);
        setSeed(useSaved && saved !== undefined ? saved : remote.draft);
        setReasons(remote.match.reasons);
        return;
      }
      const match = score(profile, active);
      setSeed(drafts[active.id] ?? localDraft(profile, active, match));
      setReasons(match.reasons);
    })();
    return () => {
      cancelled = true;
    };
  }, [active, profile, drafts, localDraft, score]);

  if (active === undefined) {
    return (
      <>
        <PageHeader
          eyebrow="Step 03"
          title="Review & send"
          description="Shortlist a few founders first, and we'll write an email to each."
        />
        <Link
          to="/app/people"
          className="inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
        >
          Find founders
        </Link>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Step 03"
        title="Review & send"
        description="Each email is written from what you and the founder share. Edit anything, then send."
      />
      {profile.skills.length === 0 && (
        <p className="mb-4 rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          Add your background or upload a CV first so the draft can include your real skills and
          experience.{" "}
          <Link to="/app/background" className="text-accent">
            Your background
          </Link>
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <ul className="space-y-1.5">
          {people.map((p) => {
            const status = statuses[p.id];
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(p.id);
                    setSeed(null);
                  }}
                  className={cn(
                    "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                    p.id === active.id
                      ? "border-accent bg-accent-soft/50"
                      : "border-transparent hover:bg-card",
                  )}
                >
                  <Avatar name={p.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <div className="mt-0.5 flex items-center gap-2">
                      <span className="truncate text-xs text-muted-foreground">{p.company}</span>
                      {status !== undefined && <StatusPill status={status} />}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-accent/20 bg-accent-soft/60 p-4 text-sm">
            <Wand2 className="mt-0.5 size-4 shrink-0 text-accent" />
            <div>
              <p className="font-medium">Built from what you share</p>
              <p className="mt-0.5 text-muted-foreground">
                {reasons.length > 0
                  ? reasons.join(" · ")
                  : "No shared facts yet — this one leans on their company."}
              </p>
            </div>
          </div>
          {loaded && seed !== null ? (
            <Editor
              key={active.id}
              founder={active}
              initial={seed}
              reasons={reasons}
              fromEmail={fromEmail || "your@email.com"}
              toEmail={toEmail || profile.email || "your@email.com"}
              sent={statuses[active.id] === "sent"}
              onSave={(d) => {
                saveDraft(active.id, d);
              }}
              onSend={async (d) => {
                saveDraft(active.id, d);
                const result = await sendTestEmailApi(profile, active.id, d);
                if (result.ok) {
                  setStatus(active.id, "sent");
                  return { ok: true, message: result.message };
                }
                return { ok: false, message: result.message };
              }}
            />
          ) : (
            <p role="status" className="text-sm text-muted-foreground">
              Loading your draft…
            </p>
          )}
        </div>
      </div>
    </>
  );
}
