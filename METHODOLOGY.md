# Foundry Mail — Methodology

**Assignment:** Proofr Founding Full-Stack Tech Internship  
**Product:** Foundry Mail (cold outreach for Indian startup founders)  
**Reference:** mpped.com / Mapped-style flow (landing + product video; I did not paywall-sign up)

---

## Approach

The brief asked for a Mapped-like tool, but for **Indian startups** instead of banking. I treated that as: build something a job seeker could actually click through in one sitting — not a pitch deck with screenshots.

What I understood the product had to do:

1. Take my background (CV / profile)  
2. Rank founders from **my own** India startup pool  
3. Write a short personal email from shared facts  
4. Let me edit and **test-send to myself** (never real founders)  
5. Track who I “contacted” and update status when something comes back  

I started by walking the Mapped idea at a high level (workflow from their public page / video and the brief). I also looked at how other job cold-email tools frame things: short notes, one clear ask, proof before begging for a call. That shaped the email structure more than copying any UI pixel-perfect.

I named the product **Foundry Mail**. Stack decision was practical: keep a React + TypeScript frontend I already had looking decent, and put the “brain” in **Python FastAPI** so matching and drafts sit closer to how I’d ship AI features on a real team.

I cut login/auth on purpose. Reviewers need to try the flow without creating an account. For an assignment, that felt more honest than bolting on Google OAuth the night before.

---

## Data sourcing

Mapped has its own people graph. The brief said I need **my own database of Indian startups I’d want to work at**, sourced myself, and that a solid sample beats a huge dump.

What I collected:

- **82 founders / companies** in `founders.json` (India only)  
- Sectors roughly: Fintech, AI, SaaS, DevTools, Edtech, Healthtech, Consumer, Logistics, CleanTech, AgriTech  
- Mix of well-known product companies (Razorpay, Postman, Zerodha, Appsmith, Yellow.ai, etc.) and smaller early-stage India product teams from public outreach research  

How I chose them:

- Would I actually want to join as an early / founding engineer?  
- Prefer product companies over pure services / body shops  
- Need enough variety so matching isn’t “everyone is fintech in Bengaluru”  
- Public info only — company sites, LinkedIn, news, product pages. No scraping that fights a site’s rules.

I am not claiming this is “all of India.” It’s a **working sample** so ranking and personalisation can be demonstrated end to end. If this were a real product, the next step would be a living pipeline (new raises, hiring posts, founder changes) — not hand-editing JSON forever.

---

## Email-finding method

The brief asked how I would find founder emails, how I’d check them, and cost per 1,000. It also said: **do not email real founders** during the assignment; test send to yourself is enough.

### What I did in the tool

For each founder I store:

- company domain  
- a best-effort address (usually `first@domain` or `first.last@domain`)  
- a confidence tag: **likely** / **unverified** (I avoided fake “verified” labels)

So the emails in the sample are **pattern-based for the demo**, not a promise that every inbox is live.

### How I would do this properly (and what I’d write on the form)

1. Get the company domain from the official website.  
2. Generate common patterns (`first@`, `first.last@`, `f.last@`, etc.).  
3. Check with a verification API (SMTP / catch-all detection / vendor like Hunter, NeverBounce, MillionVerifier — pick one after comparing free tiers).  
4. Only mark **verified** after a real check. Keep likely / unverified otherwise.  
5. Prefer personal founder addresses over `hr@` / `careers@` when the goal is a founder note.

**Cost per 1,000 founders (ballpark, 2025–26 pricing; I’d re-quote before buying):**

| Step | Rough cost |
|------|------------|
| Pattern generation | ~$0 (local) |
| Verification API | about **$10–40 per 1,000** depending on vendor and bounce quality |
| Manual spot-checks on high-priority targets | time, not API $ |

For the assignment, every “Send” goes to **my SMTP inbox only**, with a footer saying which founder it was meant for. That matches the brief and still proves the pipe works.

---

## Matching and personalisation

### Matching

I used a hybrid on purpose:

- **Explainable overlaps** — shared skills, education, past companies, interests, city. These show up as reasons (“Shared stack: Python, TypeScript”) so the ranking isn’t a black box.  
- **TF-IDF over founder text** (bio, one-liner, skills, etc.) — lightweight “RAG-style” retrieval without standing up a vector DB for ~80 rows. Cosine similarity helps when the CV language doesn’t match tags exactly.

