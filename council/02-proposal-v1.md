# Proposal v1 (after council round 1 + owner walkthrough of brief parts 1-5) — 2026-12-10

## What changed since v0
- v0 headline (obligation tracking + renewal cards + NL grid + verify queue + signature-time capture) is demoted to a base layer, because signit.sa already advertises obligations/renewal agents.
- Signature-time capture: CUT from the prototype (phase 2 mention only).
- Scope: 20-25 deep synthetic contracts (not 40); English UI with Arabic source clauses side by side (no full RTL UI).

## Thesis
"Contracts are a system you simulate, not a library you search."
Core object: Commitment (obligation / right / deadline / money; owner; source clause; governing language; verification state). Browse by counterparty (vendor/customer); commitment is the atom; a decision is the output. Edges between contracts = promise→guarantee links (declared, not inferred), e.g. "our SLA promise to Bank X relies on hosting vendor Y's SLA".

One core move, **Simulate**, two modes on the same graph:
- TIME — "If we do nothing": drag forward; SAR moves from "still decidable" to "locked in" as cancel-by dates pass; cards disappear when their window closes.
- EVENT — "What if": a vendor fails / a new data rule lands; see every triggered clause, uncovered customer promise (in SAR), and deadlines. Ready-made events include a PDPL data-residency check (which vendors store personal data outside KSA).

## Trust layer (AI-native UX)
- Every number links to its source clause (Arabic + English side by side); the governing language is marked.
- 3 confidence tiers, not percentages; set by quote-exists-in-source verification, agreement between two extraction runs, and rule checks.
- Arabic/English mismatch check (novel per the novelty review): flags where the two texts differ on numbers, notice days, caps or Hijri dates.
- Ambiguous clause shows TWO readings; the lawyer's choice propagates to every dependent result live.
- Missing data shows as "unknown — affects N decisions".
- Hijri dates converted by code, model only extracts the text.
- Scanned doc: AI says honestly it cannot read it with confidence and routes it to review.
- Legal owns the "verified" stamp.

## Progressive disclosure: "Depth ladder"
SAR number → commitment → clause → original PDF. Same ladder for all; each persona enters at a different rung.

## Personas and flows (4)
1. Procurement — Renewal desk: cost of doing nothing ("renews 3 yrs at +7% = SAR 1.26M"), dependency leverage ("3 customer contracts rely on this vendor"), and a **Cancel** button that drafts a bilingual non-renewal notice from a light template and sends it for signature via Signit, with proof of delivery. OWNER DECISION: KEEP, framed as "closing the loop" (an action on an existing contract, not authoring).
2. Legal — What-if + **free-question entry**: typing a question (e.g. "liability caps below SAR 4M in hosting contracts") produces a **clause line-up**: the actual clauses side by side across contracts with differences highlighted, not a chat answer. Covers "queryable" and "compare terms across similar contracts". Plus mismatch flags and the ambiguous clause.
3. CFO — Time scrubber: locked vs decidable SAR, concentration risk via the vendor-fails event, compliance posture via the PDPL event, "% human-verified"; tap an item to assign an owner.
4. **NEW light 4th persona — Commitment owner** (non-lawyer IT/facilities manager): one plain-language screen per assigned commitment ("Renew vendor's ISO certificate before 15 Jan or we breach the bank contract") with Done / Need help / Not mine. Closes the loop CFO → owner → legal → CFO; covers "accessible to non-lawyers". Cost target: half a day.

Scope rule used for personas: add only if same graph + strengthens thesis + ≤ half a day. DPO/compliance, Sales/account manager, Auditor → phase 2 in the doc. Accounts payable → rejected (needs invoice data from outside the contracts).

## State
Cross-persona state persists (assign in CFO view → appears for owner; lawyer's choice → updates CFO numbers; Cancel → updates the timeline). Persona switcher, no login.

## AI in the demo
Pre-extracted by the real pipeline for all contracts + accuracy table vs an answer key; live: one PDF upload + the free question; bring-your-own-key + replay cache; synthetic data only. Build-process AI (this council, incl. a blind control) documented in the doc as "how I used AI to build this".

## Sample company
Saudi managed IT + facilities services firm whose customers include government bodies and banks (promise→guarantee chains occur naturally). SAR, Hijri + Gregorian dates, planted issues.

## Doc fixes planned for criterion 1
Prioritization table (SAR at risk × frequency × AI-feasible today); evidence with numbers (WorldCC ~9% value leakage, Vertice 89% SaaS auto-renew); the AI feasibility table (works / human-in-loop / aspirational) included as-is.
