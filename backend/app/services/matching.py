from __future__ import annotations

import math
import re
from collections import Counter
from functools import lru_cache

from app.models import Founder, Match, RankedFounder, UserProfile
from app.services.store import founder_document, load_founders

TOKEN_RE = re.compile(r"[a-z0-9+]{2,}", re.I)
STOP = {
    "the",
    "and",
    "for",
    "with",
    "that",
    "this",
    "from",
    "your",
    "you",
    "are",
    "was",
    "were",
    "have",
    "has",
    "had",
    "into",
    "over",
    "about",
    "their",
    "them",
    "they",
    "our",
    "out",
    "all",
    "any",
    "can",
    "not",
}


def tokenize(text: str) -> list[str]:
    return [t for t in TOKEN_RE.findall(text.lower()) if t not in STOP]


def _overlap(a: list[str], b: list[str]) -> list[str]:
    lower = {x.lower() for x in b}
    return [x for x in a if x.lower() in lower]


def rule_match(profile: UserProfile, founder: Founder) -> Match:
    """Explainable overlap score — shared school/company/skills/interests/city."""
    reasons: list[str] = []
    score = 0

    school = _overlap(profile.education, founder.education)
    if school:
        score += 30
        reasons.append(f"Both studied at {', '.join(school)}")

    companies = _overlap(profile.pastCompanies, founder.pastCompanies)
    if companies:
        score += 25
        reasons.append(f"Both worked at {', '.join(companies)}")

    skills = _overlap(profile.skills, founder.skills)
    if skills:
        score += len(skills) * 8
        reasons.append(f"Shared stack: {', '.join(skills)}")

    interests = _overlap(profile.interests, [founder.sector, *founder.interests])
    if interests:
        score += len(interests) * 7
        reasons.append(f"You're into {', '.join(interests)}")

    if _overlap(profile.cities, [founder.city]):
        score += 10
        reasons.append(f"Based in {founder.city}")

    return Match(score=min(score, 99), reasons=reasons, semantic=0.0)


def profile_document(profile: UserProfile) -> str:
    return " | ".join(
        [
            profile.name,
            profile.headline,
            profile.goal,
            " ".join(profile.education),
            " ".join(profile.pastCompanies),
            " ".join(profile.skills),
            " ".join(profile.interests),
            " ".join(profile.cities),
        ]
    )


def _tf(tokens: list[str]) -> dict[str, float]:
    counts = Counter(tokens)
    total = float(len(tokens)) or 1.0
    return {k: v / total for k, v in counts.items()}


def _dot(a: dict[str, float], b: dict[str, float]) -> float:
    return sum(a[k] * b[k] for k in a if k in b)


def _norm(a: dict[str, float]) -> float:
    return math.sqrt(sum(v * v for v in a.values())) or 1.0


@lru_cache(maxsize=1)
def _corpus_idf() -> tuple[list[Founder], list[dict[str, float]], dict[str, float]]:
    founders = load_founders()
    docs_tokens = [tokenize(founder_document(f)) for f in founders]
    df: Counter[str] = Counter()
    for tokens in docs_tokens:
        df.update(set(tokens))
    n = len(founders) or 1
    idf = {term: math.log((n + 1) / (1 + freq)) + 1.0 for term, freq in df.items()}
    tfidf_docs: list[dict[str, float]] = []
    for tokens in docs_tokens:
        tf = _tf(tokens)
        tfidf_docs.append({t: tf[t] * idf.get(t, 1.0) for t in tf})
    return founders, tfidf_docs, idf


def semantic_scores(profile: UserProfile) -> dict[str, float]:
    """Pure-Python TF-IDF cosine retrieval over founder docs (RAG-style, no heavy deps)."""
    founders, tfidf_docs, idf = _corpus_idf()
    q_tf = _tf(tokenize(profile_document(profile)))
    q = {t: q_tf[t] * idf.get(t, 1.0) for t in q_tf}
    qn = _norm(q)
    out: dict[str, float] = {}
    for i, founder in enumerate(founders):
        d = tfidf_docs[i]
        out[founder.id] = _dot(q, d) / (qn * _norm(d))
    return out


def rank_founders(profile: UserProfile) -> tuple[list[RankedFounder], str]:
    founders = load_founders()
    semantics = semantic_scores(profile)
    ranked: list[RankedFounder] = []

    for founder in founders:
        base = rule_match(profile, founder)
        sem = semantics.get(founder.id, 0.0)
        blended = min(99, int(round(base.score * 0.75 + sem * 40)))
        if base.score == 0 and sem > 0.05:
            reasons = [*base.reasons, "Similar background themes in bio / sector"]
            match = Match(score=max(blended, 8), reasons=reasons, semantic=round(sem, 4))
        else:
            match = Match(
                score=max(blended, base.score),
                reasons=base.reasons,
                semantic=round(sem, 4),
            )
        ranked.append(RankedFounder(founder=founder, match=match))

    ranked.sort(key=lambda r: (r.match.score, r.match.semantic), reverse=True)
    return ranked, "tfidf-rag+rule-overlap"