Score is a blend of rule points + semantic similarity, then sorted for the People screen.

### Personalisation

Emails are written to stay **true**:

- Hook: why this company (their one-liner / sector / product)  
- Proof: who I am + real skills/companies from the CV  
- Ask: polite 15-minute chat / chance to help — not a vague “open to opportunities”  

If Groq is available, drafts come from the LLM with hard rules: no invented metrics, no fake shared schools, no blank phrases. If the API is down, a template fallback still uses the same facts so the demo doesn’t break.

I can rewrite, edit, and then send. That’s intentional — Mapped-style: AI drafts, human owns the send.

---

## Tools and AI used

- **Cursor** — main coding environment; fast iteration on FE + BE  
- **Groq** (free tier, `openai/gpt-oss-20b`) — CV field extraction and email drafts when the key is set  
- **pypdf** — pull text out of resume PDFs  
- Pure Python TF-IDF — matching without NumPy/sklearn install pain on my machine  
- **Gmail SMTP + App Password** — real test delivery to myself  
- Browser / Mapped public landing + product video — understand the workflow without paying  

I kept paid APIs out of the critical path. No keys in the repo.

---

## Tech stack and architecture

```
Browser (React 19 + TypeScript + TanStack + Tailwind)
        │  REST JSON
        ▼
Python FastAPI
   • POST /api/profile/parse-file   (CV → structured profile)
   • POST /api/match                (rank founders)
   • POST /api/email/draft          (personalised draft)
   • POST /api/email/send-test      (SMTP → my inbox only)
        │
        ▼
founders.json  (+ optional Groq)
```

**Why this split**

- Frontend stays snappy for UI / review / tracker  
- Python is a better home for parse / match / draft (also closer to the AI-ish work Proofr cares about)  
- JSON file for founders is enough for a sample; swap for Postgres later without rewriting the product idea  

Frontend still has offline fallbacks if the API is down, so a broken key doesn’t kill the whole demo.

---

## Costs

| Piece | Now (assignment) | At modest scale |
|-------|------------------|-----------------|
| Hosting (FE + API) | $0–free tier | ~$10–30 / mo |
| Groq drafts / parse | free tier | watch rate limits; maybe paid later |
| Founder email verify | $0 (patterns only) | ~$10–40 / 1k checks |
| Sending | Gmail free for tests | real ESP (Resend / Postmark / etc.) + reputation work |

Building cost for me: mostly time. No paid Mapped account. No paid verification vendor yet.

---

## Limitations and trade-offs

Things I know are imperfect, and I left them on purpose or because of time:

1. **Emails aren’t production-verified.** Confidence tags are honest. Shipping fake “100% verified” would look worse in a walkthrough.  
2. **Dataset is a curated India-only sample (82), not the market.** Quality of the sample mattered more than scraping thousands of HR lists or adding USA companies.  
3. **No login / multi-device sync.** Faster for reviewers; not a multi-user CRM.  
4. **Opens/replies are manual** in the tracker (no tracking pixel). Fine for the brief; not a growth SaaS yet.  
5. **PDF parse** depends on text layer quality; scanned resumes will be weaker.  
6. **Gmail SMTP** can only send as the logged-in mailbox. The UI shows CV email as From for identity; delivery still uses the SMTP account for the test.

I also skipped auth after considering it — it would have eaten a day and made the demo harder to click. I’d rather have a clean CV → match → send path.

---

## Beyond the product

If I were owning this past the assignment:

- **Warm path** — mutuals, college alumni, “someone at X referred me” before pure cold  
- **Hiring-intent signals** — recent jobs posts, “we’re hiring founding eng” tweets / LinkedIn  
- **Real verification + send infrastructure** — verify API, ESP, bounce handling, one-click unsubscribe  
- **Reply coaching** — when a founder replies, suggest a short next message  
- **CRM sync** — Notion / Airtable / HubSpot for people who run this as a weekly habit  
- **Founder preference learning** — over time, down-rank companies that never reply or mark “not hiring”  
- **Scale engineering** — Postgres + embeddings store, job queue for drafts, rate limits, audit logs  

Direction-wise I’d keep it **candidate-owned** (you control the email), India-first product startups, and stubborn about not inventing personalisation. Mapped for banking is the cousin; this would stay the “founding engineer looking for the right India startup” tool.

---

*Built for the Proofr internship assignment. Happy to walk through the code and decisions on a call.*
