# Signit AI PM Assignment — Master Project Documentation & Portable Handoff

**Last Updated:** 2026-12-12  
**Project Folder:** `C:\Users\Dell\Downloads\signit-assignment\`  
**Live Production URL (Vercel):** `https://signit-contract-intelligence.vercel.app` (verified public `200 OK`, `/api/health` healthy)  
**Vercel Scope / Project:** `mrushdyh-8031s-projects/signit-contract-intelligence`  
**GitHub Public Repo:** `https://github.com/mrushdyh-source/signit-contract-intelligence` (`main` branch, root `.gitignore` + `README.md`, zero `.env*` committed)  
**Final 5-Page PDF:** `docs/Signit-AI-PM-Assignment-v3.pdf` (5 pages exact, `116.5 KB`, no screenshots, rewritten in clear PM language with universal business problem framing + 4th user Execution Owners; source: `docs/product-doc.html`)  
**Strict Boundary Rule:** All code and assets belong strictly inside `signit-assignment/`. NEVER modify external folders (`Numuw`, `loyalty-platform`, etc.). NEVER print or commit raw API keys from `.env.local`.

---

## 1. Original Signit AI PM Assignment Brief & Rubric

### Role & Challenge
- **Role:** AI Product Manager (Signit)
- **Mandate:** Design and build a **post-signature contract intelligence system** — an AI-powered product turning signed contracts from static, forgotten PDFs and outdated spreadsheets into a live, queryable, actionable knowledge base.
- **Explicitly OUT of scope:** e-Signatures or pre-signature contract authoring.
- **Target Personas (minimum 3):**
  1. **Legal Counsel (`Noura Al-Qahtani` / نورة القحطاني):** Assess risk exposure across the portfolio, compare terms across similar contracts, verify AI-extracted clauses, catch legal/linguistic mismatches before they become liabilities.
  2. **Procurement / Operations Manager (`Khalid Al-Harbi` / خالد الحربي):** Manage vendor relationships, notice deadlines, auto-renewal traps, leverage for renegotiation, vendor concentration, and subcontractor compliance.
  3. **Executive CFO/COO (`Faisal Al-Dossary` / فيصل الدوسري):** Strategic visibility into total contractual commitments, concentration risk, financial exposure/recovery certainty bands, upcoming renewals, and compliance posture.

### Evaluation Rubric
1. **Problem Decomposition & Product Thinking (30%):** Real pains vs surface symptoms; highest-leverage problems first; feasible-with-AI-today vs aspirational; deliberate trade-offs.
2. **Solution Design & UX Innovation (35% — heaviest):** Novel interaction paradigms making legal data accessible to non-lawyers; AI-native UX (handling confidence, uncertainty, human trust); multi-persona coherence on one shared live store; messy edge cases (blurry scans, AR/EN precedence conflicts, Hijri calendars, amendments, missing data); progressive disclosure.
3. **Functional Prototype (25%):** Working interactive full-stack app, realistic bilingual sample data (zero lorem ipsum), 3+ core flows, feels like a real product.
4. **AI Integration (10%):** Live server-side AI features (NL search → structured chips, custom What-If scenario scanning, live contract extraction) with honest fallbacks.

### Deliverables & Anti-Patterns
- **Deliverable 1:** 5-page max Product Document (`docs/Signit-AI-PM-Assignment.pdf` from `docs/product-doc.html`).
- **Deliverable 2 (Most Important):** Hosted working prototype (`https://signit-contract-intelligence.vercel.app`) + runnable codebase (`app/`).
- **Avoid:** Generic CRUD dashboard, ChatGPT-in-a-box, static Figma wireframes, copying an existing product, fake static demos.

---

## 2. Core Product Thesis, Canonical Entities & Guardrails

