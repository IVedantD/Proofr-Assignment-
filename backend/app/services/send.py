from __future__ import annotations

import os
import smtplib
from email.message import EmailMessage

import httpx
from fastapi import HTTPException

from app.models import Draft, Founder, SendTestResponse, UserProfile


def _smtp_configured() -> bool:
    return bool(
        os.getenv("SMTP_HOST", "").strip()
        and os.getenv("SMTP_USER", "").strip()
        and os.getenv("SMTP_PASSWORD", "").strip()
    )


def _resend_configured() -> bool:
    return bool(os.getenv("RESEND_API_KEY", "").strip())


def _test_inbox() -> str:
    """Always deliver assignment tests to the configured self inbox — never founders."""
    return (
        os.getenv("TEST_INBOX", "").strip()
        or os.getenv("SMTP_USER", "").strip()
        or os.getenv("RESEND_TO", "").strip()
    )


def _build_body(founder: Founder, draft: Draft) -> str:
    return (
        f"{draft.body}\n\n"
        f"—\n"
        f"Sent via Foundry Mail (assignment test). "
        f"Intended outreach target was {founder.name} at {founder.company} — not emailed."
    )


def _resend_from() -> str:
    """Resend accepts 'email@x.com' or 'Name <email@x.com>'. Strip bad env quoting."""
    raw = os.getenv("RESEND_FROM", "").strip().strip('"').strip("'").strip()
    if not raw:
        return "Foundry Mail <onboarding@resend.dev>"
    # Plain email
    if "@" in raw and "<" not in raw and ">" not in raw and " " not in raw:
        return raw
    # Name <email>
    if "<" in raw and raw.endswith(">") and "@" in raw:
        return raw
    # Fallback — onboarding address always works on Resend free
    return "Foundry Mail <onboarding@resend.dev>"


def _send_via_resend(
    profile: UserProfile, founder: Founder, draft: Draft, to_addr: str
) -> SendTestResponse:
    """HTTPS email API — works on Render free (SMTP ports are blocked there)."""
    api_key = os.getenv("RESEND_API_KEY", "").strip()
    from_addr = _resend_from()
    subject = draft.subject
    body = _build_body(founder, draft)

    payload: dict[str, object] = {
        "from": from_addr,
        "to": [to_addr],
        "subject": subject,
        "text": body,
    }
    profile_email = (profile.email or "").strip()
    if profile_email:
        payload["reply_to"] = profile_email

    try:
        with httpx.Client(timeout=30.0) as client:
            res = client.post(
                "https://api.resend.com/emails",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=502, detail=f"Resend failed: {exc}") from exc

    if res.status_code >= 400:
        detail = res.text[:500] if res.text else res.reason_phrase
        raise HTTPException(status_code=502, detail=f"Resend failed: {detail}")

    return SendTestResponse(
        ok=True,
        mode="resend",
        message=f"Email delivered to {to_addr}.",
        to=to_addr,  # type: ignore[arg-type]
    )


def _send_via_smtp(
    profile: UserProfile, founder: Founder, draft: Draft, to_addr: str
) -> SendTestResponse:
    host = os.getenv("SMTP_HOST", "")
    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASSWORD", "")
    from_addr = (os.getenv("SMTP_FROM", "") or user).strip() or user

    subject = draft.subject
    body = _build_body(founder, draft)

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = f"{profile.name} <{from_addr}>" if profile.name.strip() else from_addr
    msg["To"] = to_addr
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


def send_test_email(profile: UserProfile, founder: Founder, draft: Draft) -> SendTestResponse:
    """PRD: do not email real founders — a test send to yourself is enough."""
    to_addr = _test_inbox()
    if not to_addr:
        raise HTTPException(
            status_code=503,
            detail=(
                "No test inbox configured. Set TEST_INBOX or SMTP_USER "
                "(your email) on the server, then try again."
            ),
        )

    # Prefer Resend on hosts that block SMTP (e.g. Render free).
    if _resend_configured():
        return _send_via_resend(profile, founder, draft, to_addr)

    if _smtp_configured():
        return _send_via_smtp(profile, founder, draft, to_addr)

    raise HTTPException(
        status_code=503,
        detail=(
            "Email is not configured. On Render free, add RESEND_API_KEY "
            "(https://resend.com) + TEST_INBOX. Locally you can use Gmail SMTP."
        ),
    )
