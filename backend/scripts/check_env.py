from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env", override=True)


def main() -> None:
    host = (os.getenv("SMTP_HOST") or "").strip()
    port = (os.getenv("SMTP_PORT") or "").strip()
    user = (os.getenv("SMTP_USER") or "").strip()
    pwd = (os.getenv("SMTP_PASSWORD") or "").strip()
    frm = (os.getenv("SMTP_FROM") or "").strip()
    groq = (os.getenv("GROQ_API_KEY") or "").strip()
    model = (os.getenv("GROQ_MODEL") or "").strip()

    clean = pwd.replace(" ", "")

    print(f"SMTP_HOST: {host or 'EMPTY'}")
    print(f"SMTP_PORT: {port or 'EMPTY'}")
    print(f"SMTP_USER: {user or 'EMPTY'}")
    print(f"SMTP_FROM: {frm or 'EMPTY'}")
    if not pwd:
        print("SMTP_PASSWORD: EMPTY")
    else:
        print(f"SMTP_PASSWORD: SET ({len(clean)} chars without spaces)")
    print(f"GROQ_API_KEY: {'SET' if groq else 'EMPTY'}")
    print(f"GROQ_MODEL: {model or 'EMPTY'}")

    issues: list[str] = []
    if host.lower() != "smtp.gmail.com":
        issues.append("SMTP_HOST should be smtp.gmail.com for Gmail")
    if port not in {"587", "465"}:
        issues.append("SMTP_PORT should be 587 (recommended) or 465")
    if not user or "@" not in user:
        issues.append("SMTP_USER should be your full Gmail address")
    if not frm or "@" not in frm:
        issues.append("SMTP_FROM should be your Gmail address")
    if user and frm and user.lower() != frm.lower():
        issues.append("SMTP_USER and SMTP_FROM usually match for Gmail")
    if not clean:
        issues.append("SMTP_PASSWORD is empty")
    elif len(clean) != 16:
        issues.append(
            f"Gmail App Passwords are usually 16 characters (yours has {len(clean)} without spaces)"
        )
    placeholders = ("your_16", "xxxx", "password", "changeme", "app_password")
    if any(p in pwd.lower() for p in placeholders):
        issues.append("SMTP_PASSWORD still looks like a placeholder")
    if any(p in user.lower() for p in ("youremail", "example.com")):
        issues.append("SMTP_USER still looks like a placeholder")

    print(f"CONFIGURED: {bool(host and user and pwd)}")
    print(f"ISSUES: {len(issues)}")
    for item in issues:
        print(f"- {item}")


if __name__ == "__main__":
    main()
