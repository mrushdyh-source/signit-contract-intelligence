# 25 — Devil's Advocate, round 2: attack on proposal v1

v1 fixed the round-1 problems: the copy risk, signature-time capture and the wrong sample company. Its new risk is that it has grown back to v0's size under a better thesis.

## 1. The three most damaging attacks

### Attack 1: It is a feature list again, just better organised

Count what has to work, polished, in about 3 days:
- **Personas:** 4, plus a persona switcher and shared state across them.
- **Simulate:** 2 modes.
- **Renewal desk:** cost of inaction, dependency leverage, and Cancel with notice drafting.
- **Legal:** clause line-up from a free question.
- **Trust layer, 7 mechanisms:**
  - 3 confidence tiers
  - Arabic/English mismatch check
  - two readings of an ambiguous clause, applied live
  - "unknown, affects N"
  - Hijri dates converted by code
  - honest handling of the scanned doc
  - legal owns the "verified" stamp
- **Depth ladder.**
- **Live AI:** PDF upload, free question, bring-your-own-key, replay cache, accuracy table.
- **Corpus:** 20–25 bilingual contracts.

That is more than 15 working parts. Most of them are good ideas, and that is exactly what the brief warns about: "a feature-list product doing everything badly". Prototype polish is 25% of the score, and every part that is 70% done pulls it down. The trust layer is also described as a list, which invites the evaluator to judge it as a list.

**Smallest fix:** write the 6-minute demo script *first* and treat it as the scope.
- Anything not on the script is either a static, labelled "phase 2" panel or cut.
- Each trust mechanism appears **once, inside a flow, on one planted contract**: one mismatch, one ambiguous clause, one scanned doc, one "unknown".
- None of them gets its own screen.

### Attack 2: The headline result rests on links nobody will maintain

The best output in v1 is "uncovered customer promise, SAR X". It exists only because someone hand-declared "our SLA to Bank X relies on vendor Y". In a real company nobody keeps that map. It is the outdated renewal spreadsheet from the brief all over again, as a graph.

An evaluator asking "where do these links come from?" gets the answer "a person types them". That breaks the AI-native claim at the exact moment the demo is at its best.

**Smallest fix:** the AI *suggests* links and legal *confirms* them.
- **Matching signals the AI uses:** same site or service (for example "Riyadh DC2"), same metric (availability), same data category, same project.
- **Verify queue:** a suggested link becomes a second item type in it, with a confidence tier and a one-line reason.
- **In the demo:** show one suggested link being confirmed, live.
- **If backing is unconfirmed:** the result says "backing unknown", never "covered". The honest state does the trust work.

### Attack 3: Cancel → signed notice through Signit puts e-signature on stage

The owner keeps it, fine. But the framing "drafts a bilingual notice and sends it for signature via Signit" is drafting plus e-signing: the two things the brief names as out of scope. And it sits at the most memorable point of the procurement flow.

It is also legally naive. Many notice clauses require a specific method, such as written notice to a stated address or registered mail. An e-signed PDF sent by email may not count as valid notice. A product that confidently sends invalid notice is a liability.

**Smallest fix:** make Cancel a *reading* feature, not a writing one.
1. **Read the notice clause:** clicking Cancel first shows the contract's own notice requirements, each linked to its source clause:
   - deadline (with Hijri conversion)
   - required method
   - address
   - who must sign
   - the governing language
2. **Gate on legal:** if legal has not verified that clause, Cancel is held with "verify notice clause first".
3. **Fill in, don't write:** the letter is a fixed template filled with the extracted fields. No generative drafting.
4. **Hand off quietly:** "Send via Signit" is one secondary hand-off button, shown only when the clause allows electronic notice. Otherwise the output is "print + courier to [address] by [date]".

The flagship moment then becomes "the system caught that email notice would not count". That is post-signature intelligence, not e-signature.

## Below the line, with short fixes

- **TIME mode is a date filter with animation.** The CFO drags once, sees cards fade, and moves on.
  - **Fix:** the scrubber snaps only to real notice deadlines. Each snap reads "SAR 1.26M stops being decidable here" and has an action (assign or cancel). It is a list of decisions with a clock, not a slider.
- **The free question drifts toward chat.** The clause line-up is the right answer shape, but a free text box invites open-ended questions.
  - **Fix:** if the question is not a clause comparison, reply "I compare clauses across contracts; try…" with 3 example chips. Never fall back to a chat answer.
- **4th persona:** fine *only* as the single screen reached from the CFO's "assign". It must not get its own navigation.

## 3. Does v1 beat my round-1 alternatives?

- **Against A (the event simulator):** v1 contains A, but dilutes it. A had one hero; v1 has two Simulate modes and four entry points. On UX innovation, A alone is still sharper.
- **Against B (the renewal desk):** B is narrower and would be more polished in 3 days. v1 covers the personas and the trust criteria better.

So no, not yet. v1 wins on paper and loses in a 6-minute demo.

**The single change that makes it win:** fold TIME into the renewal desk (it becomes the desk's deadline strip) and make the EVENT mode the one hero story. That story runs:
1. A vendor fails.
2. The system shows an uncovered bank promise in SAR, through an AI-suggested, legal-confirmed link.
3. The CFO assigns an owner.
4. The owner screen appears.
5. Legal picks a reading of the ambiguous clause.
6. The CFO's number updates live.

Every persona, the trust layer and the shared state appear in one 2-minute chain. The other two flows (the renewal desk with safe Cancel, and the clause line-up) are the required second and third flows.

## 4. Final call

**Survives with changes.** The thesis and the trust layer are now the strongest parts of the package. The four changes needed:
1. Scope set by the demo script.
2. AI-suggested, legal-confirmed links.
3. Cancel reframed as reading the notice clause.
4. TIME folded into the renewal desk so EVENT is the one hero.

Without them it is v0's breadth problem with a better thesis.
