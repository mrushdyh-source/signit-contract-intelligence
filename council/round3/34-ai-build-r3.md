# 34 — AI Feasibility & Build Check, Round 3 (`story.html`)

**Verdict: MODIFY — Strong narrative consolidation that cuts ~22h from v1, but it hides a temporal-state contradiction across chapters and still sits at ~53h total effort.**

Merging v1 and v2 into one hero chain (`Al-Rimal Bank ← CloudPeak Hosting`) makes the build far more coherent than v1 (~75h). However, from an AI engineering and full-stack build lens, two issues must be resolved before writing code: (1) **Chapters 01, 04, and 05 occur at Day 0, Month 4, and Month 32 on the same contract**, which breaks date math if an unguided evaluator jumps freely between flows; and (2) **two AI claims (cross-contract link discovery and ambiguity/credit calculation) are easy to overstate** and must be cleanly split between LLM extraction and deterministic code.

---

## 1. Chapter-by-Chapter AI Feasibility & Build Estimate

| Ch | Feature | Truly Feasible with LLMs Today | Must Be Precomputed / Deterministic / Simulated | Est. |
|---|---|---|---|---|
| **01** | **Handover, Back-to-Back Check & AR/EN Mismatch** | Extracting structured obligations (`sla_pct`, `data_location`, `notice_days`, `governing_lang`) with verbatim quotes via JSON schema. Running EN and AR sections **separately** (2 passes) to surface numeric mismatches (`60d` vs `90d`). | **Cross-contract link suggestion:** LLMs cannot reliably infer supply-chain topology from prose alone when service names differ; match typed commitments (`service_domain`) via code/metadata and precompute the hero suggestion for Legal to confirm. **Gap check (`99.5 < 99.9`, `Bahrain != KSA`)** and **Arabic-numeral normalization**: 100% deterministic code. | **4.5h** |
| **02** | **Obligations Start (Majed Teams Card + Faisal Totals)** | Generating plain-language obligation summaries from extracted clauses (works reliably at build time). | Pre-generate Majed's 5 plain-language items at build time (zero runtime LLM call). Teams delivery is **simulated** as an in-app slide-over card. Faisal's `SAR 3.6M` commitment total is a **derived selector** over the state store. | **2.0h** |
| **03** | **Operations (Saudi Vendor Docs / Saudization Cert)** | Extracting the *contractual duty* ("maintain valid Saudization certificate, quarterly") from the bank contract. | **Actual certificate expiry (`21 days`)** does not exist in the signed PDF—it lives in Qiwa/GOSI/vendor uploads. Simulate as **1 pre-populated compliance alert card** in Procurement with a "Request / Record renewal" toggle. Do not build a document-vault upload flow. | **1.5h** |
| **04** | **Crisis (9h Outage, Credits, Two Readings, Concentration)** | Flagging broad force-majeure language when prompted against a playbook (moderate recall, high false positives). Extracting simple SLA credit tiers. | **Two legal readings** (A = force majeure / `SAR 0` vs B = vendor failure / `SAR 95K`) must be **planted/hand-authored**; reliable legal ambiguity synthesis is aspirational. **Credit math (`310K` owed vs `95K` claimable)** must be deterministic JS formulas shown transparently, never LLM arithmetic. Reading toggle propagates live via derived store selectors. | **5.5h** |
| **05** | **Renewal Window (Time Scrubber, Smart Cancel, Performance)** | Extracting `end_date`, `notice_days`, `auto_renew_term`, `escalator_pct`, and `notice_method` (`registered_mail` vs `email`). | **All date math and Hijri↔Gregorian conversion** must be deterministic code (with unit tests)—LLMs fail silently on Hijri/Gregorian arithmetic. **Time scrubber** and **uncertainty band** (unknown/unverified dates) are pure client-side selectors. **Smart Cancel** lock (`downstreamLinks.length > 0`), notice-method guardrail, and bilingual notice template fill are deterministic; Signit dispatch is **simulated**. Vendor performance (`9h outage, 95K credits`) is read from the Ch 04 event record. | **6.5h** |
| **06** | **"Show Me" (Board Coverage + NL Query → Clause Line-Up)** | **Live NL → structured filter JSON** (Gemini structured output + Zod validation → editable chips) works reliably for known schema fields (`type`, `liability_cap`, `governing_lang`). | **Board pack & coverage** (`18/18 parsed, 16 verified, not reconciled to ERP`): deterministic store aggregation (**2.0h**). **Clause line-up & diffing**: deterministic rendering of pre-extracted verbatim quotes + explicit `"1 scan excluded"` row. Default to a **silent replay cache** for evaluators; fall back to client-side **MiniSearch** for unmapped queries (**5.5h**). | **7.5h** |

---

## 2. Total Build Hours & Minimal Stack

