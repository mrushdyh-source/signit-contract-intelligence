# 11 — Hiring panel review (Head of Product + senior designer)

Reviewed: `01-proposal-under-review.md` against `00-assignment-brief.md`. We grade judgment, not effort.

**Short version:** one good idea (commitments that depend on each other across contracts) is buried under four ordinary ones. As it stands this is a 64. With the cuts below it could be an 85-90.

---

## 1. Score as the plan stands

| Rubric line | Score | Why |
|---|---|---|
| Problem decomposition (30) | **21/30** | "Commitment, not Document" and back-to-back gaps are real insight. But the pains are claims with no evidence and no order of priority. "Feasible today vs aspirational" is never addressed, and the gap detector is the hard part. The trade-offs listed (no authoring, no ERP, no permissions) are what every candidate leaves out anyway. |
| Solution design & UX (35) | **19/35** | Four of the five interactions are standard CLM patterns. "Three lenses" is said but never designed: we can't tell what the CFO actually sees. Progressive disclosure isn't specified. When the AI is wrong, the only answer is "a queue". |
| Functional prototype (25) | **14/25** (projected) | 40 bilingual contracts, Hijri dates, 5 interactions, live upload, a doc and a video in 3 days. The likely result is 5 shallow flows on 40 thin contracts. |
| AI integration (10) | **7/10** | Live extraction + NL with a cached fallback is the right shape. Risks: free-tier rate limits while we test it, and no mention of creative AI use in the build process, which is an explicit bonus. |
| **Total** | **~61-64/100** | Above the median of the 30 we have seen, but not shortlisted. |

## 2. Where this looks like every other submission

- **Decision cards for renewals.** "Renewal in 47 days: Renew / Renegotiate / Cancel" is a renewal alert with three buttons. Ironclad, Juro and SpotDraft all ship it, and about a third of our 30 submissions had it.
- **"Liability cap < 1M" as the hero query.** That is the brief's own example, copied. Nearly every candidate demos it. Answering our sample question doesn't show judgment.
- **Comparison grid with the source clause.** This is RAG with citations: a table with a click-through. A grid is exactly the "tables and filters" pattern the rubric names.
- **Confidence review queue.** Every candidate who has heard "human in the loop" builds a separate verify screen. It's a back-office tool, not UX.
- **PDF upload → extracted fields.** This is the most common demo we get. On its own it says nothing.
- **Real company names** ("Aramex Logistics") in fictional contracts look careless, and we are told we will check for copies. Use invented counterparties.
- **"Context assumed" about Signit's funding and roadmap** is unverified. If it reaches the doc and is wrong, it costs credibility. Don't pitch "this previews your next product".

## 3. Feature-creep check

**Count:** 5 interactions + live upload + NL query + standing watches + bilingual side-by-side + Hijri/Gregorian + 3 persona lenses + video = **~12 features**. That is the "does everything badly" profile.

**Ranked by value to an evaluator vs build cost in 3 days:**

| # | Interaction | Value | Cost | Call |
|---|---|---|---|---|
| 1 | Back-to-back gap detector | Very high: the only "oh, that's clever" here, and it works for legal and CFO alike | Medium (planted chains + typed matching) | **Make it the spine** |
| 2 | Question → Watch | Medium-high: pinning a query as a standing rule is a real twist | Medium | **Keep, merge**: a gap rule is a watch |
| 3 | Decision cards | Medium: covers procurement, but generic as written | Low | **Keep only if leverage comes from gaps** ("your vendor SLA is below what you promised 3 clients") |
| 4 | Verify queue | Low novelty | Low-medium | **Cut as a screen**; put trust inline (see §6) |
| 5 | Signature-time capture | Low, and off-brief | Medium | **Cut from prototype** |

Also cut: full RTL UI, 40 contracts (go to 15-20 deep ones), and the video unless there is time left after day 3 noon.

## 4. Saudi / Arabic bilingual: strength or risk?

**Position: it's a risk the way it's framed now, and a strength if you shrink it to one sharp case.**

Signit is Arabic-first, so Arabic is not pandering in itself. It turns into pandering when "Saudi" becomes the thesis, which here it does: SAR, Hijri, bilingual everything. That costs a day of data work and proves no product judgment. An English-reading evaluator then has to read through Arabic text to find the idea.

Use Arabic where it does real work, as messiness:
- One bilingual contract where **the Arabic and English versions disagree**, plus a "prevailing language" clause. The system flags it and says which text governs. This is a real KSA pain and no other candidate will have it.
- Two or three Arabic-only contracts, and one scanned one, to show it handles more than one language.
- One Hijri date that is ambiguous ("end of Ramadan 1448"), shown as an uncertainty.

Default UI in English, with Arabic source clauses shown alongside. That doesn't break for English-only reviewers, and it shows you understand the market.

## 5. Signature-time capture: in scope?

**Position: building it breaks the brief. One paragraph in the doc is a smart bridge.**

The brief says *deliberately NOT about e-signatures*. If you build a signing-flow step, we read it as "didn't read the brief", or as pitching Signit's existing product back to us. It is also weak on the merits:
- It adds friction at signing, which is the conversion moment of Signit's core product.
- Counterparties sign too. Who confirms what?
- The backlog the brief describes is legacy PDFs. The product has to work without it.

Put it in Phase 2 / "why Signit wins": *"Contracts signed through Signit can arrive pre-verified. The system must still work on the 10 years of PDFs before that."* Three lines, no screens.

## 6. The 3 changes that make it a 9/10

1. **Make "contracts make promises to each other" the whole product.** Inbound and outbound commitments become linked, and a gap is a broken link. The live-AI moment: **upload one new vendor contract, and the system shows which client promises it can't back** (SLA, data residency, indemnity, liability). That turns the most generic demo (upload → fields) into the most memorable one. Three flows on one object:
   - **Legal:** the gap, with both source clauses side by side and confidence shown.
   - **Procurement:** a decision card whose leverage is the gap.
   - **CFO:** one screen of "SAR exposure from promises no one backs us on", with drill-down. That screen *is* the progressive disclosure.
2. **Design uncertainty, don't queue it.** When a clause is ambiguous, the AI shows **two readings** and the lawyer picks one. The choice flows through to every gap and decision that depends on it. Missing data reads as "unknown: affects 3 decisions", never as a blank cell. Every number is clickable to its clause. That is AI-native trust handling, and it replaces the verify queue.
3. **Go narrow and deep, and say why in the doc.** Use 15-20 contracts built as a story: 3 planted dependency chains, 1 Arabic/English conflict, 1 scan, 1 ambiguous clause, 1 missing renewal date. In the doc, state the feasibility argument: gap detection works today because extraction targets a fixed taxonomy of about 12 commitment types and matches pairs by type. It is not open-ended legal reasoning. Make cached responses the default for the seeded data and call the model live only for new uploads and questions, so free-tier limits can't break the demo. Name the AI tools used in the build.

## 7. Verdict

**MODIFY — 75% confidence.**

Keep the Commitment object and the gap detector, which are the angle. Cut signature capture, the verify-queue screen, the full-bilingual scope and half the dataset. The candidate already has the clever idea. The risk is that it ships as feature #5 of 12 and we never get to it.