### Product Positioning
- **Core Spine:** *"From signature to renewal, signed contracts become a live commitment graph you can verify, stress-test, and act on—before silence costs you."*
- **Product vs Tenant Separation:**
  - Product Brand: **Signit · ذكاء ما بعد التوقيع** (`Signit Intelligence`)
  - Demo Enterprise Tenant: **Sawari Managed Services / سواري للخدمات المدارة**
  - Key Hosting Vendor: **WadiGrid Hosting / شركة وادي جريد للاستضافة السحابية** (`CNT-01`)
  - Key Regulated Customer: **Masraf Al-Rimal / مصرف الرمال** (`CNT-02`, SAMA-regulated bank)
- **Canonical "Today" Date Anchor:** `2026-12-10` (`1448-07-01 AH` / `1 رجب 1448 هـ`)

### Canonical Dataset (`app/src/data/contracts.ts`)
- **16 Bilingual AR/EN Contracts** (`SAR 17.86M` gross = **15 readable contracts `SAR 17.44M`** + **1 excluded unreadable scan `CNT-08` Al-Yamamah Facilities `SAR 420K`**, OCR `34% < 65%` Stage-0 gate).
- **3 Signit Vault Pre-Staged Imports (`IMP-01..03`)** including Masraf Al-Rimal SAMA Addendum (`IMP-01`, signed Today → triggers live Day-0 Handover), plus **custom file upload dropzone** (`.txt`, `.md`, text `.pdf`) with live `/api/ai/extract` supporting brand-new dynamic categories (e.g., `شحن ولوجستيات`).
- **Special Edge Cases Embedded:**
  - **AR/EN Precedence Mismatch:** WadiGrid (`CNT-01`) Clause 18.2 Arabic governs → **90-day notice (`2027-01-20`, 41d left)** vs English spreadsheet's naive 60-day date (`2027-02-19`, 30 days too late!).
  - **Hijri Calendar Drift:** Al-Olaya Real Estate (`CNT-07`) Umm al-Qura Hijri notice cutoff (`1448-09-01 AH` = `2027-02-08`), **32 days earlier** than naive Gregorian math.
  - **Linked Amendment Override:** Najd Cybersecurity Amendment (`CNT-06`) overrides base contract (`CNT-05`).
  - **Unreadable Scan Exclusion:** Al-Yamamah Facilities (`CNT-08`, `OCR 34%`) excluded from active totals (`17.44M`) with materiality disclosed (`420K`) until replaced (`17.44M → 17.86M`).
  - **Pending Dependency Link:** `LNK-01` (Masraf Al-Rimal ← WadiGrid) starts `pending` so Legal can confirm/dismiss it interactively.

### Non-Negotiable Legal, Financial & UX Rules
1. **Honest SLA Outage Math (9h outage):**
   - WadiGrid upstream credit: `SAR 100K/mo × 25% = SAR 25,000` (contingent under Reading B, disputed under Clause 11.4 Force Majeure / CTL Art. 125).
   - Customer exposure: Masraf Al-Rimal `SAR 500K/mo × 20% = SAR 100,000`; all 3 linked customers confirmed = `SAR 130,000`.
2. **Honest Renewal Savings:** `SAR 252,000` price-hike avoided (`+7% × 3 years` on `SAR 1.2M/yr`) + 3-year lock-in prevented — **NEVER** claim `"SAR 3.85M avoided"`.
3. **Saudi Regulatory Accuracy:**
   - SAMA CSF critical cyber-incident notice = **4–12 hours** (not 72h).
   - PDPL / SDAIA personal data breach notice = **72 hours**.
   - 2025 Saudi Commercial Registration Law (effective April 3, 2025): CRs no longer expire — track **annual CR electronic confirmation** (NEVER say `"CR expired"`).
   - Notice delivery method: soften legal copy (*"Clause X requires registered mail/courier; email notice risks being challenged under Saudi Law of Evidence Arts. 53–55"* — NEVER say `"Email won't count"`).
   - No final legal conclusions in AI output (NEVER say `"Violates SAMA"` — flag for Legal/DPO review).
