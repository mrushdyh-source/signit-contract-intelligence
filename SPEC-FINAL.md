# Signit AI PM Assignment — Locked Product & Engineering Spec (Post-Council Round 3)

**Date:** 2026-12-10  
**Workspace:** `C:\Users\Dell\Downloads\signit-assignment\` (strictly separate from Numuw repo)  
**Core Mandate from Owner:** Build a **real, working post-signature contract intelligence system** — not a static mockup or canned demo. Real LLM API on the server, real reactive state across accounts, real deterministic math engine, real clause viewer, real editable query filters.

---

## 1. Locked Positioning & Names
- **Core Spine:** From signature to renewal, signed contracts become a live commitment graph you can verify, stress-test, and act on—before silence costs you.
- **Fictional Entities (collision-checked):**
  - Our company: **Sawari Managed Services / سواري للخدمات المدارة** *(replaces Asdaa)*
  - Hosting vendor: **WadiGrid Hosting** *(replaces CloudPeak)*
  - Bank customer: **Masraf Al-Rimal / مصرف الرمال**
- **Single Real "Today" Anchor:**
  - **WadiGrid Hosting** (signed 32 months ago): sits **41 days before its Arabic 90-day renewal notice cutoff** (+7% auto-renewal trap), with a **recent outage credit dispute** (within the 30-day claim window).
  - **Masraf Al-Rimal Addendum (SAMA-regulated)** (signed **Today**): triggers live **Day-0 Handover** upon import, exposing the inherited SLA gap (`99.5%` vs `99.9%`) and Bahrain backup conflict against already-signed WadiGrid.

---

## 2. Locked Decisions (D1–D5)

### D1 — Notice & Exit Readiness (replaces hard-locked Smart Cancel)
- Reads the governing notice clause (formula, Arabic precedence clause, delivery method) + checks downstream customer dependencies.
- **No hard lock** (which traps Procurement into auto-renewal): shows a loud dependency warning (*"3 customer contracts depend on WadiGrid — negotiate, don't cut service"*) + explicit **"Prepare protective non-renewal notice (negotiating)"** override.
- Softened legal copy: *"Clause X requires registered mail/courier; email notice risks being challenged (Saudi Law of Evidence Arts. 53–55 / ETL) — prepare physical notice and confirm with Legal."*
- Outputs a template-filled draft notice pack for Legal review and stops cleanly at handoff. **No Signit e-send button.**

### D2 — Real Login per Persona + Majed Interactive Teams Card
- **No fake demo switcher bar.** Real Sign-in screen with 1-click quick-login cards for the 3 core accounts (**Noura · Legal**, **Khalid · Procurement**, **Faisal · CFO**) + standard top-right Profile menu (`Switch account / Sign out`).
- **Majed (IT Service Manager)** has no login account; appears as an interactive **Teams/Email Card** preview that mutates live shared app state (`Pending → On it / Done`, plus `Not mine / Reassign` and `Escalate to Legal`), stamped *"Verified by Legal"*, with 1-click link to the governing clause.
- **Plain-language SLA Credit explanation** always visible in UI and doc: *"خصم تعويض التوقف (Service Credit): خصم 25% من فاتورة الشهر القادم عند التوقف — يضيع إذا لم نطالب به خلال 30 يومًا."*

### D3 — AI-Suggested Contract Links + Human Confirmation
- Deterministic matching over LLM-extracted typed commitments + service/counterparty metadata proposes promise→guarantee links.
- At least one link starts `Pending` so Noura can interactively **Confirm / Reject** it in the prototype (immediately surfacing the gap across all accounts).
- Product doc specifies tiered governance: Ops/Procurement confirm routine operational links; Legal confirms regulated/high-value links (e.g., Bank ← Hosting).

### D4 — Real Live System Architecture & 16-Contract Dataset
- **D4.1 — Real Contract Import (Signit Signed Vault / Drive + File Upload):**
  - Clicking "Import / Upload Contract" opens a real-feeling **Signit Vault / Drive picker** with pre-staged realistic contracts (including the newly signed Bank Addendum + a low-quality scanned PDF) AND supports uploading a real contract text/PDF file.
  - Runs live through our server-side LLM extraction pipeline, showing commitments, confidence triage (e.g., 8 high-confidence auto-extracted, 4 low-confidence/conflicting flagged for Legal sign-off), and live Day-0 Handover.
- **D4.2 — Live Server-Side LLM Search → Editable Structured Filter Chips:**
  - Uses our own server-side LLM API (never asks evaluator for an API key).
  - Honest API error handling: if rate-limited/under load, displays a clear notice (*"فيه ضغط مؤقت على الـ API لأنها نسخة تجريبية — معروض حاليًا البحث المباشر في العقود · [إعادة المحاولة]"*) and runs deterministic local search over all contracts.
  - Every chip is **Field + Editable Operator/Value** (e.g., `النوع: [استضافة ▾]`, `القيمة: [≥ ▾] [1,000,000]`, `مكان البيانات: [خارج المملكة ▾]`, `مهلة الإخطار: [≥ ▾] [60] يوم`, `النص الحاكم: [عربي ▾]`) — user can edit values, remove chips, add new fields via `+ إضافة فلتر`, ask unlimited follow-up queries, browse `آخر أسئلتك`, and **`📌 Pin as Watch`** into their sidebar.
  - Clicking any contract result opens the **bilingual clause viewer scrolled & highlighted directly to the matching clause**.
  - Quick-click example queries use Saudi-native examples (PDPL/SAMA data residency; AR/EN notice mismatch), NOT the brief's liability-cap example.
  - Search is one tool inside each persona's full workspace—never the whole app.
- **D4.3 — Live Stress Test (What-if): Exact Math Presets + Live Custom LLM Scenario:**
  - 2 structured exact-math presets (`WadiGrid Outage: 4h / 9h / 24h` + `PDPL/SAMA Data Residency Sweep`) computed deterministically from contract terms.
  - **Plus** a live custom What-if input powered by our server-side LLM that scans all contracts and returns affected contracts, exact quoted clauses, and silent contracts (never inventing fake SAR numbers).
- **D4.4 — 16 Bilingual Contracts + Folded Ch 03:**
  - 16 rich, realistic Arabic+English contracts with: **1 unreadable scan** (excluded from totals with SAR materiality + flagged for manual review), **1 linked amendment** overriding a base clause, **1 Hijri-dated clause** (deterministic `umalqura` date math), and an offline extraction accuracy eval table.
  - Chapter 03 (Saudization / 2025 CR annual confirmation) is folded into **one contractual obligation row** inside the Bank contract (no standalone VMS screen).

### D5 — Unified Open 3-View Workspace (Single "Today")
- Each persona logs into a real, unguided workspace sharing one reactive state store (with a `"Reset Demo Data"` button) and an optional collapsible `"Guided Story Tour"` rail:
  1. **Portfolio & Time (Faisal / Khalid):** Time Scrubber with **Uncertainty Band** (narrows as Legal verifies) + coverage meter + Notice & Exit Readiness drawer.
  2. **Handover & Stress Test (Noura / Faisal / Khalid):** Signit/Drive import + live Day-0 Handover + Pending Link confirmation + Outage/PDPL/Custom What-if + Two-Readings toggle (propagating live to CFO as **Claimable — Contingent**, never booked cash) + Majed's interactive Teams card.
  3. **Clause Line-Up / "Show Me" (Noura / Faisal):** Live LLM search with editable field+value chips + deep-linked bilingual clause viewer + Pinned Watches + Board coverage export.

---

## 3. Mandatory Legal, Factual & Math Fixes (from Council R3)
- **SAMA vs. PDPL breach notice:** Bank cyber-incident notice = **4–12 hours** (SAMA CSF); keep **72 hours** strictly for PDPL/SDAIA.
- **No legal conclusions in UI copy:** Flag contractual mismatches & challenge risks routed to Legal/DPO; tie *"Arabic governs"* explicitly to the extracted **Precedence Clause** (e.g., Clause 18.2).
- **2025 Saudi CR Law:** Track **Annual CR electronic confirmation due** (CRs no longer expire as of April 3, 2025).
- **GTPL delay fines (doc only):** Royal Decree M/76 (effective Jan 2027, Art. 70): **6% supply / 15% services** (government contracts only).
- **Realistic SLA credit math (visible formula):** e.g., WadiGrid `SAR 100K/mo × 25% = SAR 25K`; Bank `SAR 500K/mo × 20% = SAR 100K` (never 95% of a month).
- **Honest renewal savings:** **SAR 252K price-hike avoided + 3-year lock-in prevented** (not "SAR 3.85M avoided").
- **In-Kingdom AI residency posture note** included in UI footer & product doc.
