from __future__ import annotations

import re

from app.models import Draft, Founder, Match, UserProfile
from app.services.groq_client import groq_api_key, groq_chat_json, groq_model
from app.services.matching import _overlap, rule_match


_PROFILE_DIGIT_RE = re.compile(r"\d")
_ASK_DIGITS_RE = re.compile(r"(?i)\b\d{1,2}\s*[- ]?\s*minutes?\b")
_SIGN_OFF_RE = re.compile(
    r"(?is)\n*(?:best(?:\s+regards)?|sincerely|regards|thanks|thank you)[^\n]*"
    r"(?:\n[^\n]+){0,4}\s*$"
)
_METRIC_RE = re.compile(
    r"(?i)(?:\d[\d,]*(?:\.\d+)?\s*%|"
    r"\d[\d,]*(?:\.\d+)?\s*[kKmMbB]?\+?\s*"
    r"(?:concurrent|users?|sessions?|queries|customers?|ms|milliseconds|"
    r"latency|requests?|qps|rps)|"
    r"<\s*\d|"
    r"(?:reduced|cut|improved|increased|boosted|faster|handled)\s+[^.\n]{0,50}\d)"
)


def _profile_has_numbers(profile: UserProfile) -> bool:
    blob = " ".join(
        [
            profile.headline,
            profile.goal,
            " ".join(profile.skills),
            " ".join(profile.education),
            " ".join(profile.pastCompanies),
        ]
    )
    blob = re.sub(r"(?i)\b[bmb]\.?tech\b|\b[bm]\.?e\.?\b|\bph\.?d\b|\bclass\s+of\b", " ", blob)
    return bool(_PROFILE_DIGIT_RE.search(blob))


