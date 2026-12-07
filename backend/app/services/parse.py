from __future__ import annotations

import re

from app.models import ParseResponse, UserProfile
from app.services.extract_text import guess_name_from_filename
from app.services.groq_client import groq_api_key, groq_chat_json, groq_model

SECTION_HEADERS = (
    "SUMMARY",
    "TECHNICAL SKILLS",
    "SKILLS",
    "EXPERIENCE",
    "WORK EXPERIENCE",
    "INTERNSHIP",
    "INTERNSHIPS",
    "PROJECTS",
    "EDUCATION",
    "CERTIFICATIONS",
    "ACHIEVEMENTS",
    "LINKS",
)


def _sections(text: str) -> dict[str, str]:
    """Split resume into named sections by common uppercase headers."""
    pattern = re.compile(
        rf"(?im)^(SUMMARY|TECHNICAL SKILLS|SKILLS|EXPERIENCE|WORK EXPERIENCE|INTERNSHIP|INTERNSHIPS|PROJECTS|EDUCATION|CERTIFICATIONS|ACHIEVEMENTS)\s*$"
    )
    matches = list(pattern.finditer(text))
    if not matches:
        return {"FULL": text}

    out: dict[str, str] = {}
    for i, m in enumerate(matches):
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        key = m.group(1).upper()
        if key in {"WORK EXPERIENCE", "INTERNSHIP", "INTERNSHIPS"}:
            key = "EXPERIENCE"
        if key == "TECHNICAL SKILLS":
            key = "SKILLS"
        out[key] = text[start:end].strip()
    out["FULL"] = text
    return out


def _extract_email(text: str) -> str | None:
    match = re.search(r"[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}", text, flags=re.I)
    return match.group(0) if match else None


def _extract_name(text: str, filename: str | None = None) -> str | None:
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    for line in lines[:6]:
        if "@" in line or "http" in line.lower() or "|" in line:
            continue
        if re.search(r"(?i)^(education|experience|skills|projects|summary|software engineer|objective)\b", line):
            continue
        words = line.split()
        if 1 <= len(words) <= 5 and len(line) < 50 and re.fullmatch(r"[A-Za-z .'-]+", line):
            return line.title() if line.isupper() else line
    return guess_name_from_filename(filename)


def _is_dateish(value: str) -> bool:
    return bool(
        re.fullmatch(
            r"(?i)(jan|feb|mar|apr|may|jun|june|jul|july|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}",
            value.strip(),
        )
        or re.fullmatch(r"\d{4}", value.strip())
        or re.fullmatch(r"(?i)present|current", value.strip())
    )


def _extract_companies_from_experience(experience: str) -> list[str]:
    companies: list[str] = []
    for raw in experience.splitlines():
        line = raw.strip(" •-\t")
        if not line or line.startswith("•"):
            continue
        # "The Red Arc | Full-stack AI Web Developer Intern Jan 2026 - Jul 2026"
        m = re.match(
            r"^([A-Za-z0-9][A-Za-z0-9 .,&'()/-]{1,60}?)\s*\|\s*[A-Za-z]",
            line,
        )
        if m:
            company = m.group(1).strip(" |-")
            if not _is_dateish(company) and company.lower() not in {"python", "react", "node.js"}:
                if company not in companies:
                    companies.append(company)
                continue
        # "Company Name — Role" / "Company Name - Role"
        m2 = re.match(
            r"^([A-Za-z0-9][A-Za-z0-9 .,&'()]{1,50}?)\s+[—–-]\s+[A-Za-z].{5,}",
            line,
        )
        if m2:
            company = m2.group(1).strip()
            if not _is_dateish(company) and company not in companies:
                companies.append(company)
    return companies[:10]


def _extract_education(education: str) -> list[str]:
    if not education.strip():
        return []
    items: list[str] = []
    lines = [ln.strip() for ln in education.splitlines() if ln.strip()]
    # Pair college lines with following degree lines when possible
    i = 0
    while i < len(lines):
        line = lines[i]
        if _is_dateish(line) or re.fullmatch(r"(?i)certifications?", line):
            i += 1
            continue
        # Degree line
        if re.search(r"(?i)\b(bachelor|master|b\.?tech|m\.?tech|b\.?e|m\.?e|b\.?sc|m\.?sc|mba|mca|bca|ph\.?d)\b", line):
            degree = re.sub(r"\s+", " ", line)
            # Prefer previous non-date line as college if present
            college = ""
            if i > 0:
                prev = re.sub(r"\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}.*$", "", lines[i - 1], flags=re.I)
                prev = prev.strip(" |,-")
                if prev and not re.search(r"(?i)\b(bachelor|master|mca|bca)\b", prev):
                    college = prev
            label = f"{college} — {degree}" if college else degree
            if label not in items:
                items.append(label)
            i += 1
            continue
        # College-only line (with dates on same line)
        cleaned = re.sub(
            r"\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}.*$",
            "",
            line,
            flags=re.I,
        ).strip(" |,-")
        if (
            cleaned
            and len(cleaned) > 6
            and not _is_dateish(cleaned)
            and re.search(r"(?i)(university|college|institute|school|center|centre|iit|nit|bits|iim)", cleaned)
        ):
            # Look ahead for degree
            if i + 1 < len(lines) and re.search(r"(?i)\b(bachelor|master|mca|bca|b\.?tech|mba)\b", lines[i + 1]):
                degree = re.sub(r"\s+", " ", lines[i + 1])
                label = f"{cleaned} — {degree}"
                if label not in items:
                    items.append(label)
                i += 2
                continue
            if cleaned not in items:
                items.append(cleaned)
        i += 1
    return items[:8]