4. **Zero Banned Strings:** `CloudPeak`, `Asdaa`, `Violates SAMA`, `Email won't count`, `SAR 3.85M avoided`, `CR expired`, `"ر.س"`, `"محاكي"`, `"Simulator"`, `"مصفوفة"`, raw enum keys (`on_it`, `cloud_saas`, `needs_review`), Egyptian slang in UI copy, or Unicode emojis (`0` emojis in DOM).
5. **Typography & Currency:**
   - Font: `Readex Pro` (`next/font/google`, variable font — do NOT specify static `weight`), `tabular-nums`, zero monospace on KPI numbers/dates, zero `Cairo`.
   - Currency: ALWAYS render Saudi Riyal via official SAMA 2025 SVG (`src/components/SarCurrency.tsx`: `<SarAmount>`, `<SarRange>`, `<RichRiyalText>`).

---

## 3. Complete Feature Inventory (Current Live Build)

### A. Landing Page, Role Sign-In & 5-Item Obsidian Workspace (`LandingView.tsx`, `LoginView.tsx`, `WorkspaceShell.tsx`)
- Bilingual AR/EN marketing landing page with Riyadh KAFD hero (`/images/riyadh-kafd-hero.jpg`), 4-metric institutional proof strip, and 1-click **"جرّب المنصة الآن"** (`Launch Live Workspace`).
- Role sign-in for 3 accounts (**Noura · Legal**, **Khalid · Procurement**, **Faisal · CFO**) + top-right profile switcher + `Reset Demo Data` button.
- **5-Item Viewport-Pinned Obsidian Sidebar (`sticky top-0 h-screen`):**
  1. **الرئيسية (`Overview`)** — 3 distinct role-tailored dashboards with clickable Deep-Link KPI cards + live Audit Log + Khalid's CNT-08 clean-copy card reflecting all live states (unresolved / sent / in progress / escalated / verified green).
  2. **التجديدات والمواعيد (`Renewals & Timeline`)** — Dual-Calendar Step-Function Time Scrubber (`0..180d`).
  3. **ترابط العقود والمخاطر (`Dependencies & Risk`)** — Generalized Back-to-Back Matrix + Full-Width Portfolio-Driven Risk & Scenarios + Legal Review Queue.
  4. **سجل العقود (`Contracts`)** — Full filterable repository, instant verification, Vault/Upload import, and Rescan resolution badges.
  5. **التكليفات والمتابعة (`Actions & Follow-ups`)** — Dedicated full-page institutional Action Queue with open-tasks badge in sidebar.
- **Top-Bar Global AI Clause Search (`Ctrl+K`)** with Saved Watches dropdown (`WorkspaceShell.tsx`).

### B. Dual-Calendar Step-Function Time Scrubber & Notice Readiness (`PortfolioTimeView.tsx`, `NoticeReadinessDrawer.tsx`)
- Exact day-by-day `0..180` 90-degree Step Chart with **100% dynamically derived renewal markers** for EVERY renewing contract (auto-staggered rows, clickable dots, hover tooltips, dynamic top-bar hint).
- Live Gregorian + Umm al-Qura Hijri readout bar, LTR-synced slider thumb, uncertainty band that shrinks live as Legal verifies contracts.
- **Notice & Exit Readiness Drawer:** Checks downstream customer dependencies (never hard-locked!), delivery method compliance, draft notice copy with clipboard export, AND **«تكليف مسؤول بالإرسال»** (`Assign Owner to Send`) button that pre-fills `CreateActionModal` (preventing duplicate tasks and showing a green linked badge once assigned).

