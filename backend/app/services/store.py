from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from app.models import Founder

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "founders.json"


@lru_cache(maxsize=1)
def load_founders() -> list[Founder]:
    raw = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    return [Founder.model_validate(item) for item in raw]


def get_founder(founder_id: str) -> Founder | None:
    for founder in load_founders():
        if founder.id == founder_id:
            return founder
    return None


def founder_document(founder: Founder) -> str:
    parts = [
        founder.name,
        founder.role,
        founder.company,
        founder.oneLiner,
        founder.sector,
        founder.city,
        founder.bio,
        " ".join(founder.education),
        " ".join(founder.pastCompanies),
        " ".join(founder.skills),
        " ".join(founder.interests),
    ]
    return " | ".join(p for p in parts if p)
