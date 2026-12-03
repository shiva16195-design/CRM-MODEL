# VoiceCRM AI — Frontend

A production-quality **frontend-only** prototype for an AI Voice CRM & Telephony
SaaS platform. Businesses can connect a CRM, manage customers/leads, configure
AI voice agents, run outbound calling campaigns, review call transcripts and
AI analysis, manage follow-ups, and view analytics.

This repo is **frontend only** — there is no real backend, database, auth
server, telephony, STT/TTS, LLM, or CRM integration. All data is realistic
mock data served through an async service layer designed to be swapped for
real API calls later without touching any component.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (defaults to `http://localhost:5173`).

Log in with **any email** and **any password of 4+ characters** — auth is
mocked (see `src/services/authService.ts`).

```bash
npm run build     # type-check + production build
npm run preview   # preview the production build locally
```

## Tech stack

- React 18 + TypeScript
- Tailwind CSS (custom design tokens — see `tailwind.config.ts`)
- React Router v6
- Recharts (analytics charts)
- lucide-react (icons)

## Folder structure

```
src/
  components/
    ui/         Generic, reusable UI primitives (Button, Card, Modal, DataTable, ...)
    layout/     App chrome (Sidebar, Topbar, PageHeader)
    domain/     Domain-specific display components (CustomerCard, TranscriptViewer, ...)
  layouts/      Route-level layouts (AppLayout, AuthLayout)
  pages/        One folder per feature area, mapped 1:1 to routes
  hooks/        useAuth, useDebounce, useClickOutside
  services/     Mock "API" layer — one file per resource, async, typed
  data/         Deterministic mock data generation
  types/        Shared TypeScript interfaces for every domain entity
  utils/        Formatting and class-name helpers
```

## Design system

The product's visual identity is built around **Signal** — an indigo-violet
accent — paired with a waveform motif (see `components/domain/Waveform.tsx`)
that stands in for the logo mark, live-call indicators, and audio playback
visualization throughout the app. Typography pairs Sora (display) with Inter
(body) and IBM Plex Mono (timestamps, durations, phone numbers).

## Connecting a real backend later

Every function in `src/services/*.ts` is commented with the REST endpoint it
is standing in for (e.g. `POST /auth/login`, `GET /calls/:id`). To connect a
real backend:

1. Replace the mock data imports and `resolveAfter(...)` calls in each
   service file with real `fetch`/`axios` calls to your backend.
2. Keep each function's signature and return type the same — components only
   depend on the service layer's public API, never on mock data directly.
3. Point the frontend at your backend through an environment variable (e.g.
   `VITE_API_BASE_URL`) and a shared API client.

No component, page, or type should need to change.

## What's intentionally not implemented

Per the brief, this is frontend-only:

- No real authentication, sessions are a mock token in `localStorage`.
- No real telephony, STT/TTS, or LLM calls — call recordings, transcripts,
  and AI analysis are all mock data.
- No real CRM OAuth — "Connect" in CRM Integrations opens a mock
  authorization modal.
- The frontend never calls external AI/telephony/CRM providers directly, by
  design — that should always go through your backend's provider
  abstraction layer.