def _extract_skills(skills_section: str, full: str) -> list[str]:
    catalog = [
        "TypeScript",
        "JavaScript",
        "Python",
        "React",
        "Next.js",
        "Node.js",
        "MongoDB",
        "Redis",
        "Docker",
        "AWS",
        "RAG",
        "FastAPI",
        "Django",
        "Flask",
        "Go",
        "Java",
        "SQL",
        "HTML",
        "CSS",
        "Express",
        "MySQL",
        "LangChain",
        "Gemini",
        "Groq",
        "Flutter",
        "Dart",
        "Angular",
        "Supabase",
        "JWT",
    ]
    source = skills_section or full
    lower = source.lower()
    found: list[str] = []
    for item in catalog:
        if item.lower() in lower and item not in found:
            found.append(item)
    return found


def _extract_cities(text: str) -> list[str]:
    cities = []
    for c in ["Bengaluru", "Bangalore", "Mumbai", "Delhi", "Gurugram", "Hyderabad", "Pune", "Chennai", "Amravati", "Remote", "India"]:
        if re.search(rf"\b{re.escape(c)}\b", text, flags=re.I):
            norm = "Bengaluru" if c == "Bangalore" else c
            if norm == "India":
                continue
            if norm not in cities:
                cities.append(norm)
    return cities


def rule_parse(
    text: str,
    fallback_email: str = "you@example.com",
    filename: str | None = None,
) -> tuple[UserProfile, list[str]]:
    notes: list[str] = ["Parsed with section-aware offline rules."]
    parts = _sections(text)
    email = _extract_email(text) or fallback_email
    name = _extract_name(text, filename) or "Candidate"
    education = _extract_education(parts.get("EDUCATION", ""))
    companies = _extract_companies_from_experience(parts.get("EXPERIENCE", ""))
    skills = _extract_skills(parts.get("SKILLS", ""), text)
    cities = _extract_cities(text)
    # Interests left mostly empty for user — light hint from summary only
    interests: list[str] = []
    summary = parts.get("SUMMARY", "")
    for sector in ["AI", "Fintech", "Developer tools", "SaaS", "Healthtech", "Edtech"]:
        if re.search(rf"\b{re.escape(sector)}\b", summary, flags=re.I):
            interests.append(sector)
    if "RAG" in skills or "LangChain" in skills:
        if "AI" not in interests:
            interests.append("AI")

    if not education:
        notes.append("No EDUCATION section parsed — add colleges manually.")
    if not companies:
        notes.append("No companies found in EXPERIENCE — add them manually.")
    notes.append("Interests are for you to confirm (sectors you want).")

    profile = UserProfile(
        name=name,
        headline="Software Engineer",
        email=email,  # type: ignore[arg-type]
        education=education,
        pastCompanies=companies,
        skills=skills,
        interests=interests,
        goal="Software / founding engineer role at an early-stage startup",
        cities=cities or ["Pune", "Remote"],
    )
    return profile, notes


async def groq_parse(text: str, fallback_email: str) -> UserProfile | None:
    if not groq_api_key():
        return None

    prompt = f"""Extract structured fields from this resume. Return ONLY JSON:
{{
  "name": "full name",
  "headline": "short headline",
  "email": "email",
  "education": ["college — degree", "..."],
  "pastCompanies": ["employer/internship company names only"],
  "skills": ["technical skills"],
  "interests": [],
  "goal": "likely target role",
  "cities": ["cities mentioned"]
}}
CRITICAL:
- pastCompanies = only real employers/internships from EXPERIENCE (e.g. The Red Arc). NEVER dates. NEVER databases like Oracle from skills.
- education = only colleges/degrees from EDUCATION. NEVER certifications (NPTEL/IIT Kharagpur certs). NEVER project names (MediCare, PDFNectar).
- interests may be empty; user will fill sectors.
- if email missing use "{fallback_email}"
Resume:
---
{text[:12000]}
---"""

    data = await groq_chat_json(
        "You are a precise resume parser for cold outreach. Never invent facts. JSON only.",
        prompt,
        temperature=0.1,
    )
    if not data.get("email"):
        data["email"] = fallback_email
    # Safety filters even if model slips
    data["pastCompanies"] = [
        c for c in data.get("pastCompanies", []) if isinstance(c, str) and not _is_dateish(c) and c.lower() != "oracle"
    ]
    data["education"] = [
        e
        for e in data.get("education", [])
        if isinstance(e, str)
        and "nptel" not in e.lower()
        and "certification" not in e.lower()
        and "before each release" not in e.lower()
        and "medicare" not in e.lower()
        and "pdfnectar" not in e.lower()
    ]
    return UserProfile.model_validate(data)


async def parse_profile(
    text: str,
    filename: str | None = None,
    fallback_email: str = "you@example.com",
) -> ParseResponse:
    cleaned = text.strip()
    if len(cleaned) < 20:
        profile, notes = rule_parse(cleaned or "Candidate", fallback_email, filename)
        notes.append("Very little text extracted from file — fill fields manually.")
        return ParseResponse(profile=profile, method="rules-thin", notes=notes)

    try:
        llm_profile = await groq_parse(cleaned, fallback_email)
        if llm_profile is not None:
            return ParseResponse(
                profile=llm_profile,
                method=f"groq:{groq_model()}",
                notes=[
                    f"AI-extracted via Groq ({groq_model()}).",
                    "Confirm interests and preferred cities.",
                ],
            )
    except Exception as exc:  # noqa: BLE001
        profile, notes = rule_parse(cleaned, fallback_email, filename)
        notes.append(f"AI parse failed ({exc}); used section rules.")
        return ParseResponse(profile=profile, method="rules-fallback", notes=notes)

    profile, notes = rule_parse(cleaned, fallback_email, filename)
    notes.append("No GROQ_API_KEY — used section rules.")
    return ParseResponse(profile=profile, method="rules", notes=notes)