### C. 100% Portfolio-Driven Risk & Scenario Analysis + Back-to-Back Matrix (`HandoverStressView.tsx`, `src/engines/riskLenses.ts`)
- **Full-Width (12-column) Risk Analysis Panel** with risk lenses discovered **100% dynamically from live portfolio contracts** (industry-agnostic — e.g., a logistics-only portfolio without SLA or Data Residency will NOT see IT tabs!):
  1. **مستوى الخدمة والتعويضات (`sla`)** — Dynamic vendor selector (any vendor with `slaTiers`), exact tier buttons, deterministic upstream/downstream math, Clause 11.4 Two-Readings Legal toggle (only shown for the contract owning the ambiguous clause, with dynamic credit amount copy matching selected hours), and in-context **«تكليف مسؤول»** CTA.
  2. **موقع البيانات والامتثال (`residency`)** — Dynamic grouping (`Outside KSA`, `KSA-Only`, `Silent/Unreadable`) + per-contract **«تكليف مسؤول»** CTA.
  3. **التجديد ومواعيد الإشعار (`renewal`)** — Upcoming 365-day renewal risk list with uplift SAR, AR/EN mismatch & Hijri tags + **«تكليف مسؤول»** CTA.
  4. **سقوف المسؤولية والفجوات (`liability`)** — Back-to-back customer-vs-vendor liability cap gap detector (e.g., `Masraf Al-Rimal 6M ← WadiGrid 2.4M = 3.6M uncovered`) + **«تكليف مسؤول»** CTA.
  5. **سيناريو مخصص (`custom`)** — Live AI What-If scan (`/api/ai/whatif`, `maxTokens: 2400`, bilingual corpus digest, `runClauseSearch` Arabic normalization + legal synonym fallback), **dynamic scenario suggestion chips** derived from live contract categories/lenses, quoted clause excerpts, latency badge, and per-hit **«تكليف مسؤول»** CTA.
- **Generalized Back-to-Back Dependency Matrix:** Compares **SLA**, **Data Residency**, **Breach Notice**, **Liability Caps**, and **Exit Notice** — displaying each row ONLY when both contracts contain that field.

### D. Dedicated «التكليفات والمتابعة» (`ActionsQueueView.tsx`, `CreateActionModal.tsx`) & Real Brevo Email Engine
- **In-Context Creation (`CreateActionModal.tsx`):** Triggered from any risk/gap, notice drawer, or `+ تكليف جديد` button; supports saving internally OR emailing any owner immediately via Brevo (`/api/dispatch/send` accepts both built-in tasks and any custom portfolio-linked action with strict Zod validation + rate limiting).
- **Real Manager Workflow (`ActionsQueueView.tsx`):**
  - Summary KPI strip (`Open`, `Awaiting Response`, `In Progress`, `Completed`) + status filter pills + search.
  - **1-Click «إرسال متابعة» (`Request Update`)** for emailed open actions — sends a real follow-up reminder email via Brevo (`isReminder: true`, subject `[تذكير متابعة · Signit]`) with HMAC-SHA256 1-click inbox status buttons (`قيد التنفيذ` · `تم الإنجاز` · `رفع للإدارة القانونية`), automatically hides once `done`.
  - **«تغيير المسؤول»** (`Reassign Owner`) + discreet secondary **`تحديث يدوي ▾`** status select for offline confirmations.
  - **Global 4-second live polling** in `WorkspaceShell.tsx` (active until `done`) + `?dispatchSync=` UTF-8 base64url return URL (Vercel serverless cold-start safe) landing straight on `Actions & Follow-ups`.

### E. Interactive 3-Choice Clean Scan Email Flow & Scanned A4 Viewer (`RescanRequestModal.tsx`, `ClauseViewerDrawer.tsx`)
- **2-Tab Contract Viewer:** `البنود المستخرجة` (50/50 bilingual side-by-side with inline `<mark>` highlights) + `نص العقد الكامل` (warm A4 paper pages with stamp, ink signatures, DGA QR seal, zoom, print) + **Degraded Raw Scan Preview** (`OCR 34% < 65%` toggleable diagnostic boxes) with direct in-drawer **«طلب نسخة واضحة أو استبدالها»** CTA.
- **3-Choice HMAC-Signed Rescan Email (`/api/dispatch/rescan`, `/respond`, `/status`):**
  - Recipient receives real Brevo email with 3 one-click buttons:
    1. `uploaded_clean` (**اعتماد النسخة الواضحة من الخزينة**) → switches contract to `verified` (`OCR 98%`), adds SAR 420K back to active totals (`17.44M → 17.86M`).
    2. `in_progress` (**جارٍ تجهيز النسخة**) → updates live status badge across Vault, Overview, and Modal.
    3. `unavailable` (**النسخة غير متوفرة · رفع للإدارة القانونية**) → escalates visibly across Vault, Overview, and Modal.
  - Live 4s polling in `WorkspaceShell.tsx` + `?rescanSync=` return URL + instant Signit Vault replacement tab.

