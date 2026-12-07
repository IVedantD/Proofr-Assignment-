from __future__ import annotations

import os
import smtplib
from email.message import EmailMessage

from fastapi import HTTPException

from app.models import Draft, Founder, SendTestResponse, UserProfile


def _smtp_configured() -> bool:
    return bool(
        os.getenv("SMTP_HOST", "").strip()
        and os.getenv("SMTP_USER", "").strip()
        and os.getenv("SMTP_PASSWORD", "").strip()
    )


def send_test_email(profile: UserProfile, founder: Founder, draft: Draft) -> SendTestResponse:
    """PRD: do not email real founders — a test send to yourself is enough."""
    if not _smtp_configured():
        raise HTTPException(
            status_code=503,
            detail=(
                "Email is not configured. Add SMTP_HOST, SMTP_USER, SMTP_PASSWORD "
                "(Gmail App Password) to backend/.env, restart the API, then try again."
            ),
        )

    host = os.getenv("SMTP_HOST", "")
    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASSWORD", "")
    from_addr = (os.getenv("SMTP_FROM", "") or user).strip() or user
    # Always deliver the assignment test to the SMTP inbox (ENV), never to founders.
    to_addr = user

    subject = draft.subject
    body = (
        f"{draft.body}\n\n"
        f"—\n"
        f"Sent via Foundry Mail (assignment test). "
        f"Intended outreach target was {founder.name} at {founder.company} — not emailed."
    )

    msg = EmailMessage()
    msg["Subject"] = subject
    # Gmail must send as the authenticated SMTP account; show the candidate name.
    msg["From"] = f"{profile.name} <{from_addr}>" if profile.name.strip() else from_addr
    msg["To"] = to_addr
    # Resume email is the identity founders would reply to.
    profile_email = (profile.email or "").strip()
    if profile_email and profile_email.lower() != from_addr.lower():
        msg["Reply-To"] = profile_email
    msg.set_content(body)

    try:
        with smtplib.SMTP(host, port, timeout=30) as smtp:
            smtp.ehlo()
            smtp.starttls()
            smtp.ehlo()
            smtp.login(user, password)
            smtp.send_message(msg)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=502, detail=f"SMTP failed: {exc}") from exc

    return SendTestResponse(
        ok=True,
        mode="smtp",
        message=f"Email delivered to {to_addr}.",
        to=to_addr,  # type: ignore[arg-type]
    )
