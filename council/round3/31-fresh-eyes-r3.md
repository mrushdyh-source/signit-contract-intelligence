# Council Round 3 — Fresh-Eyes Cold Reader Review

**Artifact reviewed:** `story.html` (against `00-assignment-brief.md` only; no prior council or research files consulted)  
**Verdict:** **MODIFY** — Strong, domain-authentic hooks with three genuinely memorable UX moments, but currently reads as a 6-chapter linear screenplay rather than a unified, self-serve multi-persona product.  
**Projected Rubric Score:** **75 / 100** (evaluated as a pre-build design blueprint against the brief's grading weights)

---

## 1. What Confused Me in the First 2 Minutes

1. **Where is the actual product interface?** The brief's heaviest criterion (35%) is *Solution design & UX innovation* — specifically multi-persona coherence ("same data, different needs, without three separate products"). After reading `story.html`, I still cannot picture the home screen, navigation model, or shared workspace. It reads like six bespoke mini-demos stitched into a timeline rather than one coherent app.
2. **Post-signature vs. pre-signature logic gap in Chapter 01.** Catching a SAMA data-residency breach (Bahrain backups) *minutes after signing* and fixing it with "a phone call" feels off. Once signed, a vendor has no obligation to amend for free—and catching an obvious regulatory violation *after* execution makes Legal look negligent. The brief explicitly excludes e-signature and authoring. *(Fix: frame the gap as an inherited mismatch—CloudPeak was signed earlier, and the new Al-Rimal Bank contract just triggered the cross-contract conflict at handover.)*
3. **Guided 6-minute movie vs. unguided evaluator.** The demo script jumps across 32 months and four people (`0:00` → `5:10`). An evaluator opening a hosted URL alone will not follow a chronological screenplay; they will click around for 3–5 minutes. How do they experience the "clever" moments without a narrator?
4. **Where did the other 16 contracts go?** Chapters 01–05 zoom tightly into one two-contract chain, then Chapter 06 abruptly introduces "18 of 18 contracts read, 16 verified, 1 scan excluded." The brief emphasizes *portfolio-wide* intelligence ("across all contracts"). Right now the portfolio feels like an afterthought bolted onto the final chapter.
5. **The Saudization cameo (Chapter 03).** It is locally authentic, but as a standalone chapter ("20 seconds") wedged between onboarding and a major outage, it feels like an artifact of merging two earlier concepts rather than an organic part of the core workflow.
6. **Unexplained AI triage & SLA math.** In Chapter 01, AI extracts 12 obligations and Noura verifies 4 in 6 minutes—why 4? Are the other 8 high-confidence auto-accepted or left unverified? In Chapter 04, a 9-hour outage yields a SAR 95K credit on a SAR 1.2M/yr (SAR 100K/mo) hosting contract—95% of a monthly fee is unusually high for a 99.5% SLA unless the sample clause explicitly uses a steep credit table.

---

## 2. What I Would Remember a Day Later

Despite the structural gaps, three ideas genuinely stick—and would survive a hiring panel debrief:

1. **Two readings of an ambiguous clause → live CFO number update (Ch 04).** Legal picks Interpretation A vs. B on a vague Force Majeure clause, and the CFO's financial recovery figure moves in real time from 0 to SAR 95K, logging uncertainty as an accountable human decision rather than a hidden AI guess. This is the single best AI-native UX idea in the brief.
2. **Arabic governing text beats the English spreadsheet (Ch 01 → Ch 05).** Pairing a bilingual notice trap (60 days English vs. 90 days Arabic governing text) with a **time scrubber** showing SAR 3.85M falling into "Locked-in" 30 days earlier than the team's spreadsheet expects is sharp, memorable, and uniquely tailored to a Riyadh, Arabic-first company.
3. **Dependency-locked Smart Cancel + registered-mail guardrail (Ch 05).** Refusing to let Procurement cancel a vendor because three customer contracts depend on it—and warning that email notice is legally invalid—shows real operational and legal empathy.
4. **Honest completeness framing (Ch 06).** Showing "18/18 read, 16 human-verified, 1 scan excluded, not reconciled to ERP" signals senior PM judgment.

---

## 3. Rubric Breakdown (75 / 100)

| Criterion (Weight) | Score | Assessment |
|---|---:|---|
| **1. Problem decomposition & product thinking (30%)** | **25 / 30** | Sharp thesis ("price of silence") and genuine Saudi/enterprise nuance (SAMA, Arabic governing text, registered mail, unclaimed credits). Loses points for the Day-0 post-signing logic hiccup and slight feature-creep from merging two concepts (Ch 03 cameo). |
| **2. Solution design & UX innovation (35%)** | **26 / 35** | Three legitimately clever interaction patterns and strong uncertainty/coverage framing. Loses 9 points because the **unified information architecture** is missing, confidence triage ("4 of 12 verified") is unspecified, and the 1 excluded scan has no clear user action. |
| **3. Functional prototype readiness (25%)** | **17 / 25** | Realistic 15–18 contract dataset with planted traps is smart. Loses 8 points for build-feasibility sprawl (~11 distinct UI modules across 6 chapters) and over-reliance on a linear 6-minute script instead of self-serve flows. |
| **4. AI integration (10%)** | **7 / 10** | Natural, non-gimmicky AI roles (clause grounding, bilingual diff, link suggestion, ambiguity detection, side-by-side query). Loses 3 points for having no plan for even one lightweight live AI capability (a stated bonus) and no sketched failure-mode mechanics. |

---

## 4. The 5 Decisions

- **D1 (Smart Cancel button): MODIFY.** Keep the dependency lock ("3 customer contracts depend on CloudPeak — negotiate, don't cancel") and the notice-method warning ("registered mail required; email invalid") plus a pre-filled notice draft. **Cut the "Signit send when e-notice is allowed" path**—the brief explicitly excludes e-signatures, and a simulated Signit dispatch button feels like shoehorning the employer's existing product into a post-signature intelligence tool.
- **D2 (Majed as Teams/email card, not in persona switcher): APPROVE.** Clean, realistic product call. Operational owners do not live in CLM tools. Keeping the switcher to the brief's 3 core personas (Legal, Procurement, Executive) while showing an interactive Teams-card preview that updates live app state avoids UI bloat and closes the execution loop.
- **D3 (AI suggests promise→guarantee links, Legal confirms): APPROVE.** The exact right human-in-the-loop boundary. Make at least one suggested link interactive (Pending → Confirm/Reject) in the prototype so evaluators experience the trust mechanic rather than seeing only pre-confirmed history.
- **D4 (Cut list + 15–18 contracts): MODIFY.** Approve cutting live PDF upload, BYOK-as-default, and free-form custom what-if, and approve the 15–18 contract dataset. **Modify:** Make the outage what-if interactive via structured controls (e.g., outage duration toggle: 4h / 9h / 24h, plus a second pre-wired scenario) so it feels like a real simulator, and support flexible deterministic/keyword querying over all 18 contracts in Ch 06 so evaluators can test beyond one canned prompt.
- **D5 (One hero story across personas + ≥3 unguided flows): MODIFY.** Keep Al-Rimal Bank ← CloudPeak as the hero thread, **but invert the default UX from a 6-chapter movie into a unified, self-serve portfolio workspace** with 3–4 clear top-level flows (Handover & Links, Crisis / Two-Readings, Renewal Scrubber, Portfolio Query & Coverage) sharing live state, plus an optional "Guided Tour" pill. Fold Ch 03 (Saudization) into the obligation feed as a realistic record rather than a standalone demo beat.

---

## 5. Highest-Leverage Changes Before Building

1. **Define one shared UI skeleton** before coding—show how Legal, Procurement, and CFO view the same 18-contract state without three separate apps.
2. **Fix the Ch 01 timeline:** CloudPeak was signed *before* Al-Rimal Bank; signing the Bank contract is what surfaces the cross-contract mismatch on Day 0.
3. **Make the 4-of-12 verification rule explicit** (e.g., 8 high-confidence auto-extracted, 4 low-confidence/conflicting flagged for Legal sign-off) and align the SAR 95K credit with a realistic tiered SLA clause.