### F. Live AI Clause Search & Extraction (`ClauseLineUpView.tsx`, `ImportVaultModal.tsx`, `src/ai/`)
- **6-Tier AI Router (`src/ai/router.ts`):** Groq `openai/gpt-oss-120b` (primary) + Google Gemini `gemini-3-flash-preview` (`GEMINI_FREE_API_KEY`) + fallback tiers + deterministic Arabic legal synonym engine (`src/engines/clauseSearch.ts`).
- **Composable Semantic + Structured AND Filters:** Adding `+ إضافة فلتر` preserves active semantic clause search; filter dropdown options & AI category hints are 100% dynamically derived from live portfolio contracts (including custom uploaded categories).
- **Prompt Injection Defense (`src/ai/injectionDefense.ts`):** Stage-0 OCR clarity gate (`< 0.65`), untrusted data quarantine, Zod schema validation, post-verifier stripping banned conclusions & invented SAR figures.

---

## 4. Complete Architecture & File Map

```text
signit-assignment/
├── HANDOFF.md                          # Concise quick-start handoff (kept in sync)
├── PROJECT-MASTER-HANDOFF.md           # This comprehensive master reference
├── SPEC-FINAL.md                       # Locked product & engineering spec (Post-Council R3)
├── council/                            # Original brief (00-assignment-brief.md) & 3-round review notes
├── plan/                               # Architecture, AI harness, design system, legal corpus & QA plans
├── docs/
│   ├── product-doc.html                # 5-page HTML source for PDF
│   ├── Signit-AI-PM-Assignment.pdf     # Exported 5-page PDF (note: refresh screenshots if desired)
│   └── screenshots/                    # Playwright-captured screenshots
└── app/                                # Next.js 15 + React 19 + TypeScript + Tailwind v4 + Zustand
    ├── package.json                    # Scripts: dev (port 3030), build, typecheck, test:all, test:e2e, verify:all
    ├── playwright.config.ts            # Chrome E2E on http://127.0.0.1:3030 (1440x900 @2x)
    ├── .env.local                      # Local secrets (NEVER commit or print!)
    ├── public/images/riyadh-kafd-hero.jpg
    ├── src/
    │   ├── types/domain.ts             # Canonical types (Contract, BilingualClause, ContractLink, MajedTask, RescanRequestStatus)
    │   ├── data/contracts.ts           # 16 bilingual contracts, 3 Vault imports, initial links/tasks/watches
    │   ├── data/eval-report.json       # Offline extraction accuracy evaluation summary
    │   ├── store/useAppStore.ts        # Persisted Zustand shared reactive store across all personas
    │   ├── engines/
    │   │   ├── clauseSearch.ts         # Arabic normalization, prefix stripping, 8 legal synonym groups, composable filters
    │   │   ├── dateCalendar.ts         # Deterministic Gregorian + Umm al-Qura Hijri calendar math
    │   │   ├── linkMatcher.ts          # Upstream/downstream contract dependency matcher
    │   │   ├── noticeReadiness.ts      # Exit readiness, dependency warnings, delivery compliance & draft pack
    │   │   ├── riskLenses.ts           # Portfolio-driven risk discovery, liability cap gaps, dynamic scenarios
    │   │   ├── slaCredit.ts            # Deterministic SLA outage exposure & honest renewal savings math
    │   │   └── timeScrubber.ts         # Day-by-day 0..180 renewal lock-in & uncertainty band engine
    │   ├── ai/
    │   │   ├── router.ts               # Multi-provider AI router (Groq primary + Gemini + fallbacks)
    │   │   ├── harness.ts              # Search, Custom What-If (2400 tokens), and Extract workflows
    │   │   ├── injectionDefense.ts     # Stage-0 OCR gate, untrusted input quarantine, safe JSON parser
    │   │   ├── cache.ts                # In-memory response cache
    │   │   ├── costLedger.ts           # Daily AI budget guard
    │   │   └── types.ts                # Typed API envelopes & outputs
    │   ├── lib/
    │   │   ├── dispatch.ts             # HMAC-SHA256 tokens, rate limiter, action & 3-choice rescan HTML emails
    │   │   ├── formatters.ts           # Bilingual labels, dynamic categories, clause refs, audit actions
    │   │   └── i18n.ts                 # Persona definitions & `t(locale, en, ar)` helper
    │   ├── app/
    │   │   ├── layout.tsx / page.tsx / globals.css
    │   │   └── api/
    │   │       ├── health/route.ts
    │   │       ├── ai/{search,whatif,extract,eval-summary}/route.ts
    │   │       ├── dispatch/{send,respond,status}/route.ts
    │   │       └── dispatch/rescan/{route,respond/route,status/route}.ts
    │   └── components/
    │       ├── WorkspaceShell.tsx      # 5-item Obsidian sidebar, global search, polling, URL sync, modals
    │       ├── LandingView.tsx         # Bilingual marketing hero + proof strip
    │       ├── LoginView.tsx           # 3-persona role sign-in
    │       ├── OverviewView.tsx        # 3 distinct role dashboards (Noura, Khalid, Faisal)
    │       ├── PortfolioTimeView.tsx   # Dynamic Step-Function Time Scrubber + Renewals table
    │       ├── HandoverStressView.tsx  # Back-to-Back Matrix + Full-Width Risk Lenses + Legal Review Queue
    │       ├── ContractsVaultView.tsx  # Repository table + live rescan status badges
    │       ├── ActionsQueueView.tsx    # Dedicated Actions & Follow-ups + 1-click Request Update
    │       ├── ClauseLineUpView.tsx    # AI Search + Composable filter chips + Saved Watches
    │       ├── ClauseViewerDrawer.tsx  # Bilingual clauses + A4 contract PDF + raw blurry scan preview
    │       ├── NoticeReadinessDrawer.tsx # Notice readiness + draft pack + Assign Owner bridge
    │       ├── CreateActionModal.tsx   # In-context action creation + immediate Brevo email dispatch
    │       ├── RescanRequestModal.tsx  # 3-choice rescan email + live status + Vault instant replace
    │       ├── ImportVaultModal.tsx    # Signit Vault picker + real file upload dropzone
    │       └── SarCurrency.tsx         # Official SAMA 2025 Saudi Riyal SVG components
    └── tests/
        ├── phase0.spec.ts              # Core contract & legal guardrail invariants (5 tests)
        ├── harness.spec.ts             # AI harness & injection defense (8 tests)
        ├── unit/engines.spec.ts        # Calendar, scrubber, SLA, search engines (6 tests)
        ├── unit/dispatch.spec.ts       # HMAC action/rescan tokens, rate limit, reminder & 3-choice emails (4 tests)
        ├── unit/riskLenses.spec.ts     # Portfolio-driven risk discovery & logistics-only isolation (3 tests)
        └── e2e/anti-slop-and-flows.spec.ts # Full Playwright Chrome E2E LTR + RTL + overflow + API gates (4 tests)
```

