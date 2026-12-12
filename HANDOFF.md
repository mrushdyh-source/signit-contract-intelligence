# Signit AI PM Assignment — Session Handoff (Latest Production State)

> **Full Master Reference (Assignment Brief + Architecture + Setup + All Features):** See `PROJECT-MASTER-HANDOFF.md` in this same folder.

## 1. Project Location & Strict Boundaries
- **Project Root:** `C:\Users\Dell\Downloads\signit-assignment\`
  - **Next.js 15 App:** `C:\Users\Dell\Downloads\signit-assignment\app\` (runs on `http://localhost:3030`)
  - **Live Production URL (Vercel):** `https://signit-contract-intelligence.vercel.app` (verified public `200 OK`, `/api/health` healthy)
  - **GitHub Public Repo:** `https://github.com/mrushdyh-source/signit-contract-intelligence` (`main` branch, root `.gitignore` + `README.md`, zero `.env*` committed)
- **Final 5-Page PDF:** `C:\Users\Dell\Downloads\signit-assignment\docs\Signit-AI-PM-Assignment-v3.pdf` (5 pages exact, `116.5 KB`, no screenshots, rewritten in clear PM language with universal business problem framing + 4th user Execution Owners; source: `docs/product-doc.html`)
- **STRICT BOUNDARY:** NEVER modify anything inside `C:\Users\Dell\Downloads\Numuw` or `loyalty-platform`.
- **SECURITY:** NEVER print raw API keys from `.env.local`.

## 2. What Is Built & Verified Passing (Latest Build)
- **Full-Stack Bilingual AR/EN App (Sawari Managed Services on Signit):**
  - 16 bilingual contracts (`SAR 17.86M` gross = 15 readable `17.44M` + 1 excluded scan `CNT-08` `420K`), 3 Signit Vault imports (`IMP-01..03`), 7 deterministic TS engines (`dateCalendar`, `timeScrubber`, `slaCredit`, `noticeReadiness`, `linkMatcher`, `clauseSearch`, `riskLenses`).
  - **3 Distinct Role-Tailored Dashboards** (`OverviewView.tsx`: Noura Legal, Khalid Procurement, Faisal CFO) with **clickable Deep-Link KPI cards** + Khalid's CNT-08 row dynamically reflecting every rescan/verified state.
  - **5-Item Viewport-Pinned Obsidian Sidebar** (`Overview` · `Renewals & Timeline` · `Dependencies & Risk` · `Contracts` · `Actions & Follow-ups`) + **Top-Bar Global AI Clause Search (`Ctrl+K`)** with Saved Watches dropdown (`WorkspaceShell.tsx`).
  - **100% Portfolio-Driven Risk & Scenario Analysis + Generalized Back-to-Back Matrix** (`HandoverStressView.tsx`, `src/engines/riskLenses.ts`):
    - Full-width 12-column Risk Analysis auto-deriving risk lenses from live contracts (`SLA & Credits`, `Data Residency`, `Renewal & Notice Risk`, `Liability Caps & Gaps`, `Custom Scenario`) — non-IT portfolios (e.g., logistics) never see irrelevant IT tabs.
    - Dynamic vendor selector, dynamic scenario suggestion chips, upgraded Custom AI What-If (`maxTokens: 2400`, bilingual corpus, `runClauseSearch` Arabic fallback), in-context **«تكليف مسؤول»** CTA on every risk/gap.
    - Dependency Matrix compares SLA, Data Residency, Breach Notice, **Liability Caps**, and **Exit Notice** dynamically.
  - **Dedicated «التكليفات والمتابعة» (`ActionsQueueView.tsx`) + In-Context `CreateActionModal.tsx`:**
    - Create actions from any risk/gap, from `NoticeReadinessDrawer` (**«تكليف مسؤول بالإرسال»** with duplicate prevention), or via `+ تكليف جديد`.
    - Real Brevo email dispatch (`/api/dispatch/send` accepts both built-in and custom portfolio-linked tasks), **1-click «إرسال متابعة» (`Request Update`)** follow-up reminder emails (`isReminder: true`), discreet manual status override select, global 4s live polling until `done`, and `?dispatchSync=` return redirect directly to `Actions & Follow-ups`.
  - **Dual-Calendar Step-Function Time Scrubber** (`PortfolioTimeView.tsx`): Exact day-by-day `0..180` Step Chart with **100% dynamically derived markers for every renewing contract**, live Gregorian + Umm al-Qura Hijri readout bar, LTR-synced slider thumb, contextual CTAs.
  - **3-Choice Interactive Clean Scan Email Flow + A4 Viewer** (`RescanRequestModal.tsx`, `ClauseViewerDrawer.tsx`, `/api/dispatch/rescan`, `/respond`, `/status`):
    - HMAC-SHA256 signed 3-choice inbox buttons (`uploaded_clean` / `in_progress` / `unavailable`), live 4s polling, `?rescanSync=` return sync, live badges in Vault/Overview/Modal, plus degraded raw A4 scan preview (`OCR 34% < 65%`) & Signit Vault instant replace.
  - **Live AI Search & Extraction** (`src/ai/`, `ClauseLineUpView.tsx`, `ImportVaultModal.tsx`): Groq `openai/gpt-oss-120b` (primary) + Gemini `gemini-3-flash-preview`, composable semantic + structured AND filters, `<mark>` highlighting, 100% dynamic categories from live uploads.

