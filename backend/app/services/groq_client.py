from __future__ import annotations

import json
import os
import re

import httpx

# Models available on current Groq free keys (llama-* IDs were removed for many accounts).
DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b"


def groq_model() -> str:
    return os.getenv("GROQ_MODEL", DEFAULT_GROQ_MODEL).strip() or DEFAULT_GROQ_MODEL


def groq_api_key() -> str:
    return os.getenv("GROQ_API_KEY", "").strip()


def strip_json_fence(content: str) -> str:
    content = content.strip()
    if content.startswith("```"):
        content = re.sub(r"^```(?:json)?\n?", "", content)
        content = re.sub(r"\n?```$", "", content)
    return content.strip()


async def groq_chat_json(system: str, user: str, *, temperature: float = 0.2) -> dict:
    api_key = groq_api_key()
    if not api_key:
        raise RuntimeError("GROQ_API_KEY missing")

    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": groq_model(),
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
                "temperature": temperature,
                "response_format": {"type": "json_object"},
            },
        )
        if resp.status_code >= 400:
            raise RuntimeError(f"Groq {resp.status_code}: {resp.text[:300]}")
        content = resp.json()["choices"][0]["message"]["content"]

    return json.loads(strip_json_fence(content))
