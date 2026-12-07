from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, EmailStr, Field


EmailConfidence = Literal["verified", "likely", "unverified"]
OutreachStatus = Literal["draft", "sent", "opened", "replied", "bounced"]


class Experience(BaseModel):
    title: str
    org: str
    period: str


class Founder(BaseModel):
    id: str
    name: str
    role: str
    company: str
    oneLiner: str
    sector: str
    stage: str
    city: str
    raised: str
    teamSize: str
    founded: int
    email: str
    emailConfidence: EmailConfidence
    website: str
    bio: str
    education: list[str]
    pastCompanies: list[str]
    skills: list[str]
    interests: list[str]
    experience: list[Experience]


class UserProfile(BaseModel):
    name: str
    headline: str = ""
    email: EmailStr
    education: list[str] = Field(default_factory=list)
    pastCompanies: list[str] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    goal: str = "Founding engineer role at an early-stage startup"
    cities: list[str] = Field(default_factory=list)


class Match(BaseModel):
    score: int
    reasons: list[str]
    semantic: float = 0.0


class RankedFounder(BaseModel):
    founder: Founder
    match: Match


class MatchRequest(BaseModel):
    profile: UserProfile


class MatchResponse(BaseModel):
    results: list[RankedFounder]
    method: str


class ParseRequest(BaseModel):
    text: str
    filename: str | None = None


class ParseResponse(BaseModel):
    profile: UserProfile
    method: str
    notes: list[str] = Field(default_factory=list)


class Draft(BaseModel):
    subject: str
    body: str


class DraftRequest(BaseModel):
    profile: UserProfile
    founder_id: str


class DraftResponse(BaseModel):
    draft: Draft
    match: Match
    method: str


class SendTestRequest(BaseModel):
    profile: UserProfile
    founder_id: str
    draft: Draft


class SendTestResponse(BaseModel):
    ok: bool
    mode: Literal["smtp", "resend", "mock"]
    message: str
    to: EmailStr