## 3. Non-Negotiable Design, Language & Legal Rules
- **Font:** `Readex Pro` (`next/font/google`, variable font — do NOT specify static `weight`), `tabular-nums`, zero monospace on KPI numbers/dates, zero `Cairo`.
- **Currency:** ALWAYS use official SAMA 2025 Saudi Riyal SVG (`src/components/SarCurrency.tsx`) — ZERO visible `"ر.س"` strings anywhere.
- **Arabic Copy:** Natural Saudi institutional Arabic only. Zero Egyptian slang, zero English leaks (`on_it`, `cloud_saas`, `CNT-08` in UI subtitles), zero `"محاكي"` / `"Simulator"`, zero `"مصفوفة"`, zero Unicode emojis.
- **Canonical Legal Guardrails:** Today = `2026-12-10` (`1448-07-01 AH` / `1 رجب 1448 هـ`); hero 9h outage = `25K` contingent WadiGrid vs `100K` Bank / `130K` all 3 customers; honest savings = `252,000` avoided + 3-year lock-in prevented; ZERO banned strings (`CloudPeak`, `Asdaa`, `Violates SAMA`, `Email won't count`, `SAR 3.85M avoided`, `CR expired`).

## 4. Verification Status & Env Readiness
- `npm run verify:all` (`tsc --noEmit` + `vitest run` **26/26** + `next build`): **ALL PASS**.
- `npx playwright test`: **4 / 4 PASS** (`tests/e2e/anti-slop-and-flows.spec.ts`).
- **Vercel Production:** READY at `https://signit-contract-intelligence.vercel.app` (all 13 env vars synced securely).
- **Env var names in `app/.env.local`** (never print raw values):
  `DAILY_AI_BUDGET_USD`, `GROQ_API_KEY`, `GEMINI_FREE_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_AI_API_KEY`, `SAMBANOVA_API_KEY`, `ALIBABA_API_KEY`, `CLOUDFLARE_AI_TOKEN`, `CF2_AI_URL`, `CF2_AI_KEY`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `DISPATCH_HMAC_SECRET`.
- **Submission Readiness:**
  - Live Vercel URL (`https://signit-contract-intelligence.vercel.app`), public GitHub repo (`https://github.com/mrushdyh-source/signit-contract-intelligence`), and 5-page Product Doc (`docs/Signit-AI-PM-Assignment-v3.pdf`) are all pushed and ready.
  - Note: Old `docs/Signit-AI-PM-Assignment.pdf` and `-v2.pdf` were left untouched only because they were open in a local PDF viewer; `docs/Signit-AI-PM-Assignment-v3.pdf` is the latest canonical 5-page PDF.
