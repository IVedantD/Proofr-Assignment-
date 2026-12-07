from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.models import (
    DraftRequest,
    DraftResponse,
    MatchRequest,
    MatchResponse,
    ParseRequest,
    ParseResponse,
    SendTestRequest,
    SendTestResponse,
)
from app.services.email_draft import create_draft
from app.services.extract_text import clean_resume_text, extract_text_from_bytes
from app.services.matching import rank_founders
from app.services.parse import parse_profile
from app.services.send import send_test_email
from app.services.store import get_founder, load_founders

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

app = FastAPI(
    title="Foundry Mail API",
    description="AI backend for Indian-startup cold outreach (Proofr assignment).",
    version="1.0.0",
)

origins = [
    o.strip()
    for o in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:8080,http://localhost:5173,http://127.0.0.1:8080,http://127.0.0.1:5173",
    ).split(",")
    if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, object]:
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_from = os.getenv("SMTP_FROM", "").strip() or smtp_user
    test_inbox = (
        os.getenv("TEST_INBOX", "").strip()
        or smtp_user
        or os.getenv("RESEND_TO", "").strip()
    )
    resend = bool(os.getenv("RESEND_API_KEY", "").strip())
    smtp = bool(
        os.getenv("SMTP_HOST", "").strip()
        and smtp_user
        and os.getenv("SMTP_PASSWORD", "").strip()
    )
    return {
        "ok": True,
        "founders": len(load_founders()),
        "groq": bool(os.getenv("GROQ_API_KEY", "").strip()),
        "smtp": smtp,
        "resend": resend,
        "email": resend or smtp,
        "smtp_user": test_inbox or None,
        "smtp_from": smtp_from or None,
    }


@app.get("/api/founders")
def list_founders() -> dict[str, object]:
    founders = load_founders()
    return {"count": len(founders), "founders": founders}


@app.get("/api/founders/{founder_id}")
def founder_detail(founder_id: str) -> dict[str, object]:
    founder = get_founder(founder_id)
    if founder is None:
        raise HTTPException(status_code=404, detail="Founder not found")
    return {"founder": founder}


@app.post("/api/match", response_model=MatchResponse)
def match(req: MatchRequest) -> MatchResponse:
    results, method = rank_founders(req.profile)
    return MatchResponse(results=results, method=method)


@app.post("/api/profile/parse", response_model=ParseResponse)
async def parse_text(req: ParseRequest) -> ParseResponse:
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="text is required")
    return await parse_profile(req.text, req.filename)


@app.post("/api/profile/parse-file", response_model=ParseResponse)
async def parse_file(
    file: UploadFile = File(...),
    email: str = Form(default="you@example.com"),
) -> ParseResponse:
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Empty file")
    text, extract_method = extract_text_from_bytes(raw, file.filename)
    text = clean_resume_text(text)
    if len(text) < 20:
        raise HTTPException(
            status_code=422,
            detail=(
                "Could not extract enough text from this file. "
                "Try a text-based PDF, .docx, or paste resume text."
            ),
        )
    result = await parse_profile(text, file.filename, fallback_email=email)
    result.notes = [f"Text extracted via {extract_method}", *result.notes]
    return result


@app.post("/api/email/draft", response_model=DraftResponse)
async def draft_email(req: DraftRequest) -> DraftResponse:
    founder = get_founder(req.founder_id)
    if founder is None:
        raise HTTPException(status_code=404, detail="Founder not found")
    draft, match, method = await create_draft(req.profile, founder)
    return DraftResponse(draft=draft, match=match, method=method)


@app.post("/api/email/send-test", response_model=SendTestResponse)
def send_test(req: SendTestRequest) -> SendTestResponse:
    founder = get_founder(req.founder_id)
    if founder is None:
        raise HTTPException(status_code=404, detail="Founder not found")
    # Hard safety: never use founder.email as recipient.
    return send_test_email(req.profile, founder, req.draft)
