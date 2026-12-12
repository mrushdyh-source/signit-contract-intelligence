# Council synthesis — 2026-12-10

Six independent reviewers: blind control (10), hiring panel (11), novelty check (12), real users (13), AI feasibility (14), devil's advocate (15).

## Verdict on draft v0
MODIFY. The core survives, but the product as written does not.
- Panel: MODIFY at 75% confidence, scored about 61-64/100.
- Devil's advocate: "does not survive as written, the core does".
- Novelty check: every element already exists somewhere. **signit.sa already advertises obligation extraction with owners and dates, renewal reminders, a vault and a dashboard**, so v0 reads as "Signit's own roadmap plus Ironclad".

## Consensus (5-6 of 6 agree)
1. **The core object is the Commitment.** The blind control reached it independently. The users report refines it: the vendor (counterparty) is where you browse, the commitment is the unit, and a decision is the output.
2. **Obligation tracking and renewal reminders are a base layer, not the headline.** They are table stakes and already on Signit's own site.
3. **Too broad.** Make one spine with 3 flows and 15-25 deep contracts instead of 40.
4. **Signature-time capture is out of the prototype.** It breaks the brief's "not about e-signatures" rule and goes to phase 2 in the doc. One exception stays in: "Cancel" drafts a bilingual non-renewal notice and sends it signed through Signit. That is an action taken after signing, and both the blind control and the users report proposed it.
5. **Arabic is an edge, not the pitch.** Keep the interface in English and show Arabic source clauses alongside. The original feature is an **Arabic/English mismatch check**, because the Arabic text usually governs while teams read the English. The novelty check found no vendor doing this, and none handling Hijri-calendar deadlines either.
6. **Trust works through evidence, not percentages.**
   - Show 3 tiers instead of a percentage, set by checking that the quoted text really exists in the source, by agreement between two runs, and by rule checks.
   - An ambiguous clause shows two readings, and the lawyer's choice updates every result that depends on it.
   - Missing data reads "unknown: affects N decisions".
7. **AI in the demo.** All contracts are pre-extracted by the real pipeline, with an accuracy table checked against the answer key. The upload and the question are live, with bring-your-own-key and a replay cache. Synthetic data only: the free Gemini tier lets Google use the content, which clashes with Signit's zero-retention promise.

## Split (what the spine should be)
- Panel: the cross-contract gap detector.
- Devil's advocate: "What happens if…": inject an event and see every clause it triggers.
- Blind control: decisions that expire, plus a "do nothing" time scrubber.
- Users and AI feasibility: gaps are real but narrow, and only work over declared links between contracts. PDPL data residency (where each vendor stores personal data) is the more frequent version.

## Recommended resolution (PM call)
**Thesis: contracts are a system you can simulate, not a library you search.** One core move, "Simulate", runs on one commitment graph:
- **Time:** "If we do nothing". Drag into the future and watch money go from decidable to locked in. For the CFO and procurement.
- **Event:** "What if vendor X fails or a new data rule lands". See the triggered clauses and the uncovered promises in SAR. For legal and the COO.

The edges of the graph are promise-to-guarantee links, which give the gaps and the renewal leverage. Arabic/English mismatches and ambiguity form the trust layer on the nodes.

Flows:
1. **Procurement, renewal desk.** Shows the cost of doing nothing ("renews 3 years at +7% = SAR 1.26M") and the dependency leverage ("3 customer contracts rely on this vendor"). Cancel produces a bilingual notice signed through Signit.
2. **Legal, "What if".** Covers the event impact, uncovered promises, mismatch flags, and an ambiguous clause with its two readings.
3. **CFO, time scrubber.** Shows locked versus decidable SAR and the share that is human-verified. Tapping an item assigns an owner.

Sample company: a Saudi managed IT and facilities services firm whose customers include government bodies and banks. Promise-to-guarantee chains occur naturally in that business. Use 20-25 contracts, synthetic but realistic, checked by a native Arabic reader.
