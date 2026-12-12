# Blind control: how I would win the Signit assignment

*Written from the brief alone (00-assignment-brief.md) plus public research. I have not seen the proposal under review.*

## 1. The angle

**"A signed contract is a set of decisions with expiry dates."** The product doesn't store or search contracts. It makes sure no decision runs out before someone makes it, and it links every date and amount to the exact words that created it.

Working name: **Signit Commitments**.

**Why it wins**
- It ties the product to money: WorldCC and Ironclad report about 11% of contract value lost after signature, and auto-renewals on bad terms are one named cause.
- It gives one object that all three personas share.
- It closes a loop only Signit can close: a cancellation notice goes out through Signit's own signing product, and contracts signed in Signit arrive already ingested.

**Rejected alternatives**
- **"Ask your contracts" copilot.** This is the ChatGPT-in-a-box the brief warns against. Its answers can't be checked, and every CLM vendor already ships one. I keep natural-language queries, but only as a way into a structured view.
- **Portfolio risk heatmap or clause scoring (Luminance/Kira pattern).** A generic dashboard, close to a copy of existing products. "Risk 72" gives a CFO nothing to act on, and a lawyer can't take it apart to check it.

## 2. Real pains vs surface symptoms

- **"Our renewal spreadsheet is out of date."** The real pain: the deadline that matters isn't written in the contract. It is derived: end date − notice period, sometimes in Hijri dates or business days. Spreadsheets hold the expiry date, so teams miss the *cancel-by* date even when the spreadsheet is "right".
- **"We can't find contracts."** The real pain: the terms in force are a merge of MSA + order forms + amendments, each with a precedence order. "What's our cap with X?" is a reconciliation problem, not a search problem.
- **"Legal reviews too late."** The real pain: post-signature value has no owner, and alerts land in a shared inbox. A deadline without a named owner is noise.
- **"We overpay at renewal."** The real pain: negotiating power is gone before the cancel-by date, not at expiry. Procurement needs the window to open 60–120 days earlier, with comparable terms from similar contracts.
- **"Execs get numbers late."** The real pain: CFOs lack a number they can repeat to the board. Trust matters more to them than speed.
- **KSA-specific.** Bilingual contracts often say "Arabic prevails", but procurement reads the English copy. When the two disagree, that is hidden exposure, and it fits an Arabic-first company like Signit.

**Feasible today:** extracting dates, amounts, notice periods, renewal terms and caps with cited source text; comparing Arabic and English versions; turning natural language into structured filters.

**Aspirational:** checking whether obligations were actually performed. That needs ERP, invoice and SLA data.

## 3. Thesis and core object

**Thesis:** contract intelligence is only worth something while a choice is still open. Show those moments, show what each costs, and give each one an owner.

**Core object: the Commitment.** Fields:
- who owes what to whom
- trigger and deadline
- money at stake (SAR)
- derived dates, each with its formula
- the governing document and its precedence chain
- source spans in the original language
- confidence and verification state
- owner and decision status

A **Decision** is a Commitment with a gate: renew, cancel, renegotiate or give notice. Each persona sees the same objects through a different lens:
- Legal: the clause
- Procurement: time
- CFO: money

## 4. Three flows and the clever interaction

**Flow 1: Procurement, "Decisions due"**
1. The view is a short list of open gates, not a table.
2. Example card: "Cloud hosting auto-renews 12 months at +7% on 2 Feb. **Last day to cancel: 3 Dec (21 days).**"
3. The date is shown as its formula (`start 1 Mar 2024 + 24 mo − 90 days notice`). Each input opens the highlighted clause.
4. A leverage panel shows the escalator found in the order form, whether termination for convenience exists, and two peer contracts paying less.
5. "Cancel" drafts a bilingual notice that cites the clause and sends it for signature through Signit.

**Flow 2: Legal, "Clause line-up"**
1. The lawyer asks for "vendor contracts with liability cap below SAR 3.75M".
2. The result is the **actual cap clauses side by side**. They are normalised (for example, "12 months' fees" is converted to SAR) and ranked against the company playbook.
3. Low-confidence items sit in their own column ("4 we couldn't read confidently"). Each is confirmed with one click on the highlighted text.
4. Arabic/English mismatches and amendments that override the MSA are flagged inline.

