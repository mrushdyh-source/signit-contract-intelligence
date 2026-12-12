# 30 — Hiring Panel Review, Round 3 (`story.html`)

**Panel:** Head of Product, AI Lead, Design Lead (Signit)  
**Target:** `story.html` ("The one story" — merging v1 simulation + v2 user-centered handover)  
**Verdict:** **MODIFY — Strong Shortlist / Borderline Top-3 (79/100 projected, up from ~73 in Round 2).** Not yet a lock for Winner.

---

## Executive Take

`story.html` makes a real leap in product maturity. Moving the entry point to the **post-signature handover (Day 0)**—where AI suggests promise→guarantee links and Legal verifies clauses at birth—solves Round 2's biggest hole ("who hand-links 2,000 contracts?"). Anchoring the entire arc on one Saudi managed-services chain (Al-Rimal Bank ← CloudPeak Hosting) with asymmetric SLA credit exposure (SAR 310K owed vs. SAR 95K recoverable), SAMA data residency, and an Arabic-governing 90-day notice trap shows genuine local empathy rather than a generic US CLM clone.

However, the merge **kept almost everything from both v1 and v2**. Six chapters and ~14 distinct mechanisms are hidden behind a smooth narrative. The thesis bloated from v1's sharp one-liner (*"simulate, not search"*) into a three-clause sentence covering handover, compliance tracking, and financial simulation. Worse, `story.html` is a **movie script, not an information architecture**: if built as six chapter screens, it will feel like a linear slide deck rather than an unguided, multi-persona product.

---

## Rubric Score vs. Round 2

| Criterion | R2 (v1) | R3 (`story.html`) | Delta | Panel Assessment |
|---|---:|---:|---:|---|
| **Problem & Product Thinking (30)** | 24 | **26** | +2 | **Gained:** Day-0 handover + AI-suggested links directly answer how the graph gets built; unclaimed vendor credits (SAR 95K) and CFO coverage ("not reconciled to ERP") show deep user empathy; honest user-cost section (verification tax, alert fatigue, surveillance anxiety) reads like a senior PM. **Lost:** Three-part thesis dilutes focus; Ch 03 (Saudization certificate expiry) leaks outside post-signature contract intelligence—quarterly Qiwa/MHRSD cert dates live in external portals, not inside signed PDFs. |
| **Solution Design & UX (35)** | 27 | **28** | +1 | **Gained:** Cohesive narrative thread—a Day-0 accepted SLA gap turns into a Month-4 SAR 215K loss and Month-32 negotiation leverage. Smart Cancel locking on customer dependencies is genuinely clever. **Lost:** No clear IA mapping 6 chapters onto one workspace; **dropped R2's uncertainty band inside the time scrubber** (a high-leverage AI-native UX pattern); Ch 06 still reuses the brief's own sample query ("liability cap < 4M") and drops the editable parsed-filter chips that prevent a ChatGPT-in-a-box feel. |
| **Functional Prototype (25, projected)** | 14 | **17** | +3 | **Gained:** Cutting live PDF upload, BYOK-as-default, custom what-if, and Majed-as-switcher-persona (D2, D4) materially improves build quality. **Lost:** 6 chapters still imply too many distinct UI surfaces (handover diff, Teams card, cert tracker, crisis calculator, two-readings toggle, time scrubber, smart cancel letter, board ledger, NL clause lineup). High risk of shipping thin screens or a rigid guided tour that breaks when an evaluator clicks freely. |
| **AI Integration (10)** | 8 | **8** | 0 | **Held:** Pre-extracted 15–18 contracts with answer key, AI-suggested edges, two-reading ambiguity, and explicit scan exclusion ("1 scan excluded") are credible. **Risk:** `story.html` stops mentioning v1's strongest AI craft—quote-in-source verification, two-run agreement, deterministic Hijri/date math, and the field-level accuracy table. Keep them front and center, and keep one live AI interaction (NL query → filter chips, replay-cached by default). |
| **Total (100)** | **~73** | **79** | **+6** | **Strong Shortlist / Borderline Top-3.** |

---

