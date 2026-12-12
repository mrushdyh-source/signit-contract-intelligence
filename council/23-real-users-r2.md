# 23 — Real users, round 2: reactions to proposal v1

The people are the same as round 1, plus Majed (IT service manager, commitment owner). One flag: v1's sample company is now a managed IT + facilities firm, which suits the promise→guarantee chains better. The reactions below hold either way. Keep the doc consistent.

---

## Noura — legal

**(1) Objection fixed?** Mostly. With "legal owns the verified stamp" and "the lawyer's choice propagates", her judgment becomes the system's truth. One hole is left: Majed's plain-language line ("…or we breach the bank contract") is a legal interpretation sent to a non-lawyer. It must say either "reviewed by legal" or "AI summary, not yet reviewed".

**(2) Scrubber / what-if.** She won't drag a timeline. She will run events: "vendor fails" is her incident playbook, and the PDPL check is a real quarterly task. She wants the result as a memo she can forward.

**(3) Clause line-up.** This is her feature, but her first test is completeness: "Is this every hosting contract, or just the ones the AI found?" It needs:
- the denominator ("23 searched, 4 match, 1 scanned, excluded");
- computed values marked as computed ("12 months' fees ≈ SAR 2.1M");
- sorting by distance from the company's standard position;
- a copy-to-Word export.

**(4) Cancel.** Acceptable if legal approves the template once. Any wording edit, or any contract with live dependents, comes back to her.

---

## Khalid — procurement

**(1) Objection fixed?** Half.
- Removing the price benchmark helps. But "decidable → locked in" is now a scoreboard of what procurement let slip, in front of the CFO. Frame locked SAR as "decisions not taken" by the *assigned owner*.
- The extra login is not fixed. Add a weekly Outlook digest, at least as a static preview and one line in the doc.

**(2) Scrubber.** He would never drag it. He wants the list sorted by cancel-by date, which is the scrubber's frozen frame. Keep that list one click away.

**(3) Clause line-up.** Used only at renewal time ("what payment terms did we get elsewhere?").

**(4) Cancel → signed notice.** This is his "I want this", if it is correct.

The notice must contain:
- the legal names and CR numbers exactly as in the contract;
- the contract reference and date;
- the clause that gives the non-renewal right;
- the effective end date, with the calculation shown;
- Arabic text, plus English if the contract is bilingual;
- the exit duties that survive (data return, handover, final invoice);
- a signatory who has authority under the delegation-of-authority (DoA) matrix.

The trap is **notice method**. Many clauses require courier or registered mail to a named address, so a Signit email alone may not be valid notice. The product should read the clause and warn: "Courier required to [address]; Signit gives you the signed PDF and proof." That line builds more trust than any confidence tier.

**Approvals before sending:**
1. The business owner (Majed) confirms the vendor is no longer needed.
2. Legal approves the template, plus each notice that is above a value threshold or has dependents.
3. The DoA signatory signs.

If "3 customer contracts rely on this vendor", Cancel blocks until someone confirms.

**Twist:** Khalid often sends non-renewal notices to *keep the option open*, then renegotiates. Offer "Notice + invite to renegotiate" next to Cancel.

---

## Faisal — CFO

**(1) Objection fixed?** No, but that's acceptable if the product admits it. Label totals "from contracts, not reconciled to ERP". "% human-verified" helps. Reconciliation goes in phase 2.

**(2) Scrubber.** He drags it once, in the demo. Real use needs stops at quarter end and the board date: "SAR X locks in before the board meets, Y% verified", with an export. The vendor-fails event is his concentration-risk slide.

**(3) Line-up.** Ignored. **(4) Cancel.** He only wants the DoA respected and the locked SAR to drop afterwards.

---

## Majed — commitment owner (new)

**Would he open the screen?** Not by himself. His day is the ticket queue, and a new tool loses to every P1. He would read an email or Teams card with one sentence, a date and a cost: "Renew the ISO 27001 certificate by 15 Jan, or we breach the Bank X contract (penalty up to SAR 250k)." The cost is what ranks it against tickets. A ticket in his own ITSM queue would be best (phase 2, needs integration). For the prototype, show the card preview that opens the one screen.

**Buttons he would press:**
- **Not mine:** first, to make it go away. It must ask "whose is it?" or it bounces back to the CFO.
- **Done:** yes, but without proof. Require evidence (the renewed certificate), or Done means nothing.
- **Need help:** rarely; he'll phone Khalid instead.
- **Missing button:** "On it, by [date]". He would press this most.

**Worth it?** Yes, if it stays light: a message that opens one screen, not a fourth app. It is the cheapest proof that "owner" is real, it covers "accessible to non-lawyers", and it closes the CFO → owner → legal loop. Spend the half day on the card, the evidence upload and the reassign step.

---

## The single "I want this" moment

| Person | Moment |
|---|---|
| Noura | She picks one reading of the ambiguous clause, and the CFO's numbers and Majed's task change live (runner-up: the Arabic/English mismatch flag) |
| Khalid | Cancel warns "courier required", blocks because 3 customer contracts depend on the vendor, then sends a correct bilingual notice through Signit with proof |
| Faisal | The scrubber stops at the board date: "SAR X locks in before you meet, Y% verified" |
| Majed | A Teams card with one sentence and the penalty; he presses Done, attaches the certificate, and nobody chases him again |

**Bottom line:** v1 mostly fixes Noura's fear, half-fixes Khalid's, and can be honest about Faisal's. The two cheapest trust wins:
- Cancel respects the **notice method and the DoA**.
- Khalid and Majed are reached by a **digest/card, not a login**.
