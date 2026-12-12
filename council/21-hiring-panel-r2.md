# 21 — Hiring panel, round 2 (plan v1)

Judged on what v1 is now, not on whether it followed round 1.

**Short version:** the thesis is now sharp ("simulate, not search"). The time scrubber is the first interaction in this plan that would make us stop. But the scope grew back: 4 personas, 2 simulation modes, about 7 trust mechanics, a Cancel flow and live upload. The plan is better, and it is still too big for 3 days.

## 1. Scores

| Line | v0 | v1 | Why |
|---|---|---|---|
| Problem (30) | 21 | **24** (+3) | Declaring the links between contracts by hand rather than inferring them is honest about what is feasible. The planned prioritization and feasibility tables are the right ones. Still lost: **who declares the edges?** A firm with 2,000 contracts won't hand-link them, and the whole thesis rests on edges. The doc must answer this. The evidence numbers are "planned": quote the exact figures and sources, or leave them out. |
| Solution design (35) | 19 | **27** (+8) | The time scrubber is new in this category: SAR moving from "decidable" to "locked in". Showing two readings and propagating the lawyer's choice is AI-native trust done properly. The Arabic/English mismatch check is distinctive. Lost: the depth ladder is drill-down with a name. Breadth is creeping back, and the evaluator may never reach the best part. |
| Prototype (25) | 14 | **14** (0) | Projected. Scope went up as fast as the design improved: cross-persona state, 2 modes, Cancel with delivery proof, an answer key for 20-25 contracts, live upload, live question, bring-your-own-key. If all of it ships, this is a 20. More likely half of it ships, and it ships thin. |
| AI (10) | 7 | **8** (+1) | An accuracy table against an answer key is rare and earns credit. Verifying that each quote exists in the source, plus agreement between two extraction runs, is credible. Documenting AI used in the build is a bonus. Lost: evaluators won't bring their own key, so the replay cache must be the silent default. |
| **Total** | ~63 | **~73** | Shortlist territory, not yet top 3. |

## 2. Additions

| Addition | Call | Note |
|---|---|---|
| Simulate: TIME | **STRENGTHENS** | The hero. Make it honest: unknown notice dates should widen a band, not drop out of the numbers. |
| Simulate: EVENT | **STRENGTHENS** if limited to 2 presets (vendor fails, PDPL). Building your own event **DILUTES**. | |
| Free question → clause line-up | **STRENGTHENS** the output, **NEUTRAL** as an entry point | Its sample query is still the brief's own example. Change it. |
| PDPL event | **STRENGTHENS** as a preset of EVENT mode | Never state a legal conclusion. Show "stores personal data outside KSA per clause 9.2 → for DPO review", and show "contract silent" as unknown. Silence is the real finding. |
| 4th persona, Commitment owner | **NEUTRAL, leaning DILUTES** | The screen is good; calling it a persona is not. Keep it out of the switcher and show it as what the owner *receives* after "assign" (a phone-sized card). Same value, half the evaluator attention. |
| Cancel → notice via Signit | **DILUTES if framed as a feature; NEUTRAL if framed as below** | One button touches both things the brief excludes: authoring and e-signature. Present it safely: (a) the notice is *not authored*. Every field comes from the contract's own notice clause (method, address, language, deadline), and that is the intelligence: notices served the wrong way are a real trap. (b) Build no signing UI. Show it as one timeline event, "handed to Signit, delivered". (c) 10 seconds in the demo, never the climax. (d) One line in the doc: "we deliberately stop at the hand-off". |
| Depth ladder | **NEUTRAL** | A good principle with zero novelty. Don't sell it as innovation. |
| Cross-persona state | **STRENGTHENS** | This is what proves "one product, not three". Cap it at the 3 propagations listed, one client-side store, and a visible "reset demo" button. |

## 3. Scope: still not sharp enough

Cut now:
- **Live PDF upload.** It is the most fragile and most generic demo item. Show it as a recorded replay; the accuracy table already proves the pipeline.
- **Custom what-if events.** Keep 2 presets only.
- **Owner as a persona.** Make it a card (see above).
- **Proof of delivery detail** in Cancel.
- **Contracts down to 15-18.** Every contract costs an answer-key entry and planted links; depth beats count.

Rule for day 3: anything not on the single demo path (§5.1) is static or gone.

## 4. Does the free question bring back ChatGPT-in-a-box?

It doesn't have to. It does if it looks like a text box with an answer under it. To avoid that:
- It is a **command bar inside the graph**, not a landing page and not the first demo screen.
- **No thread, no prose answer.** The question is parsed into **visible, editable chips**: `type: hosting` · `liability cap < SAR 4M` · `governing: Arabic`. The user sees exactly what the AI understood and can fix it. That is the trust story.
- The output is the line-up of verbatim clauses, with differences highlighted and an **"undecidable" row** (cap missing, scanned, ambiguous).
- Actions on the result are "Run in simulation" and "Pin as watch". Not "ask a follow-up".
- An unanswerable question gets an honest "these contracts don't say", not a made-up summary.

## 5. Top 3 changes

1. **One demo path through all personas, about 4 minutes.**
   - CFO scrubs time and sees SAR locking in.
   - CFO runs vendor-fails and sees customer promises left uncovered.
   - Legal resolves the ambiguous clause, and the CFO number changes live.
   - Procurement cancels, and the owner gets a card.

   Build that path to production polish. Everything else is secondary.
2. **Answer "who builds the edges".** The AI *suggests* promise→guarantee links by matching typed commitments (outbound SLA ↔ inbound SLA for the same service; outbound data residency ↔ the vendor's storage clause), and a human confirms. Put one "suggested link: confirm?" card in the demo and one paragraph in the doc. Without this, the thesis looks like it only works on hand-built data.
3. **Put uncertainty inside the simulation.** The scrubber shows a band (known locked SAR plus up to X SAR from contracts with unknown dates or low confidence). The band narrows as legal verifies. That links the trust layer to the hero interaction, and it is the "oh, that's clever" moment the brief asks for.
