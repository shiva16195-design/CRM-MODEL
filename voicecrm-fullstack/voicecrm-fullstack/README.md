# VoiceCRM AI — Full Stack (Demo)

Your existing React frontend, now wired to a real Express backend.
Everything here is **free and runs entirely on your own laptop** —
no paid APIs, no cloud hosting bill, no signup for any third-party
service is required to show this to your mentors.

## What's inside

```
voicecrm-fullstack/
  backend/     Express + JWT auth + in-memory data (Node.js)
  frontend/    Your existing React + Vite app (unchanged UI,
               services now call the real backend instead of mocks)
```

### Why it's free
- **No database service** — data lives in memory on the backend process,
  seeded with realistic demo data on startup. Zero DB hosting cost.
- **No paid AI/voice API** — instead of calling a real telephony/LLM
  provider (which charges per minute/token), the backend *simulates*
  call transcripts, sentiment, and lead scoring with rule-based logic
  (see `backend/src/utils/simulate.js`). It looks and behaves like the
  real thing for a demo, at zero cost.
- **No auth provider** — login/signup uses plain JWT + bcrypt, both
  free open-source libraries, no external account needed.

## 1. Run the backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

You should see:
```
VoiceCRM AI backend running at http://localhost:4000
Demo login  ->  email: priya@voicecrm.ai  password: demo1234
```

## 2. Run the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## 3. Log in for the demo

Use the seeded account, or sign up a brand-new one on the spot —
both work:

- **Email:** `priya@voicecrm.ai`
- **Password:** `demo1234`

## What actually works end-to-end

- Signup / login / forgot-password (JWT-based, real validation)
- Customers: list, filter, search, view detail, add notes, create
- Calls: list, filter, view transcript + AI analysis
- Campaigns: list, create, start/pause/stop
- AI Agents: list, view, create
- Analytics dashboard (aggregate demo metrics)
- CRM integrations: connect/disconnect/sync (simulated — no real
  HubSpot/Salesforce/Zoho account touched)
- Follow-ups: list, mark complete/cancelled, reschedule
- Notifications: list, mark read
- Global search across customers/calls/campaigns/agents
- Team: list members, invite (adds to the in-memory list)

## Good to know before the demo

- **Data resets** every time you restart the backend (`npm run dev`).
  That's intentional — it's an in-memory store, not a database — so
  every demo run starts from the same clean seed data. If you want
  it to persist across restarts later, swap `backend/src/data/store.js`
  for a real database (e.g. SQLite) — nothing in the routes needs to
  change.
- **Start the backend before the frontend** (or at least before you
  log in) — the frontend will show a friendly error if it can't reach
  it.
- **Both must be running at once** during the demo — two terminals,
  or two tabs in your terminal app.
- If you present from a different machine/port, update
  `backend/.env` → `CORS_ORIGIN` and `frontend/.env` → `VITE_API_URL`
  to match.

## Optional: upgrade from simulated to real (still $0)

Two pieces are simulated by default. Both can be swapped for a real,
free-tier service — the app keeps working with zero setup either way,
so only do this if you want the extra "wow" for mentors.

### Real LLM call analysis — OpenRouter (free models)
The "Re-analyze with AI" button on a call's detail page calls a
rule-based simulator by default. Add these two lines to `backend/.env`
to make it call a real LLM instead:
```
OPENROUTER_API_KEY=your-key-here
OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct:free
```
Get a free key at https://openrouter.ai/keys (no card required).
Free models (suffix `:free`) are listed at
https://openrouter.ai/models?max_price=0 — that list changes over
time, so double check a model is still on it before your demo.

### Real CRM connection — HubSpot (free plan)
The CRM Integrations page simulates connect/sync by default. Add
this to `backend/.env` to connect your actual free HubSpot account:
```
HUBSPOT_ACCESS_TOKEN=your-token-here
```
Get one free at https://www.hubspot.com/products/crm (free plan, no
card) → Settings → Integrations → Private Apps → create one with the
`crm.objects.contacts.read` and `crm.objects.contacts.write` scopes.
Once set, "Connect"/"Sync" on the HubSpot card in CRM Integrations
pulls your real contact count. There's also a bonus endpoint,
`POST /api/customers/:id/push-to-hubspot`, that actually creates one
of the demo customers as a real contact in your HubSpot account —
handy to trigger from Postman/curl mid-demo for a "watch it appear
live in HubSpot" moment.

Both integrations fail safe: if a key is missing, wrong, or the
network hiccups during the demo, the backend logs it and falls back
to the simulated result automatically — nothing breaks on stage.

### What about Composio?
Composio is a platform for letting an AI agent actually *call* tools
(HubSpot, Slack, Gmail, etc.) with OAuth handled for you, and it does
have a free tier. It's a good fit if you later want to say "our agent
decides on its own to update the CRM" rather than "our backend calls
the CRM API directly." For a first mentor demo it adds another
account, another API key, and another point of failure without
changing what's visibly different on screen — the direct HubSpot
integration above already shows a real, working CRM connection. If
you want it in later (e.g. for a college project write-up that
specifically calls out agentic tool-use), say the word and I'll wire
it in the same fail-safe way as the two integrations above.

## Next steps if you want this to be a real product later

- Replace `backend/src/data/store.js` with a real database (SQLite is
  still free and a small step up).
- Move past the free-tier LLM/CRM limits to paid plans once you have
  real usage (this is the point where actual usage-based costs begin
  — fine to defer indefinitely for a student project).
