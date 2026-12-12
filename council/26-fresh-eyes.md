# 26 — Fresh-eyes review (cold read of 00-brief + 02-proposal-v1 only)

## 1. Scores

| Criterion | Score | Why |
|---|---|---|
| Problem decomposition (30) | **22** | The thesis line is strong and it reframes the problem: the pain is decisions you lose by doing nothing, not missing search. "Cost of doing nothing" and "decidable vs locked-in SAR" go after the real pain (money lost through inaction), not the symptom (no dashboard). Trade-offs are stated (signature capture cut, AP persona rejected with a reason). Lost points: the prioritization table and evidence are still marked "planned". Worse, the promise-to-guarantee edges are "declared, not inferred". Who declares them, and at what cost across thousands of contracts? That manual step carries the whole EVENT mode and the leverage story, and the plan never prices it. A sharp evaluator will find this hole. |
| Solution design & UX (35) | **27** | Real ideas. The time scrubber, the clause line-up in place of a chat answer, two readings of an ambiguous clause that flow into the CFO numbers, the Arabic/English mismatch check, and "unknown — affects N decisions" are all AI-native and fit the domain. The depth ladder gives multi-persona coherence on paper. Lost points: count the surfaces. That is 4 personas, 2 simulation modes, 2 preset events, a notice drafter, an owner task screen, live upload, a mismatch check and scanned-doc handling. It is close to the "feature list" the brief warns about. Each piece is good, but together they water down the one move. |
| Functional prototype (25) | **15** | Judged on feasibility, because nothing is built yet. Here is what 3 days must hold: 20-25 deep bilingual contracts with planted issues and Hijri dates, a real extraction pipeline with an accuracy table, cross-persona state, live upload, BYOK plus a replay cache, and a Signit send flow. A shallow version of each is the likely result. Polish is scored here, and polish is what this scope gives up. |
| AI integration (10) | **9** | Strong: quote-exists verification, agreement between two runs, Hijri converted by code rather than the model, an accuracy table against an answer key, and the build process documented. Only risk: the live demo depends on the evaluator bringing a key. |
| **Total** | **73 / 100** | |

## 2. Ten-second impression
**Remember:** "Drag time forward and watch money go from decidable to locked in." Plus the Arabic/English mismatch flag, the one thing no Western CLM demo would have.
**Forget:** the 4th persona, the PDPL event, the Cancel/Signit loop, the "% human-verified" tile. They blur into "and it also does...".

## 3. Clever vs forced
**Cleverest:** the TIME scrubber. It turns a renewal calendar, the most boring artifact in CLM, into a felt loss: cards vanish as their windows close and the SAR total moves from decidable to locked in. Runner-up: the lawyer picks one of two readings and the CFO's number changes live. That is the best trust mechanic in the plan, and it should be on screen in the first 60 seconds.
**Most forced:** the **Cancel button that drafts a bilingual notice and sends it via Signit**. It reads as a pitch for the hiring company's own product, and it moves toward authoring, which the brief rules out by name. Calling it "closing the loop" will not stop an evaluator from noticing. Runner-up: the Commitment-owner persona. It is a task inbox dressed up as a persona.

## 4. Sharp angle or too much?
The angle is sharp, and the scope is not yet. What I would cut:
- **4th persona.** Keep "assign owner" as a single state change that shows up in the CFO view. No separate screen.
- **Sending through Signit.** At most, show "Draft notice" as a stub. Never say "sends for signature."
- **The PDPL event.** One EVENT ("vendor fails") is enough to prove the mode. Mention PDPL in the doc.
- **Contract count.** Go to 12-15 truly deep contracts, not 20-25 half-deep ones.
- **BYOK/live upload as a headline.** Keep one live call (the free question). Pre-extract the rest and say so honestly.

## 5. Likely to be misread
- **"Simulate."** TIME mode is a forward projection, not a simulation. An evaluator may call this overselling. "If we do nothing" is clearer than the label.
- **"Not a library you search"** can read as rejecting the brief's "queryable" requirement. Say "search is the floor, not the product."
- **"Promise→guarantee links," "edges," "graph."** Jargon to an evaluator. Show one chain in plain words: "Bank X's uptime promise depends on Hosting Y's SLA."
- **"Depth ladder," "rung."** These terms are fine internally. In the doc, show one picture and do not name it.
- **"Governing language," "3 confidence tiers."** The tiers have no names. Name them (e.g. Verified / Checked / Needs review) or they will read as vague.
- **"Blind control," "replay cache," "the real pipeline."** Meaningless to an outsider. Cut them or define them.

## 6. Verdict
Final round: **likely, ~65% confidence.** The thesis and two of the interactions are well above the usual dashboard/chat/table submissions, and the Saudi bilingual detail shows real domain empathy. The risk is execution, not ideas. If the prototype ships 4 personas at 70% polish, it drops to "ambitious but thin." If it ships the scrubber, the clause line-up and the two-readings propagation at 95% polish on 12-15 rich contracts, it is a strong yes (~80%).
