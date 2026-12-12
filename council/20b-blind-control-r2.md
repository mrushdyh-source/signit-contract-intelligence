# Blind control, round 2: my plan vs v1

## 1. Honest comparison

**Where v1 is better**
- **Cross-contract promise→guarantee links.** "Our SLA to Bank X relies on vendor Y" is the most non-obvious idea on the table. My plan only finds risks inside single contracts.
- **The event mode** (vendor fails, PDPL check). It answers the CFO's *compliance posture* need, which I reduced to one planted flag.
- **Ambiguous clause shown as two readings, with the choice flowing through every result.** Better than my "treated as 0 days".
- **20-25 deep contracts.** Right for three days; my 42 was too many.
- **Noticing that signit.sa already advertises renewal and obligation agents.** My renewal-led headline was closer to a copy than I knew.
- **"Unknown — affects N decisions"** and **Hijri conversion done in code.**

**Where my plan is better**
- **The cancel-by date shows its formula.** v1 moves money when dates pass but never shows how a date was derived, and that date is the number the demo rests on.
- **Uncertainty reaches the picture.** v1's three tiers sit on fields only. Its scrubber shows uncertain dates as if they were certain.
- **Document precedence.** v1 marks the governing *language* but not the governing *document*: amendments override the MSA.
- **Verification ranked by SAR × uncertainty**, so the lawyer knows what to check first.
- **The line-up has a reference point.** v1 says "differences highlighted", but differences from what? Mine normalises caps into SAR and ranks them against a playbook.
- **Tighter scope.** v1 now has 4 personas, 2 modes, a line-up, mismatch checks, Cancel, live upload, BYOK and free questions. That is drifting toward the "feature list" the brief warns against.

## 2. What v1 should take from my plan

1. **Cancel-by date as a formula** (`1 Mar 2024 + 24 mo − 90 d`), each input opening its clause. Show it on the Renewal desk card and on hover in the scrubber.
2. **Uncertain dates drawn as hatched bands, with alerts on the earliest bound.** Choosing a reading of the ambiguous clause collapses the band into a line.
3. **"% human-verified" next to every headline SAR total**, not in just one place.
4. **A playbook column in the line-up**: one company position per clause type, outliers first.
5. **Document precedence**: one planted amendment that raises a cap, and the chain MSA → Amendment 2 shown in the depth ladder.
6. **Verify queue sorted by money at stake.**
7. **About 40% of the time on data and the answer key**, with the accuracy table published. One wrong date sinks the thesis.

## 3. What I would cut from v1

- **The 4th persona as a switcher entry.** Keep the plain-language "assigned to me" card as what the owner opens from a link.
- **Live PDF upload.** Arabic scans in a live demo are a coin flip. Keep the live free question. If upload stays, accept only a clean sample.
- **BYOK.** Evaluators won't bring a key, so the replay cache should be the default.
- **"Cards disappear when the window closes."** Locked money should become more visible, not vanish.
- **Any open-ended "what if" builder.** Keep exactly two canned events.

## 4. Does v1 fix "just another chart"? No

v1 still describes a slider where numbers change. Nothing on it can be acted on, it shows no uncertainty, and the outcome disappears.

**The exact interaction**
- **What you drag:** the **Today line** itself, across horizontal vendor lanes. It snaps from gate to gate, and arrow keys step through gates.
- **On each lane:** the renewal's SAR value is an outlined block, parked in front of a **gate** at its cancel-by date. A dashed "act-by" tick sits about 30 days earlier, and the block turns amber once Today passes it.
- **When Today crosses a gate:**
  - the gate swings shut (~150 ms)
  - the block fills solid and drops into a **Locked-in tray** that stacks at the bottom
  - the counter rolls up ("Locked if nothing changes: SAR 4.1M")
  - the block is labelled with its next exit ("next chance to leave: Feb 2028")
  - an optional soft clack, muted by default; the visual carries it
- **Uncertain gate:** a hatched band. Inside it the block fills only partway, labelled "may already be locked — Arabic 60 days, English 30". One tap opens the clause.
- **Moving the future:** tap a gate still ahead of Today and choose Cancel or Assign. The gate pins open in green, a "**Saved by decisions taken**" counter rises, and dragging forward again drops less money into the tray.

You aren't reading a chart; you are changing what the tray will hold. Dragging back reopens gates.

## 5. Opening line

"Every contract you signed hides a deadline written nowhere in it. We compute it, show what letting it pass will cost in SAR, and let you act before it does, with every number one click from the clause that created it."
