# 24 — AI feasibility, round 2 (proposal v1)

Verdict: v1 is a better product than v0. As written it is about **75 hours of work against roughly 36 available**. It is feasible only if everything is computed from one spec on day 1 and you cut in the order given below. v1 dropped the full RTL UI and went from 40 contracts to 22, which removes my two biggest round-1 risks. It adds new ones.

## Additions: cost and risk

| Addition | Hours | AI risk | Engineering risk / how to build it |
|---|---|---|---|
| **Time scrubber** | 5 | None (deterministic) | Medium. Each commitment = {value, cycle, cancel_by, renewal_term, escalator}. At date t, add up decidable vs locked. Auto-renew cycles and Hijri terms make the date maths fiddly; write 6 unit tests. Build the numbers first and animate last, because animation is a time sink. |
| **Event what-if** | 5 | Low | Low, **if events are a fixed list (3)**. Traverse event → vendor → declared links → customer promises → penalty or service-credit clauses. Free-form "what if X" is aspirational, so don't offer it. SAR exposure = a stated formula (credit % × monthly fee × months), shown as "estimate". |
| **PDPL event** | 1.5 | Medium (legal, not ML) | Trivial as another event over `processes_personal_data` + `data_location`. But PDPL allows transfers abroad under conditions (SDAIA transfer rules), so say "outside KSA / unknown → review", never "non-compliant". |
| **Free question → clause line-up** | 7 | Medium | Live path: Gemini with a JSON schema → `{contract_type[], field, op, value, currency}`, checked with zod against the field list, then a deterministic filter. The line-up uses quotes **already stored** per field, so no retrieval is needed. Diff highlighting = deterministic comparison of the normalized values. Show the parsed filter as **editable chips** so a mis-parse is visible and fixable. **Question can't be mapped** (no matching field): fall back to plain keyword search over clause chunks in the browser (MiniSearch), labelled "text match, not an extracted field: unverified". Offer "extract this field across 22 contracts" as a queued job; never run 22 live calls on a free key. Caps written as formulas, or in another currency, go to a visible **"can't compare"** group, never dropped. |
| **Ambiguous clause, two readings, propagates** | 3 (or 8+ if retrofitted) | Low, because it is planted | **Highest engineering risk if it comes late.** All results (SAR totals, exposure, cards) must be *derived* selectors over one store, so that changing a reading recomputes everything. Decide this in hour 1. The two readings are written by hand. |
| **AR/EN mismatch check** | 3 | Medium | **Pre-computed, not live.** Extract each language version separately (2x cost), normalize in code (numerals, Hijri→Gregorian, SAR in words), then compare numbers, notice days and caps. Number mismatches are reliable. Meaning mismatches are not, so leave them out. Plant 3. |
| **4th persona (owner)** | 3.5 | Low | Plain-language commitment text is generated at **build time**. Done / Need help / Not mine are just state changes. Half a day is realistic only if it reuses the commitment card component. |
| **Cancel → notice + mock "sent via Signit"** | 4.5 | Low | Template fill (bilingual, values taken from the contract's notice clause) 2h, mocked send + delivery receipt 1.5h, timeline update 1h. **Label it "simulated".** Edge case worth showing: when the notice clause requires courier or registered mail to a named address, e-delivery may not count. The notice should say so ("legal check: delivery method"). |
| **Cross-persona state** | 2.5 | None | Zustand persist → localStorage, with a **schema-version key** so old state on an evaluator's browser is wiped after a redeploy. Add a visible "Reset demo" button and client-only rendering (avoids Next.js hydration mismatch). Load demo state on first visit so the owner screen isn't empty. |

Base layer still needed: data generation 9, extraction run + tiers + eval table 5, shell + persona switcher + depth ladder + source panel 6, renewal desk 4, live upload 4, QA/deploy/replay recording 3, doc 7, video 1.5. **Total ≈ 75h.**

## 1. Hour-by-hour plan (≈12h per day, coding agents in parallel)

**Day 1: spec and spine**
- H0–1: write the single spec: field list, commitment schema, link map, 3 events, planted issues (ambiguity, 3 mismatches, scan, missing data, formula cap).
- H1–5: generate the 22 contracts (EN + AR) from the spec and render them as HTML; make 3 PDFs (one scanned). *Parallel agent:* shell, store with derived selectors, persona switcher, source panel.
- H5–8: run the real Gemini extraction on all contracts, then quote check, 2-run agreement, tiers, and the eval table against the spec.
- H8–12: renewal desk + depth ladder on real JSON, plus the reset button. **Gate: one chain works end to end.**

**Day 2: the thesis**
- H0–4: time scrubber (numbers, then motion).
- H4–7: event what-if (vendor fails, PDPL, new data rule).
- H7–11: free question → filter chips → line-up, with fallback and recorded replays.
- H11–12: ambiguity propagation (cheap only because of hour 1).

**Day 3: the rest and shipping**
- H0–2: mismatch flags + owner screen.
- H2–4: Cancel notice + mocked send.
- H4–5: live upload (replay if it is flaky).
- H5–7: fresh-browser QA, deploy, bring-your-own-key, check replay mode with no key.
- H7–11: doc.
- H11–12: video.

**Cut order if time slips:**
1. Live upload (keep a replayed extraction).
2. Mocked send and proof (keep the drafted notice).
3. Owner screen (shrink to an "assigned to" card in the CFO view).
4. Mismatches down to 1.
5. Scrubber animation (keep the numbers).
6. PDPL event.

**Never cut:** the click-to-source ladder, tiers, scrubber numbers, the question line-up with fallback, ambiguity propagation.

## 2. Feasible?

Yes, but only at about 40–45h of real work with agents, which means the cuts above are likely, not optional. **The minimum that must work end to end** is one chain: Bank X contract ← hosting vendor Y.
1. The renewal card shows the cost of doing nothing.
2. The scrubber shows it locking.
3. The "Y fails" event shows Bank X's promise uncovered, in SAR.
4. The lawyer picks a reading and the CFO number changes.
5. Every number opens the Arabic + English clause.
6. Plus one live question with a visible fallback.

## 3. Still aspirational but presented as real

- **The accuracy table is inflated.** Contracts written by an LLM from a clean spec are easier than real ones. Say so next to the number.
- **Promise→guarantee links**: the doc must say a person declares them, and at hundreds of contracts that is real work. Phase 2 = AI-suggested links that a person confirms.
- **Ambiguity detection**: planted. Real-world = "AI flags candidates, with low recall; lawyer decides".
- **"Uncovered promise in SAR"** is an estimate built on breach-duration assumptions. Show the formula.
- **PDPL posture**: contracts rarely state storage location (that lives in DPAs and sub-processor lists), and transfers abroad can be lawful.
- **"Sent via Signit with proof of delivery"**: mocked, and it may not satisfy the contract's notice clause.
- **"Dependency leverage"** is reversed: if 3 customer contracts rely on vendor Y, switching is costly, so *your* leverage is weaker. Show it as risk, not leverage.
- **Arabic quality**: Saudi evaluators will read the Arabic. LLM-written legal Arabic can read like a translation. Use standard Saudi contract phrasing (الطرف الأول، يلتزم، يُجدَّد تلقائياً) and have a native speaker check 3 contracts.
