# Foundry Mail

Cold-emailing tool for **Indian startup founders** (Proofr internship assignment).

| Part | Folder | Stack |
|------|--------|--------|
| **Frontend** | `frontend/` | React 19 + TypeScript + TanStack Start + Tailwind |
| **Backend** | `backend/` | Python FastAPI (CV parse, matching, AI drafts, SMTP) |
| **Data** | `backend/app/data/founders.json` | Curated Indian startups / founders |

## Quick start

### Backend

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Prefer the venv binary (avoids system Python missing packages):
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

Put these in `backend/.env`:

| Key | Purpose |
|-----|---------|
| `GROQ_API_KEY` | AI CV parse + email drafts (optional; template fallback works without it) |
| `GROQ_MODEL` | Default `openai/gpt-oss-20b` |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | Your Gmail (test inbox) |
| `SMTP_PASSWORD` | Gmail App Password (16 chars) |
| `SMTP_FROM` | Same as `SMTP_USER` |

### Frontend

```bash
cd frontend
bun install
copy .env.example .env
bun run dev
```

`frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Open http://127.0.0.1:8080

## Demo path

1. `/app/background` — upload CV  
2. `/app/people` — ranked founders  
3. `/app/emails` — review draft → **Send**  
4. `/app/tracker` — update sent / replied status  

## Safety

Do not email real founders. Test sends go only to `SMTP_USER`.
