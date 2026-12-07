import { useState } from "react";
import type { ReactNode } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FileText, Sparkles, UploadCloud, X } from "lucide-react";

import { PageHeader } from "@/components/bits";
import { parseProfileFile } from "@/lib/api";
import type { UserProfile } from "@/lib/data";
import { useOutreach } from "@/lib/outreach-store";

export const Route = createFileRoute("/app/background")({
  head: () => ({
    meta: [
      { title: "Your background — Foundry Mail" },
      { name: "description", content: "Upload your CV and tell us what you are looking for." },
      { property: "og:title", content: "Your background — Foundry Mail" },
      {
        property: "og:description",
        content: "Upload your CV and tell us what you are looking for.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Background,
});

type ListKey = "education" | "pastCompanies" | "skills" | "interests" | "cities";

function TagField({
  label,
  values,
  onChange,
}: {
  label: string;
  values: Array<string>;
  onChange: (v: Array<string>) => void;
}): ReactNode {
  const [draft, setDraft] = useState("");
  const add = (): void => {
    const v = draft.trim();
    if (v !== "" && !values.includes(v)) {
      onChange([...values, v]);
    }
    setDraft("");
  };
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <div className="mt-2 flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-input bg-card p-1.5 focus-within:ring-2 focus-within:ring-ring/30">
        {values.map((v) => (
          <span
            key={v}
            className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs"
          >
            {v}
            <button
              type="button"
              aria-label={`Remove ${v}`}
              onClick={() => {
                onChange(values.filter((x) => x !== v));
              }}
            >
              <X className="size-3 text-muted-foreground hover:text-foreground" />
            </button>
          </span>
        ))}
        <input
          aria-label={label}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            }
          }}
          onBlur={add}
          placeholder="Add…"
          className="min-w-24 flex-1 bg-transparent px-1.5 py-1 text-sm outline-hidden placeholder:text-muted-foreground"
        />
      </div>
    </div>
  );
}

function Background(): ReactNode {
  const { loaded } = useOutreach();
  if (!loaded) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Loading your background…
      </p>
    );
  }
  return <BackgroundForm />;
}

function BackgroundForm() {
  const { profile, setProfile } = useOutreach();
  const navigate = useNavigate();
  const [form, setForm] = useState<UserProfile>(profile);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const setList =
    (key: ListKey) =>
    (v: Array<string>): void => {
      setForm((f) => ({ ...f, [key]: v }));
    };

  const onFile = (file: File): void => {
    setFileName(file.name);
    setParsing(true);
    setParseError(null);
    void (async () => {
      const remote = await parseProfileFile(file, form.email);
      if (remote === null) {
        setParseError("We couldn't read that file. Try another PDF or fill in the details below.");
        setParsing(false);
        return;
      }
      setForm({
        ...remote.profile,
        email:
          form.email && !form.email.endsWith("@example.com")
            ? form.email
            : remote.profile.email || form.email,
        interests:
          remote.profile.interests.length > 0 ? remote.profile.interests : form.interests,
        cities: remote.profile.cities.length > 0 ? remote.profile.cities : form.cities,
        goal: remote.profile.goal || form.goal,
      });
      setParsing(false);
    })();
  };

  return (
    <>
      <PageHeader
        eyebrow="Step 01"
        title="Your background"
        description="Upload your CV and we'll pull out the facts that make an email personal."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-10 text-center transition-colors hover:border-accent hover:bg-accent-soft/40">
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f !== undefined) {
                  onFile(f);
                }
              }}
            />
            <div className="grid size-14 place-items-center rounded-full bg-accent-soft text-accent transition-transform group-hover:scale-110">
              <UploadCloud className="size-6" />
            </div>
            <p className="mt-4 font-medium">Drop your CV here</p>
            <p className="mt-1 text-sm text-muted-foreground">PDF or Word, up to 5 MB</p>
          </label>
          {fileName !== null && (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-soft">
              <FileText className="size-5 text-accent" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{fileName}</p>
                <p className="text-xs text-muted-foreground">
                  {parsing ? "Reading your CV…" : "Profile updated from your CV"}
                </p>
              </div>
              {parsing ? (
                <span className="size-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
              ) : (
                <Sparkles className="size-4 text-success" />
              )}
            </div>
          )}
          {parseError !== null && (
            <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {parseError}
            </p>
          )}
          <div className="rounded-2xl bg-ink p-6 text-ink-foreground">
            <p className="font-display text-2xl italic">"Why does this matter?"</p>
            <p className="mt-2 text-sm text-ink-muted">
              Founders reply to people like them. A shared school, an old employer or the same stack
              is the first line of a cold email that gets read.
            </p>
          </div>
        </div>

        <form
          className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft"
          onSubmit={(e) => {
            e.preventDefault();
            setProfile(form);
            void navigate({ to: "/app/people" });
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="text-sm font-medium">
                Full name
              </label>
              <input
                id="name"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                }}
                className="mt-2 h-11 w-full rounded-lg border border-input bg-card px-3 text-sm outline-hidden focus:ring-2 focus:ring-ring/30"
              />
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-medium">
                Your email
              </label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                }}
                className="mt-2 h-11 w-full rounded-lg border border-input bg-card px-3 text-sm outline-hidden focus:ring-2 focus:ring-ring/30"
              />
            </div>
          </div>
          <div>
            <label htmlFor="goal" className="text-sm font-medium">
              What are you looking for?
            </label>
            <input
              id="goal"
              value={form.goal}
              onChange={(e) => {
                setForm({ ...form, goal: e.target.value });
              }}
              className="mt-2 h-11 w-full rounded-lg border border-input bg-card px-3 text-sm outline-hidden focus:ring-2 focus:ring-ring/30"
            />
          </div>
          <TagField label="Education" values={form.education} onChange={setList("education")} />
          <TagField
            label="Past companies"
            values={form.pastCompanies}
            onChange={setList("pastCompanies")}
          />
          <TagField label="Skills" values={form.skills} onChange={setList("skills")} />
          <TagField label="Interests" values={form.interests} onChange={setList("interests")} />
          <TagField label="Preferred cities" values={form.cities} onChange={setList("cities")} />
          <div className="flex justify-end border-t border-border pt-5">
            <button
              type="submit"
              className="rounded-lg bg-gradient-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-soft transition-transform hover:-translate-y-0.5"
            >
              Save & find founders
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