def _strip_invented_metrics(text: str, profile: UserProfile) -> str:
    """Remove invented numeric claims when the resume fields contain no numbers."""
    if _profile_has_numbers(profile):
        return text
    parts = re.split(r"\n\n+", text)
    kept: list[str] = []
    for part in parts:
        if _METRIC_RE.search(part) and not _ASK_DIGITS_RE.search(part):
            cleaned = re.sub(
                r"(?i)(?:,?\s*)?(?:that|which)?\s*"
                r"(?:handled|reduced|cut|improved|increased|boosted|processed|"
                r"served|scaled|delivering)[^.\n]*",
                "",
                part,
            )
            cleaned = re.sub(r"(?i)\d[\d,]*(?:\.\d+)?\s*[kKmMbB]?\+?\s*%?", "", cleaned)
            cleaned = re.sub(r"(?i)<\s*\d[\d,]*(?:\s*)?ms", "", cleaned)
            cleaned = re.sub(r"[ \t]{2,}", " ", cleaned).strip(" ,;-")
            if cleaned and len(cleaned) > 40 and not re.search(r"\d", cleaned):
                kept.append(cleaned)
            continue
        kept.append(part)
    text = "\n\n".join(kept)
    text = re.sub(r"[ \t]{2,}", " ", text)
    text = re.sub(r" +\.", ".", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def format_email_body(body: str, sender_name: str, profile: UserProfile | None = None) -> str:
    """Normalize AI bodies into a proper multi-line email with one clean sign-off."""
    text = body.replace("\r\n", "\n").replace("\\n", "\n").strip()
    text = (
        text.replace("\u2019", "'")
        .replace("\u2018", "'")
        .replace("\u201c", '"')
        .replace("\u201d", '"')
        .replace("\u2014", "-")
        .replace("\u2013", "-")
        .replace("\u00a0", " ")
        .replace("\u202f", " ")
    )
    sender_name = sender_name.strip() or "Candidate"

    if "\n" not in text:
        text = re.sub(r"(?i)^(hi|hello|hey)\s+([^,]+),?\s+", r"\1 \2,\n\n", text, count=1)
        text = re.sub(
            r"(?i)\s+(thanks for your time\.?|thank you\.?|best,|best regards,|sincerely,|regards,)\s*",
            r"\n\n\1\n",
            text,
            count=1,
        )

    lines = [ln.rstrip() for ln in text.split("\n")]
    text = "\n".join(lines).strip()
    # Ensure a blank line after the greeting.
    text = re.sub(r"(?i)^(hi|hello|hey)([^\n,]*)(,?)[ \t]*\n(?!\n)", r"\1\2\3\n\n", text, count=1)
    text = re.sub(r"\n{3,}", "\n\n", text)

    if profile is not None:
        text = _strip_invented_metrics(text, profile)

    text = _SIGN_OFF_RE.sub("", text).rstrip()
    text = re.sub(r"(?is)\n*(best|sincerely|regards),?\s*$", "", text).rstrip()
    first = re.escape(sender_name.split()[0])
    text = re.sub(rf"(?im)\n+{first}(?:\s+\w+)*\s*$", "", text).rstrip()
    text = re.sub(rf"(?im)\n+{re.escape(sender_name)}\s*$", "", text).rstrip()
    text = f"{text}\n\nBest,\n{sender_name}"
    return text.strip()


def _looks_weak(body: str) -> bool:
    lowered = body.lower()
    if re.search(r"\bin\s*\.\s|\ba\s+and\s|looking for a\s*[.\n]|end to end in\s*\.", lowered):
        return True
    return "i hope this finds you" in lowered


def _usable_draft(draft: Draft | None) -> bool:
    if draft is None:
        return False
    if not draft.subject.strip() or not draft.body.strip():
        return False
    # Reject wiped / near-empty bodies (greeting + sign-off only).
    return len(draft.body.split()) >= 40 and not _looks_weak(draft.body)


def _human_reason(reason: str, founder: Founder) -> str:
    if reason.lower().startswith("shared stack:"):
        skills = reason.split(":", 1)[1].strip()
        return f"your work at {founder.company} with {skills}"
    return reason


def template_draft(profile: UserProfile, founder: Founder, match: Match) -> Draft:
    """Emergency fallback only when Groq is unavailable — fact-based, never empty phrases."""
    first = founder.name.split(" ")[0]
    sender = profile.name.strip() or "there"
    skills = [s for s in profile.skills if s.strip()][:5]
    companies = [c for c in profile.pastCompanies if c.strip()][:2]
    shared = _overlap(profile.skills, founder.skills)
    goal = profile.goal.strip() or "a founding / early engineer role"

    why_them = (
        _human_reason(match.reasons[0], founder)
        if match.reasons
        else f"your work on {founder.oneLiner.rstrip('.')} at {founder.company}"
    )

    proof_bits: list[str] = []
    if shared:
        proof_bits.append(f"I build with {', '.join(shared)}")
    elif skills:
        proof_bits.append(f"I ship with {', '.join(skills)}")
    else:
        proof_bits.append("I ship full-stack and AI features end to end")
    if companies:
        proof_bits.append(f"recently through {', '.join(companies)}")
    if profile.education:
        proof_bits.append(f"background from {profile.education[0]}")
    proof = "; ".join(proof_bits)

    body = (
        f"Hi {first},\n\n"
        f"I'm writing because of {why_them}. "
        f"{founder.oneLiner.rstrip('.')} is exactly the kind of product problem I want to help ship.\n\n"
        f"I'm {sender} — {proof}. "
        f"Would you be open to a quick 15-minute chat next week? "
        f"I'd love a chance to learn what you're hiring for and whether I could help as {goal.lower()}.\n\n"
        f"Best,\n{sender}"
    )
    subject_skill = shared[0] if shared else (skills[0] if skills else "Engineer")
    return Draft(
        subject=f"{subject_skill} → {founder.company}",
        body=format_email_body(body, sender, profile),
    )


async def _groq_once(profile: UserProfile, founder: Founder, match: Match, *, temperature: float) -> Draft | None:
    facts = "; ".join(match.reasons) if match.reasons else "none"
    shared_skills = _overlap(profile.skills, founder.skills)
    skills = [s for s in profile.skills if s.strip()]
    companies = [c for c in profile.pastCompanies if c.strip()]
    education = [e for e in profile.education if e.strip()]
    sender = profile.name.strip() or "Candidate"
    first = founder.name.split(" ")[0]
    allow_numbers = _profile_has_numbers(profile)
    number_rule = (
        "Cite numbers only if they appear in sender fields."
        if allow_numbers
        else "No metrics in resume — never invent %, users, latency, or concurrency."
    )

    # Keep the prompt short: Groq json_object mode fails on oversized / brittle prompts.
    prompt = f"""Write a founder cold email. Return JSON only: {{"subject":"...","body":"..."}}

Rules from cold-email research (short, specific, one polite ask):
- 55-100 words, plain peer tone
- Structure with blank lines: hook (why THIS company) then proof (who you are + real tech from resume) then one clear ask
- The ask MUST politely request a short call AND interest in contributing, e.g.
  "Would you be open to a quick 15-minute chat next week? I'd love a chance to learn what you need and whether I could help on the team."
  Avoid awkward lines like "whether backend engineer could help what you're building".
- Subject: skill/role + company, no clickbait
- Use ONLY sender + founder facts below. {number_rule}
- No fluff ("hope this finds you", "passionate about", "love what you're building")
- MUST name concrete tools from skills (e.g. Python, FastAPI, React) in the proof
- Body must use real newlines. Sign off exactly: Best,\\n{sender}

Sender: {sender}; headline: {profile.headline.strip() or 'Software engineer'}; goal: {profile.goal.strip() or 'Founding engineer role'}
Skills: {', '.join(skills) if skills else 'full-stack (unspecified)'}
Education: {', '.join(education) if education else 'n/a'}
Past: {', '.join(companies) if companies else 'n/a'}
Overlaps: {facts}
Shared skills: {', '.join(shared_skills) if shared_skills else 'none'}

Founder: {founder.name}, {founder.role} @ {founder.company}
Product: {founder.oneLiner}
Sector/stage/city: {founder.sector}; {founder.stage}; {founder.city}
Bio: {founder.bio}

Start body with: Hi {first},
"""
    data = await groq_chat_json(
        "Expert at short technical cold emails to startup founders. "
        "Truthful, specific, JSON only. Never invent resume facts or metrics.",
        prompt,
        temperature=temperature,
    )
    subject = str(data.get("subject", "")).strip()
    body = format_email_body(str(data.get("body", "")), sender, profile)
    if not subject or not body or _looks_weak(body):
        return None

    if not allow_numbers:
        # Drop only metric-claim lines — keep tech versions like GPT-4 / Claude 3.
        scrubbed: list[str] = []
        for line in body.split("\n"):
            if _ASK_DIGITS_RE.search(line) or not _METRIC_RE.search(line):
                scrubbed.append(line)
        body = format_email_body("\n".join(scrubbed), sender, profile)

    body = format_email_body(body, sender, profile)
    draft = Draft(subject=subject, body=body)
    return draft if _usable_draft(draft) else None


async def groq_draft(profile: UserProfile, founder: Founder, match: Match) -> Draft | None:
    if not groq_api_key():
        return None
    first = await _groq_once(profile, founder, match, temperature=0.3)
    if first is not None:
        return first
    # One retry at slightly higher temperature if the first pass was wiped/weak.
    return await _groq_once(profile, founder, match, temperature=0.45)


async def create_draft(profile: UserProfile, founder: Founder) -> tuple[Draft, Match, str]:
    match = rule_match(profile, founder)
    sender = profile.name.strip() or "Candidate"
    try:
        llm = await groq_draft(profile, founder, match)
        if _usable_draft(llm):
            assert llm is not None
            normalized = Draft(
                subject=llm.subject.strip(),
                body=format_email_body(llm.body, sender, profile),
            )
            if _usable_draft(normalized):
                return normalized, match, f"groq:{groq_model()}"
    except Exception:  # noqa: BLE001
        pass
    fallback = template_draft(profile, founder, match)
    return (
        Draft(subject=fallback.subject, body=format_email_body(fallback.body, sender, profile)),
        match,
        "template-fallback",
    )
