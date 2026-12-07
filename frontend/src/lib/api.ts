import type { Draft, Founder, Match, UserProfile } from "@/lib/data";

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/u, "") ??
  "http://127.0.0.1:8000";

export interface RankedResult {
  founder: Founder;
  match: Match & { semantic?: number };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `API ${res.status}`);
  }
  return (await res.json()) as T;
}

export interface MailIdentity {
  ok: boolean;
  founders: number;
  groq?: boolean;
  smtp?: boolean;
  smtp_user?: string | null;
  smtp_from?: string | null;
}

export async function checkHealth(): Promise<MailIdentity | null> {
  try {
    return await request<MailIdentity>("/api/health");
  } catch {
    return null;
  }
}

export async function fetchFounders(): Promise<Array<Founder> | null> {
  try {
    const data = await request<{ founders: Array<Founder> }>("/api/founders");
    return data.founders;
  } catch {
    return null;
  }
}

export async function matchFounders(
  profile: UserProfile,
): Promise<{ results: Array<RankedResult>; method: string } | null> {
  try {
    return await request("/api/match", {
      method: "POST",
      body: JSON.stringify({ profile }),
    });
  } catch {
    return null;
  }
}

export async function parseProfileText(
  text: string,
  filename?: string,
): Promise<{ profile: UserProfile; method: string; notes?: Array<string> } | null> {
  try {
    return await request("/api/profile/parse", {
      method: "POST",
      body: JSON.stringify({ text, filename }),
    });
  } catch {
    return null;
  }
}

export async function parseProfileFile(
  file: File,
  email: string,
): Promise<{ profile: UserProfile; method: string; notes?: Array<string> } | null> {
  try {
    const body = new FormData();
    body.append("file", file);
    body.append("email", email || "you@example.com");
    const res = await fetch(`${API_BASE}/api/profile/parse-file`, {
      method: "POST",
      body,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `API ${res.status}`);
    }
    return (await res.json()) as {
      profile: UserProfile;
      method: string;
      notes?: Array<string>;
    };
  } catch {
    return null;
  }
}

export async function draftEmailApi(
  profile: UserProfile,
  founderId: string,
): Promise<{ draft: Draft; match: Match; method: string } | null> {
  try {
    return await request("/api/email/draft", {
      method: "POST",
      body: JSON.stringify({ profile, founder_id: founderId }),
    });
  } catch {
    return null;
  }
}

export async function sendTestEmailApi(
  profile: UserProfile,
  founderId: string,
  draft: Draft,
): Promise<{ ok: boolean; mode: string; message: string }> {
  const res = await fetch(`${API_BASE}/api/email/send-test`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, founder_id: founderId, draft }),
  });
  const raw = await res.text();
  let parsed: { ok?: boolean; mode?: string; message?: string; detail?: string } = {};
  try {
    parsed = JSON.parse(raw) as typeof parsed;
  } catch {
    parsed = {};
  }
  if (!res.ok) {
    const detail = parsed.detail ?? raw ?? `Send failed (${res.status})`;
    return { ok: false, mode: "error", message: detail };
  }
  return {
    ok: parsed.ok === true,
    mode: parsed.mode ?? "smtp",
    message: parsed.message ?? "Email sent.",
  };
}

export function apiBaseUrl(): string {
  return API_BASE;
}