## Where This Ranks & What Moves It to Winner (88–92)

At **79/100**, this beats most candidates on Saudi domain realism and trust mechanics, putting it in **strong shortlist / borderline top-3**. To become an undeniable **Winner**:

1. **Collapse 6 chapters into 1 unified workspace with 3 open views (not a 6-step storyboard):**
   - **Portfolio & Time (CFO / Procurement):** Time scrubber with the **uncertainty band restored** (known locked SAR + uncertain band from unverified/unknown-date contracts that narrows as Legal verifies) + coverage meter + Renewal/Smart Cancel drawer.
   - **Contract Graph & Stress Test (Legal / Ops):** Day-0 Handover check (AI-suggested promise→guarantee link → confirm + Arabic/English diff) + Crisis preset ("CloudPeak 9h Outage": SAR 310K owed vs. SAR 95K recoverable + Two-Reading Force Majeure toggle propagating live to CFO numbers + interactive Majed Teams card).
   - **Clause Line-up / "Show Me" (Legal / CFO):** Command bar parsing NL queries into **editable filter chips** → side-by-side governing clauses + excluded-scan honesty + Board coverage export.
2. **Cut Chapter 03 (Saudization cert tracker) from the prototype.** Mention external vendor docs in one sentence under Phase 2 in the product doc; do not invent an off-contract cert-expiry workflow.
3. **Sharpen the thesis back to one spine:** *"From signature to renewal, contracts become a live commitment graph you can verify, stress-test, and act on—before silence costs you."*
4. **Fix the two regressions from Round 2:** Restore the scrubber's uncertainty band, and replace the Ch 06 sample query with a non-brief query (e.g., *"Which hosting vendors store personal data outside KSA or cap liability below 2× annual fees?"*).
5. **Confirm UI language:** Build the prototype UI in **English with Arabic governing clauses side-by-side** (per Round 1 consensus) so every panelist can evaluate seamlessly while inspecting authentic Arabic legal precision.
6. **Preserve the AI eval proof:** Include the answer-key accuracy table and deterministic date/Hijri calculation in both the prototype's trust/audit view and the 5-page doc.

---

## The 5 Decisions

- **D1. Smart Cancel button — APPROVE.**  
  Locking Cancel when customer contracts depend on the vendor and flagging invalid email notice when registered mail is required turns a risky authoring/e-signature edge case into pure post-signature intelligence. Keep Signit dispatch conditional on e-notice eligibility, clearly labelled simulated, and state in the doc that the product stops at the hand-off.

- **D2. Majed gets a Teams/email card instead of a switcher persona — APPROVE.**  
  Delivers non-lawyer accessibility and closes the Day-0 / credit-claim loop without bloating navigation into four personas. Make the card interactive ("Acknowledge / On it" updates commitment state in the main app) so it feels live rather than decorative.

- **D3. AI suggests promise→guarantee links, Legal confirms — APPROVE.**  
  Directly answers Round 2's fatal scalability objection. Matching typed commitments (outbound SLA / data residency ↔ inbound vendor SLA / storage) with one-click Legal confirmation is feasible with today's LLMs and grounds the Day-0 handover moment.

- **D4. Cut list (live PDF upload, BYOK-as-default, custom what-if) + 15–18 contracts — MODIFY.**  
  Approve every cut listed and the 15–18 contract cap (depth and planted traps beat volume). **Modify:** (a) also cut Chapter 03's Saudization certificate tracker to keep scope tight and purely contract-grounded, and (b) retain **one live AI feature** (Ch 06 NL query → editable filter chips) with silent replay cache as the zero-friction default so the AI rubric keeps full marks.

- **D5. One hero story across personas + ≥3 unguided flows — MODIFY.**  
  Approve the Al-Rimal Bank ← CloudPeak Hosting chain as the single demo spine—it proves cross-persona state better than disconnected examples. **Modify:** build the app **unguided-first** as a 3-view open workspace where evaluators can inspect any of the 15–18 contracts, with an optional collapsible "Walk the CloudPeak Story" rail rather than a locked 6-chapter wizard.