---

## 5. How to Move & Run From Another Machine

### Step 1 — Copy or Push to GitHub
Currently `signit-assignment/` is a standalone local folder (no `.git` initialized yet). To work from another machine, either:
- **Option A (Zip / Cloud Drive):** Copy the entire `C:\Users\Dell\Downloads\signit-assignment\` folder (you can exclude `app/node_modules` and `app/.next` to keep the archive tiny; run `npm install` on the new machine). Remember to copy `app/.env.local` securely separately — never upload `.env.local` to a public repo!
- **Option B (Private GitHub Repo):**
  ```powershell
  cd C:\Users\Dell\Downloads\signit-assignment
  git init
  # Ensure .gitignore ignores app/node_modules, app/.next, app/.env.local, app/test-results
  git add .
  git commit -m "Signit AI PM Assignment - full production build"
  ```

### Step 2 — Required Environment Variables (`app/.env.local` & Vercel Production)
Configure these 13 environment variables (values are already synced in Vercel Production for `signit-contract-intelligence` — **never commit or print raw values**):
- **AI Providers & Budget:** `DAILY_AI_BUDGET_USD`, `GROQ_API_KEY`, `GEMINI_FREE_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_AI_API_KEY`, `SAMBANOVA_API_KEY`, `ALIBABA_API_KEY`, `CLOUDFLARE_AI_TOKEN`, `CF2_AI_URL`, `CF2_AI_KEY`
- **Live Interactive Email (Brevo) & Security:** `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `DISPATCH_HMAC_SECRET`
- *(Optional override)* `NEXT_PUBLIC_APP_URL` — auto-detected from request headers on Vercel (`https://...`), only needed if forcing a custom domain.

