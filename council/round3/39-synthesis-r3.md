# 39 — Council Round 3 Synthesis (`story.html`)

**Reviewed artifact:** `story.html` ("The one story" — merging v1 simulation + v2 user-centered handover)  
**Panel:** 7 seats (`30-hiring-panel`, `31-fresh-eyes`, `32-novelty`, `33-real-users`, `34-ai-build`, `35-devils-advocate`, `36-saudi-legal`)  
**Overall Verdict:** **MODIFY** (unanimous **7/7 MODIFY** — 0 Approve, 0 Reject)  
**Projected Score Range:** **68–81 / 100** (core rubric range **75–79 / 100**, up modestly from Round 2's **~73 / 100**).

---

## 1. Executive Summary

Merging v1 (simulation) and v2 (user-centered handover) solved Round 2's biggest product flaw: **Day-0 handover + AI-suggested promise→guarantee links** directly answers *"who builds the contract graph at 2,000 contracts?"* and anchors the product in a recognizably Saudi enterprise chain (bank customer ← hosting vendor).

However, **the merge kept almost everything from both versions** (~15 mechanisms across 6 chapters) and wrapped them in a **32-month chronological screenplay** on a single vendor contract. That created three structural problems that keep the score stuck in the mid-to-high 70s instead of Winner territory (88–92):

1. **No unified workspace IA + a temporal paradox:** `story.html` puts Day 0 signing (Ch 01), Month 4 outage (Ch 04), and Month 32 renewal (Ch 05) on the same contract. An unguided evaluator clicking freely will either hit broken dates or feel trapped in a linear slide deck.
2. **Scope creep & diluted thesis:** Five of six merge rows kept *both* v1 and v2, turning v1's sharp spine into a three-clause tagline and adding an off-contract VMS cameo (Ch 03 Saudization certificate tracker).
3. **Avoidable credibility traps:** Two fictional company names collide with real businesses, SLA credit and renewal SAR numbers look invented, five Saudi legal claims are overstated or miss 2025–2026 law changes, and two Round 2 strengths (the scrubber's uncertainty band and editable parsed-filter chips) quietly disappeared.

**Bottom line:** The underlying concepts are Winner-caliber. Fix the structure (one real "Today", 3 open views), fix the legal/math/name errors, and cut the bloat before writing code.

---

## 2. Scores: Round 2 vs. Round 3

| Seat | Round 2 (v1) | Round 3 (`story.html`) | Delta | Verdict & Core Driver |
|---|---:|---:|---:|---|
| **30 — Hiring Panel** | ~73 / 100 | **79 / 100** | **+6** | **MODIFY** — Strong Shortlist / borderline Top-3. Day-0 links & Saudi empathy gained +6; 6-chapter sprawl, Ch 03, and dropped uncertainty band block Winner tier. |
| **31 — Fresh Eyes (Cold Reader)** | 73 / 100 | **75 / 100** | **+2** | **MODIFY** — Loved 3 sticky UX moments; penalized missing unified IA, Ch 01 post-signing Bahrain logic, and Ch 03 cameo. |
| **32 — Novelty & Copy** | — | **81 / 100** | — | **MODIFY** — 3 genuinely new CLM patterns; penalized 2 live company name collisions (`CloudPeak`, `Asdaa`) and brief-echoed Ch 06 query. |
| **35 — Devil's Advocate** | ~73 / 100 | **68 / 100** | **-5** | **MODIFY** — Penalized the 32-month temporal paradox, 15-feature v1+v2 bloat, and broken SAR math (95% monthly SLA credit; double-counted SAR 3.85M). |
| **33 — Real Users** | — | *Qualitative* | — | **MODIFY** — Flagged 5 trust traps (disputed CFO figures, hard-locked Cancel forcing rollover, post-signature Bahrain naivety, missing provenance/materiality). |
| **34 — AI Feasibility & Build** | — | *Qualitative* | — | **MODIFY** — Effort dropped from ~75h → **~53h** (44.5h build + 8.5h QA/doc), but temporal paradox must be fixed in Hour 1 and LLM-vs-code boundaries enforced. |
| **36 — Saudi Legal & Compliance** | — | *Qualitative* | — | **MODIFY** — Authentic scenario, but 5 overstated/dated legal claims (SAMA 72h breach notice, 2025 CR law, GTPL M/76, legal conclusions in UI). |

---

## 3. Fresh-Eyes Bias Check

**Result: PASSED — with a mild familiarity warning.**

Seat 31 (`31-fresh-eyes-r3.md`) read *only* `story.html` and `00-assignment-brief.md` with zero access to Rounds 1–2 or the UCD study. It scored `story.html` at **75 / 100** — 4 points below the Hiring Panel's **79 / 100** (compared to a 0-point gap in Round 2: 73 vs. 73). That 4-point spread suggests returning panelists gave slightly more credit for seeing their Round 2 feedback addressed, while a cold evaluator felt the missing UI architecture more sharply.

More importantly, the cold reader **independently confirmed both the strengths and the defects**:
- **Independently praised the exact 3 hero moments:** (1) Two Readings mutating the CFO's exposure live, (2) Arabic governing text exposing the 30-day spreadsheet trap on the Time Scrubber, and (3) Dependency-aware Smart Cancel + honest coverage framing.
- **Independently caught the exact structural flaws:** missing unified workspace IA, Ch 01 post-signature Bahrain naivety, Ch 03 feeling like a bolted-on cameo, missing portfolio visibility until Ch 06, and unrealistic SAR 95K/100K monthly SLA credit math.

---

## 4. Where All 7 Seats Agree

1. **Unanimous MODIFY before building:** The product thinking leaped forward, but `story.html` is a linear demo script, not yet a buildable multi-persona IA.
2. **D2 (Majed as interactive Teams/email card, not a 4th switcher persona) — 7/7 APPROVE.** Keeps navigation to the brief's 3 core personas, matches real IT behavior, saves 2–3h, and closes the execution loop when clicking the card updates live app state.
3. **D3 (AI suggests promise→guarantee links, human confirms) — 7/7 approve the core pattern.** Directly solves Round 2's fatal scalability hole; at least one link must be interactive (`Pending → Confirm/Reject`) in the prototype.
4. **D4 core cuts (live PDF upload, BYOK-as-default, free-form custom what-if) + 15–18 deep contracts — 7/7 agree.** Depth, bilingual accuracy, and planted traps beat fragile volume.
5. **D5 (Invert the 6-chapter movie into an unguided-first workspace) — 7/7 MODIFY.** Keep the Bank ← Hosting hero chain as the narrative spine, but open on a unified self-serve workspace over all 15–18 contracts with an optional collapsible guided rail.
6. **Protect the 3 genuinely novel interactions:** (a) Time Scrubber + Arabic/English 90d-vs-60d trap, (b) Two-Readings legal toggle updating CFO exposure, (c) Day-0 back-to-back check + dependency-aware notice guard.
7. **Replace Ch 06's sample query (`liability cap < 4M`):** Too close to the brief's own `$1M` example; swap to a KSA data-residency (PDPL/SAMA) or AR/EN notice-mismatch sweep.

---

## 5. Where Seats Disagree (and Who Is Right)

### Disagreement 1: Smart Cancel (D1) — Hard Lock vs. Protective Override, and Keep vs. Cut "Signit Send"
- **Positions:** Hiring Panel (30), AI Build (34), and Saudi Legal (36) approve locking Cancel on dependent vendors and keeping a conditional, simulated Signit e-send (36 softens the copy). Fresh-Eyes (31) and Devil's Advocate (35) want to **cut Signit e-send** (and 35 cuts letter drafting) because it pokes the brief's excluded e-signature/authoring boundary and isn't even usable on the hero contract. Real Users (33) argues **hard-locking Cancel is a domain error**: in real procurement, you *must* serve a protective registered-mail non-renewal notice before Day -90 precisely to stop auto-renewal (+7% for 3 years) while negotiating.
- **Who is right:** **Real Users (33) + Fresh-Eyes/Devil's Advocate (31/35) + Saudi Legal (36).**
- **Reasoning:** Real Users caught a genuine procurement trap—disabling Cancel forces auto-renewal. Replace the hard lock with a **loud dependency warning + an explicit "Prepare protective non-renewal notice (negotiating)" override**. And cut the simulated Signit e-send button: stopping cleanly at the structured notice-readiness check and Legal-review draft pack eliminates any "shoehorning e-signature" objection without losing the registered-mail catch.

### Disagreement 2: Two Readings Live-Updating the CFO's Number (Ch 04)
- **Positions:** Hiring Panel (30), Fresh-Eyes (31), and Novelty (32) call Noura's click moving Faisal's figure from `0 → 95K` the #1 AI-native UX moment. Real Users (33) warns that flipping Faisal's booked total as if recovered creates an audit error (an ambiguous clause is a *disputed contingent claim*, not cash) and makes Noura refuse to click.
- **Who is right:** **Real Users (33) refines the UX without losing the magic.**
- **Reasoning:** Keep the live cross-persona propagation, but fix the financial status label: before Legal chooses, CFO sees `Disputed / Uncertain: SAR 0–[X]K`; when Noura selects Reading B, CFO's figure updates live to `Claimable (Contingent — Legal position: Reading B, pending vendor agreement): SAR [X]K`, never booked cash. Both the "oh, that's clever" moment and real CFO/Legal trust survive.

### Disagreement 3: Chapter 03 (Saudization / Vendor Compliance Docs)
- **Positions:** Hiring Panel (30) and Devil's Advocate (35) say **cut Ch 03** from the prototype—quarterly Qiwa/MHRSD cert dates live outside signed PDFs, creating a VMS category leak. Fresh-Eyes (31), Novelty (32), AI Build (34), and Saudi Legal (36) see local Saudi value if kept tiny (1 pre-populated alert/row, no upload vault).
- **Who is right:** **Fold into a single obligation row (30 + 35 + 31).**
- **Reasoning:** Cut Chapter 03 as a standalone flow/screen. Keep **one pre-populated contractual obligation row** inside the Bank contract (tracking the subcontractor's 3-month Nitaqat cert + Annual CR confirmation, explicitly sourced from the vendor's onboarding compliance pack). That costs ~0.5h, keeps the 2025–2026 Saudi domain signal, and eliminates the "bolted-on cameo" bloat.

### Disagreement 4: Solving the Temporal Paradox (Day 0 vs. Month 4 vs. Month 32)
- **Positions:** AI Build (34) suggests anchoring at Month 32 and adding either a newly signed contract or an explicit "Replay Day-0 Handover" mode. Devil's Advocate (35) and Fresh-Eyes (31) argue for **one single real "Today"** across the entire app, splitting the traps across two contracts.
- **Who is right:** **Devil's Advocate (35) + Fresh-Eyes (31).**
- **Reasoning:** A "Replay Day-0" toggle still feels like a scripted demo. Anchoring the entire app at **one single "Today"** solves *four* problems at once:
  1. The existing hosting vendor (signed 32 months ago) sits at **41 days before its Arabic 90-day renewal cutoff**, with a **recent** outage credit dispute (last month, not 28 months ago—fixing Real Users' objection).
  2. The **newly signed Bank contract (or SAMA-regulated addendum) signed Today** triggers live **Day-0 Handover**, exposing the *inherited* mismatch with the already-signed hosting vendor (fixing Fresh-Eyes' & Real Users' objection that catching Bahrain backups after signing the vendor looked naive).
  3. Zero time-travel; every view shares one consistent date and state store.

### Disagreement 5: Who Confirms AI-Suggested Links (D3)
- **Positions:** Six seats approve Legal confirming links (with AI Build 34 clarifying it is deterministic matching on extracted typed commitments + service metadata). Real Users (33) warns that routing all 180 vendors through a 3-person Legal team creates a bottleneck.
- **Who is right:** **Both — Legal confirms in the prototype (regulated bank link), tiered routing in the doc.**
- **Reasoning:** For the SAMA-regulated Bank ← Hosting hero chain, Legal *must* confirm for compliance defensibility (36). In the 5-page product doc, explicitly specify tiered routing (Ops/Procurement confirm routine operational links; Legal confirms regulated or high-value gaps).

### Disagreement 6: Live AI Query in Ch 06 (D4)
- **Positions:** Hiring Panel (30) and Fresh-Eyes (31) want one lightweight live AI capability (NL query → editable filter chips) to secure full AI rubric marks. AI Build (34) recommends a silent replay cache as default + client-side MiniSearch fallback, making the live serverless LLM endpoint the #1 cut-list item if hours compress.
- **Who is right:** **Silent replay cache as default + editable parsed-filter chips + MiniSearch live fallback (30 + 34).** Zero API-key friction, works incognito, handles unscripted evaluator typing, and never degrades into ChatGPT-in-a-box.

---

## 6. Must-Fix List (Before Building or Writing Data)

### A. Company Name Collisions (Seat 32)
| Current Name in `story.html` | Issue | Replace With |
|---|---|---|
| **CloudPeak Hosting** | Collides with active `cloudpeakitsolutions.com`, `cloudpeak.cloud`, `cloudpeak.tech` | **WadiGrid Hosting** (or `NakhilCloud Hosting`) |
| **Asdaa / أصداء للخدمات المتكاملة** | Heavy MENA/KSA collision (`ASDA'A BCW`, `asdaa.sa`, `asdaadv.sa`, `asdaaest.com`) | **Sawari Managed Services / سواري للخدمات المدارة** (or `Awtad Managed Services`) |
| **Masraf Al-Rimal / مصرف الرمال** | Safe in KSA (minor Egyptian drainage-canal pun) | Keep as-is for Riyadh, or use **Masraf Al-Thumamah / مصرف الثمامة** |

### B. Saudi Legal & Regulatory Fixes (Seat 36)
1. **SAMA vs. PDPL breach notification:** Change the Bank contract's cyber-incident breach notice from **72 hours** (that is PDPL/SDAIA Art. 20) to **4–12 hours** (aligned with SAMA CSF critical incident windows). Keep 72 hours strictly for PDPL/SDAIA references.
2. **Strip legal conclusions from UI copy:**
   - Never say *"Violates SAMA"* → say *"Contractual mismatch: Bank Clause X requires KSA-only storage; WadiGrid Clause Y replicates backups to Bahrain — flag for Legal/DPO review (verify SAMA no-objection / PDPL SCCs)."*
   - Never say *"Email won't count"* → say *"Clause X requires registered mail/courier. Email notice risks being challenged as non-compliant (Saudi Law of Evidence Arts. 53–55 / ETL) — prepare physical notice and confirm with Legal."*
   - Tie *"Arabic governs"* explicitly to the extracted **Precedence Clause** (e.g., Clause 18.2), not a blanket commercial statute.
3. **2025 Saudi Commercial Register (CR) Law:** As of April 3, 2025, CRs **no longer expire**; they require an **Annual CR electronic confirmation** on the CR anniversary (90-day grace). Track *"Annual CR confirmation due"* (not *"CR expired"*).
4. **GTPL delay penalty citation:** Clarify that under Royal Decree M/76 (Sept 2026, effective Jan 2027, Art. 70), delay fines cap at **6% (supply)** and **15% (other/services)** (down from 20% under 2019 M/128), and apply only to government contracts in the portfolio, not the private bank contract.

### C. Financial, Math & Realism Fixes (Seats 31, 33, 35)
1. **Fix SLA credit math:** On a SAR 100K/mo hosting contract (SAR 1.2M/yr), claiming SAR 95K credit (95% of a month) for a 9-hour outage looks invented. Base credits on realistic monthly SLA tiers (e.g., WadiGrid SAR 100K/mo × 25% = **SAR 25K**; Bank SAR 500K/mo × 20% = **SAR 100K**, or explicitly separate Bank SLA credits from contractual liquidated damages) and show the exact formula (`outage hours → tier % × monthly fee`).
2. **Fix renewal impact math:** Stop claiming **"SAR 3.85M lock-in avoided"** when customer dependencies prevent cancelling WadiGrid. Report the real win honestly: **SAR 252K price-hike avoided + 3-year lock-in prevented**, with one realistic negotiation concession (e.g., waived +7% uplift, not also a free SLA upgrade).
3. **Fix Two-Readings financial label:** Show Reading B as **Claimable (Contingent — Legal position: Reading B, pending vendor agreement)**, never booked cash.
4. **Restore Round 2 trust & Saudi details:**
   - Restore the **uncertainty band inside the Time Scrubber** (narrows as Legal verifies).
   - Plant **1 Hijri-dated clause** (deterministic `umalqura` date math) and **1 linked amendment overriding a base clause**.
   - Show **SAR materiality** of unverified contracts and the 1 excluded scan, plus an actionable state on the excluded scan (*"Flagged for manual review / re-scan"*).
   - Make the **4-of-12 verification rule** explicit (e.g., 8 high-confidence auto-extracted, 4 low-confidence/conflicting flagged for Legal sign-off).
   - Add an explicit **in-Kingdom AI data residency** posture note in the doc/UI.

---

## 7. Final Recommendations on the 5 Deferred Decisions

- **D1 (Smart Cancel button): MODIFY**  
  Reframe as a **"Notice & Exit Readiness" gate**. It reads the governing notice clause (formula, Arabic/English precedence, delivery method) and checks downstream customer dependencies. Replace the hard lock with a **loud dependency warning** (*"3 customer contracts depend on this vendor — negotiate, don't cut service"*) plus an explicit **"Prepare protective non-renewal notice (negotiating)"** override so Procurement is never trapped into auto-renewal. Soften the notice-method warning to *"Clause X requires registered mail/courier; email notice risks being challenged — confirm with Legal."* Output a template-filled draft notice pack for Legal review, and **cut the simulated Signit e-send button** so the prototype stops cleanly at handoff.

- **D2 (Majed as Teams/email card, not in switcher): APPROVE**  
  Keep the persona switcher clean at the brief's 3 core personas (Legal, Procurement, CFO). Show Majed's obligation as an interactive Teams/email card preview that mutates live app state (`Pending → On it / Done`), distinguishes Day-1 setup tasks from event-triggered credit claims, stamps *"Verified by Legal"*, links one-click to the governing clause, and includes *"Not mine / Reassign"* and *"Escalate to Legal"*.

- **D3 (AI suggests promise→guarantee links, Legal confirms): MODIFY**  
  Keep the AI-suggested link + one-click Confirm/Reject interaction (with at least one *Pending* link interactive in the prototype). **Modify:** (1) build and document it honestly as **deterministic matching over LLM-extracted typed commitments + service/counterparty metadata** (not raw prose inference), and (2) specify **tiered governance** in the product doc (Ops/Procurement confirm routine operational links; Legal confirms regulated/high-value links like Bank ← Hosting).

- **D4 (Cut list + 15–18 contracts): MODIFY**  
  Approve cutting live PDF upload, BYOK-as-default, and free-form custom what-if, and lock the dataset at **16 deep bilingual contracts** (with 1 unreadable scan, 1 overriding amendment, 1 Hijri-dated clause, and an offline extraction eval table). **Modify:** (1) also **cut Chapter 03 as a standalone Saudi vendor-doc flow** (keep 1 pre-populated contractual obligation row citing Nitaqat 3-mo cert + Annual CR confirmation from the onboarding pack), and (2) include structured outage-duration controls (e.g., 4h/9h/24h) plus **editable parsed-filter chips** in Ch 06 backed by a silent replay cache and live MiniSearch fallback over all 16 contracts.

- **D5 (One hero story across personas + ≥3 unguided flows): MODIFY**  
  Keep the single hero dependency chain (**Masraf Al-Rimal ← WadiGrid Hosting**) as the unifying thread, **but invert the app from a 6-chapter 32-month screenplay into a unified, unguided-first 3-view workspace anchored at ONE single "Today"**:
  1. **Portfolio & Time (CFO / Procurement):** Time Scrubber with uncertainty band restored + coverage meter + Notice & Exit Readiness drawer (WadiGrid at Month 32, 41 days before Arabic cutoff).
  2. **Handover & Stress Test (Legal / Ops):** Live Day-0 Handover on a **newly signed Bank contract/addendum signed Today** (exposing the inherited mismatch with already-signed WadiGrid + pending AI link confirmation) + recent WadiGrid outage credit dispute + Two-Readings toggle propagating live to CFO's contingent claim + Majed's interactive Teams card.
  3. **Clause Line-Up / "Show Me" (Legal / CFO):** Command bar with editable parsed-filter chips (defaulting to a PDPL/SAMA or AR/EN sweep, not the brief's liability-cap example) + side-by-side clauses + excluded-scan materiality + Board coverage export.  
  Offer an optional, collapsible **"Walk the Hero Story"** rail—never a forced linear wizard.

---

## 8. Top 3 Changes to `story.html` Before Building

1. **Collapse the 6-chapter, 32-month screenplay into ONE single-"Today" 3-view workspace and sharpen the thesis back to one spine.** Anchor the entire app on one date: WadiGrid sits at Month 32 (41 days to Arabic cutoff, with a recent outage credit dispute), while a newly signed Bank contract/addendum triggers live Day-0 Handover today. Cut Ch 03 to one obligation row inside the Bank contract, and replace the three-clause tagline with one sharp spine (*"From signature to renewal, contracts become a live commitment graph you can verify, stress-test, and act on—before silence costs you."*).
2. **Fix all factual, legal, naming, and SAR-math errors before generating data.** Rename `CloudPeak` → `WadiGrid Hosting` and `Asdaa` → `Sawari Managed Services`; fix SAMA breach notice (`72h` → `4–12h`), 2025 CR law (`Annual CR confirmation`), GTPL citation (`6%/15%` under M/76), and strip legal conclusions from UI copy; base SLA credits on realistic monthly-fee tiers with a visible formula, report renewal savings honestly (`SAR 252K` hike avoided, not `SAR 3.85M`), and label Reading B as a contingent claim.
3. **Restore the dropped Round 2 trust & AI mechanics.** Put the **uncertainty band** back inside the Time Scrubber (narrowing as Legal verifies), replace the hard Cancel lock with a **dependency warning + protective non-renewal override** (cutting Signit e-send), replace Ch 06's brief-copied query with **editable parsed-filter chips** on a PDPL/SAMA or AR/EN sweep, and plant 1 **Hijri-dated clause**, 1 **overriding amendment**, explicit **4-of-12 confidence triage**, and **SAR materiality** for excluded scans.
