# Signit — Post-Signature Contract Intelligence (AI PM Assignment)

**Live Production App:** https://signit-contract-intelligence.vercel.app  
**Product Document (5-Page PDF):** [`docs/Signit-AI-PM-Assignment.pdf`](./docs/Signit-AI-PM-Assignment.pdf)

---

## Overview

Signit turns signed enterprise contracts from static PDFs and outdated spreadsheets into a live, queryable, actionable commitment graph across three core personas:

- **Noura Al-Qahtani (Legal Counsel):** Bilingual AR/EN clause verification, Arabic-prevails precedence mismatch detection, Clause 11.4 dual-reading stress testing, liability cap gap detection, and legal review queue.
- **Khalid Al-Harbi (Procurement / Operations):** Dual-calendar (Gregorian + Umm al-Qura Hijri) notice readiness, 0–180 day step-function lock-in scrubber, degraded scan replacement (`OCR 34% < 65%` Stage-0 gate) with interactive 3-choice Brevo email requests, and Actions & Follow-ups queue.
- **Faisal Al-Dossary (CFO / COO):** Total contractual commitment visibility (`SAR 17.44M` verified / `SAR 17.86M` gross), dynamic portfolio-driven risk lenses, back-to-back customer-vendor exposure math, and executive audit trail.

## Repository Structure

```text
signit-assignment/
├── app/                         # Next.js 15 + React 19 + TypeScript + Tailwind v4 + Zustand
│   ├── src/
│   │   ├── engines/             # 7 deterministic TS engines (calendar, scrubber, SLA, riskLenses, etc.)
│   │   ├── ai/                  # Multi-provider AI router, harness, Stage-0 OCR gate & injection defense
│   │   ├── components/          # Workspace UI, drawers, modals, SAMA 2025 Riyal SVG
│   │   └── app/api/             # AI & HMAC-signed Brevo dispatch/rescan API routes
│   └── tests/                   # Vitest unit/integration suites + Playwright E2E
├── docs/
│   ├── Signit-AI-PM-Assignment.pdf
│   └── product-doc.html
├── SPEC-FINAL.md
├── PROJECT-MASTER-HANDOFF.md
└── HANDOFF.md
```

## Running Locally

```bash
cd app
npm install
```

Create `app/.env.local` with your provider keys if you want live AI & Brevo email dispatch (the app also includes deterministic fallbacks when keys are absent):

- **AI Providers:** `GROQ_API_KEY`, `GEMINI_FREE_API_KEY` (optional fallbacks: `GEMINI_API_KEY`, `SAMBANOVA_API_KEY`, `ALIBABA_API_KEY`, `CLOUDFLARE_AI_TOKEN`, `DAILY_AI_BUDGET_USD`)
- **Interactive Email Dispatch (Brevo):** `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `DISPATCH_HMAC_SECRET`

Start the development server on `http://localhost:3030`:

```bash
npm run dev
```

## Verification & Tests

Run inside `app/`:

```bash
npm run verify:all    # TypeScript check + Vitest suite (26/26) + Production build
npx playwright test   # Chrome E2E suite (LTR + RTL, layout & API gates)
```