**Flow 3: CFO, "If we do nothing"**
1. A cash ribbon shows 18 months of committed spend, labelled "SAR 14.2M committed · 81% human-verified".
2. Tapping a gate assigns it to a named procurement owner, which creates that owner's Flow 1 card. The personas connect through shared objects, not shared screens.

**The clever interaction: the do-nothing time scrubber.**
- The CFO drags a handle into the future.
- Each auto-renewal is a gate that **closes** as the handle passes its cancel-by date. Money turns from outlined ("still decidable") to solid ("locked in"), and a counter reads "Cost of inaction by June: SAR 4.1M across 9 renewals".
- When an input is uncertain, the gate is drawn as a **band**: the derived date becomes a range. Alerts fire on the earliest bound.

The risk of the AI being wrong is drawn in the same picture as the financial risk.

## 5. Confidence, trust and messiness

- **Grounding rule:** every value cites a source span, or it shows as *Not found*. Nothing is ever filled in silently.
- **Four visual states:**
  - Verified (a human confirmed it)
  - Extracted (AI found it and cites the text)
  - Derived (computed, formula visible)
  - Missing / Ambiguous
- **Uncertainty propagates.** Derived dates and totals become ranges, and alerts use the worst case.
- **Verification is ranked by money at stake × uncertainty.** The lawyer confirms the 6 items that move SAR 3M, not 400 fields.
- **Confidence signal:** two independent extraction passes, OCR page quality, and agreement between the Arabic and English versions. Users see reasons ("two readings disagreed"), not fake percentages.
- **Messy cases, each shown as an explicit state:**
  - Arabic, English and two-column bilingual layouts
  - Hijri dates, shown next to Gregorian
  - stamped or handwritten scans, with low-confidence regions highlighted on the page image
  - renewal with no notice period ("Ambiguous: treated as 0 days until confirmed")
  - a referenced schedule that isn't uploaded
  - one vendor under two entity names, merged with a visible undo

## 6. Deliberately left out

- **Authoring and redlining.** Out of the brief's scope.
- **Performance monitoring.** Needs outside data.
- **Ingestion connectors.** Upload plus Signit-native is enough.
- **A playbook editor.** One hard-coded playbook.
- **Roles and notifications.**
- **A chat-first UI.**
- **A full Arabic UI.** The interface stays English for evaluators; contract content and notices are fully bilingual and right-to-left. Arabic UI is phase 2.

## 7. Sample data

**Company:** fictional *Rawaf Logistics Co.* (Riyadh, ~1,100 staff, 3PL).

**42 contracts:**
- 14 vendor/SaaS
- 8 NDAs
- 6 leases
- 6 employment/consultancy
- 4 distribution
- 4 amendments/order forms linked to MSAs

**Languages and formats:** about 45% English, 30% Arabic, 25% bilingual. 5 are scans (one skewed, one with a handwritten amendment). Hijri dates in 8; SAR plus some USD.

**13 planted issues**, with an **answer key** so extraction accuracy can be measured:
1. Cancel-by date in 3 weeks
2. 7% escalator in an order form
3. Amendment that raises the MSA cap
4. Arabic 60 days notice vs English 30
5. Missing Schedule B
6. Cap defined as "fees paid in prior 12 months"
7. NDA with unlimited liability
8. Conflicting exclusivity
9. Personal data with no data-residency clause (PDPL)
10. No notice period
11. Expired contract still invoiced
12. Low-confidence rent figure on a scan
13. One vendor group under two entity names (hidden concentration)

## 8. Biggest risk

**The hero interaction is a chart, and the brief says charts don't impress.**
- If the scrubber reads as "a timeline visualisation", the 35% UX score falls apart.
- It survives only if every gate is something you can act on (assign, open the formula, verify) and the uncertainty bands visibly show the AI's error.

**Second risk: the data.**
- One wrong cancel-by date in the demo destroys the thesis.
- So about 40% of the 3 days goes to the contracts and the answer key, not the UI.

*Sources: [Signit](https://signit.sa/en), [WorldCC/Ironclad 11%](https://news.marketersmedia.com/worldcc-and-ironclad-report-reveals-organizations-lose-an-average-11percent-of-contract-value-after-signature/89182773), [WorldCC value gap](https://info.worldcc.com/closing-the-procurement-value-gap), [Deloitte](https://www2.deloitte.com/us/en/pages/tax/articles/post-signature-contract-management.html).*