### Effort Breakdown
| Workstream | Hours | Notes |
|---|---:|---|
| **Synthetic corpus + answer key** (16 contracts, EN+AR, planted traps, 1 scan) | 7.0h | Native Arabic phrasing check on hero chain is mandatory. |
| **Offline real AI pipeline** (2-run Gemini extraction, quote-in-source check, confidence tiers, eval table) | 4.5h | Produces frozen `contracts.json` + `eval-report.json`. |
| **App shell + Hour-1 derived store** (Zustand selectors, persona switcher, AR/EN source drawer, Reset Demo) | 5.5h | **Critical:** all SAR totals and bands must be derived from Hour 1. |
| **Chapters 01–06** (sum of table above) | 27.5h | Interactive flows on shared state. |
| **QA, fresh-browser testing & deploy** | 2.5h | Test incognito with zero API keys. |
| **Product doc (≤5 pages) + demo check** | 6.0h | Include honest AI feasibility matrix & real eval table. |
| **Total** | **53.0h** | **44.5h build + 8.5h QA/doc.** Tight for 3 days even with parallel coding agents; requires strict stack discipline and cut readiness. |

### Minimal Stack (Zero-Ops, Single-Deploy)
- **App:** Vite + React + TypeScript + Tailwind CSS (avoid Next.js SSR to eliminate `localStorage`/Zustand hydration bugs and server overhead).
- **State:** **Zustand** with `persist`, a versioned storage key (`v3`), derived selectors for every KPI/chart, and a top-bar **Reset Demo** button.
- **Offline AI Pipeline:** Node/TS script calling **Gemini 2.5 Flash** with strict JSON schema (`@google/genai` + `zod`), 2-run agreement check, programmatic exact-substring quote verification, and `Intl.DateTimeFormat('en-u-ca-islamic-umalqura')` (or `hijri-converter`) for Hijri dates.
- **Runtime Query:** Static `replays.json` as the silent default + optional Vercel Edge Function for live novel queries + **MiniSearch** in-browser fallback.
- **Charts/UI:** Radix/shadcn primitives + Lucide icons + custom SVG/CSS stacked bar for the time scrubber (faster and cleaner than fighting a charting library).

---

## 3. Ranked Cut List (Protect the Hero Path)

If build hours compress, cut strictly from top to bottom:
1. **Live serverless Gemini endpoint for Ch 06** (-2.5h) — Keep instant replay cache for 4–5 realistic queries + live MiniSearch keyword fallback; document the schema-to-filter pipeline.
2. **Second What-If preset (PDPL sweep)** (-1.5h) — Keep the hero `CloudPeak 9h outage` event; data residency is already proven in Ch 01 (`Bahrain backup`).
3. **Chapter 03 Saudization cert alert** (-1.5h) — Move to product doc Phase 2 if behind; it relies on external non-contract data anyway.
4. **Scrubber motion/tweening** (-1.5h) — Keep crisp instant numeric updates and the uncertainty band.
5. **Signit e-notice simulated send on a second vendor** (-1.0h) — Keep the locked Smart Cancel + registered-mail warning + drafted bilingual letter on CloudPeak.

**Never cut:** Hour-1 derived store, AR/EN side-by-side source drawer with governing badge, Ch 01 back-to-back gap + mismatch, Ch 04 two-readings propagation to CFO, Ch 05 time scrubber + 60d-vs-90d catch, Ch 06 board coverage + clause line-up.

---

## 4. The 5 Decisions

- **D1 (Smart Cancel button): APPROVE (with scope guard).** Pure deterministic logic over extracted `notice_method` and `downstreamLinks`, zero LLM risk (~2.5h). Guardrail: fill the bilingual notice strictly from extracted template fields (no live AI drafting) and label the Signit e-notice path clearly as simulated on a non-dependent vendor.
- **D2 (Majed as Teams/email card, not a switcher persona): APPROVE.** Cuts 2–3h of layout/routing work and prevents an empty-state dead end while keeping the exact same closed-loop state (`pending → acknowledged → done`) inside a reusable preview drawer.
- **D3 (AI suggests promise→guarantee links, Legal confirms): MODIFY.** Keep the confirm/reject UX, but do not claim raw LLM inference across unlinked prose. Build and document it honestly as **deterministic matching on extracted typed commitments + service/counterparty metadata**, precomputed for the hero chain.
- **D4 (Cut live PDF upload, BYOK-as-default, custom what-if; 15–18 contracts): APPROVE.** Cuts ~15–20h of the highest-fragility demo surface (OCR failures, API-key friction, ungrounded free-form events). 16 deep synthetic contracts with a real offline extraction eval table is the right build target.
- **D5 (One hero story across personas + ≥3 standalone flows): MODIFY.** Approve the hero chain, but **resolve the temporal contradiction in Hour 1**: `story.html` runs Day 0, Month 4, and Month 32 on CloudPeak simultaneously. Anchor the live app to one consistent snapshot date (Month 32, 41 days to Arabic cutoff) for Renewal, Crisis, and Show Me, and trigger Ch 01 Handover either on a newly signed contract/addendum or an explicit "Replay Day-0 Handover" mode.