### Step 3 — Local Development, Testing & Vercel Deployment Commands
Run inside `signit-assignment/app/`:
```powershell
npm install                   # Install dependencies
npm run dev                   # Local dev server on http://localhost:3030
npm run typecheck             # TypeScript check (tsc --noEmit)
npm run test:all              # Vitest suite (currently 5 files, 26/26 PASS)
npm run build                 # Production Next.js build
npm run verify:all            # typecheck + test:all + build
npx playwright test           # Chrome E2E suite (currently 4/4 PASS)
vercel --prod --yes           # Deploy straight to https://signit-contract-intelligence.vercel.app
```
> **Note for Playwright on Windows:** If a stale `next start` process is already listening on port `3030`, stop it before running `npm run build` + `npx playwright test` so Playwright serves the fresh build.

---

## 6. Current Verification Status & Recommended Next Check

- **TypeScript (`tsc --noEmit`):** PASS (0 errors)
- **Vitest (`npm run test:all`):** **26 / 26 PASS** across 5 test files (`phase0`, `harness`, `engines`, `dispatch`, `riskLenses`)
- **Production Build (`npm run build`):** PASS
- **Playwright E2E (`npx playwright test`):** **4 / 4 PASS** (LTR + RTL, 0 emojis, 0 horizontal overflow, SAMA Riyal SVG verified, in-context action creation + Actions Queue + `?dispatchSync=` + rescan replacement verified)
- **Live Production Deployment:** **READY** at `https://signit-contract-intelligence.vercel.app`

### Latest Submission & Handoff Status
- **GitHub Repository (`main`):** Initialized and pushed cleanly at `https://github.com/mrushdyh-source/signit-contract-intelligence` with root `.gitignore` and `README.md` (zero `.env*`, `node_modules`, `.next`, or `.vercel` tracked).
- **5-Page PDF (`docs/Signit-AI-PM-Assignment-v3.pdf`):** Rewritten in `docs/product-doc.html` without screenshots in clear, non-jargon PM language — emphasizing the universal post-signature business problem (three disconnected clocks + 5 root causes), 4 user roles (including Execution Owners), 3 signature UX innovations, deliberate trade-offs, 3-minute live walkthrough, hybrid AI/deterministic trust design, and Phase 2 roadmap. Exported at **strictly 5 pages** (`116.5 KB`). (Older `Signit-AI-PM-Assignment.pdf` and `-v2.pdf` remained in `docs/` only because they were locked open in a local PDF viewer.)
