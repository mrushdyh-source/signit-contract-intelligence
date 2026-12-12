# Signit Intelligence — Post-Signature Contract Intelligence Prototype

**Tenant:** Sawari Managed Services (سواري للخدمات المدارة · Riyadh)  
**Single Real "Today" Anchor:** `2026-12-10` (`1 Rajab 1448 AH`, Umm al-Qura)  
**Stack:** Next.js 15 (App Router, TypeScript, Tailwind CSS v4), Zustand v5, Zod, Vitest, Playwright, Custom Stanford CS329Z AI Harness (zero LangChain).

---

## Quick Start (One Command)

```bash
cd app
npm install
npm run dev
```

Open **http://127.0.0.1:3030**.  
No API key is required from evaluators — server-side LLM routing works automatically when keys are present in `.env.local`, and degrades honestly to deterministic local clause matching with a clear demonstration-load banner + Retry button when rate-limited.

---

## Verification Commands

```bash
npm run typecheck      # Strict TypeScript check
npm run test:phase0    # 16-contract corpus, Zod schema, SAR rollups, 0 banned strings
npm run test:unit      # 6 deterministic engines (Hijri, Scrubber, SLA, Notice, Links, Search)
npm run test:harness   # 8 Stanford CS329Z ScriptedLM offline harness & security tests
npm run test:all       # All 19 automated Vitest tests
npm run eval:live      # Live CS329Z eval run -> src/data/eval-report.json
npm run build          # Production Next.js build
npm run test:e2e       # Playwright anti-slop (0 emojis, 0 overflow LTR/RTL) & cross-persona E2E
```

---

## Key Flows to Test (3+ Distinct Unguided Flows)
1. **Real 1-Click Role Sign-In:** Sign in as **Noura Al-Qahtani** (Legal), **Khalid Al-Harbi** (Procurement), or **Faisal Al-Otaibi** (CFO) — switch accounts anytime via the top-right Profile menu.
2. **Handover & Stress Test:** Import `IMP-01` (Masraf Al-Rimal SAMA Addendum signed Today) from **Signit Signed Vault**, confirm the `Pending` link `CNT-02 ← CNT-01`, toggle **Two-Readings (`Clause 11.4`)** to see Faisal's **Contingent** recovery update live, run `4h/9h/24h` outage or custom LLM What-If, and click **Majed Al-Saeed's interactive Microsoft Teams card**.
3. **Portfolio & Time:** Drag the **Time Scrubber** past `+41d` (WadiGrid's Arabic governing 90-day cutoff vs English 60-day trap), verify a contract to watch the **Uncertainty Band** narrow live, inspect `CNT-07` Hijri Umm al-Qura drift (`1 Ramadan 1448 AH`), and open **Notice & Exit Readiness** (dependency warning + protective non-renewal override, zero Signit e-send).
4. **Clause Line-Up ("Show Me"):** Ask any Arabic/English question, edit the **3-cell structured filter chips** (`Field | Operator | Value`), **Pin as Watch**, click any contract to jump straight to the **50/50 bilingual highlighted clause**, and export the **Board Coverage Pack**.
