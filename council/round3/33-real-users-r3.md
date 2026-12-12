# 33 — Real Users Panel, Round 3 (`story.html`)

**Verdict: MODIFY.** Merging v1's simulation mechanics with v2's handover and recovery flows fixes the biggest gaps from earlier rounds, and the single Bank ← Hosting chain feels recognisably Saudi. However, several moments still read like a product-demo fairy tale and would trigger immediate distrust or political resistance from real users.

---

## Chapter-by-Chapter Walkthrough

### Chapter 01 — Signing & Handover (Day 0: Noura & Khalid)
- **Would they do this?** Noura would gladly spend 6 minutes verifying high-value contracts at signing to stop being the company's search engine all year ([CLOC/DocuSign](https://cloc.org/?p=5035)). But she will not be the sole verifier for 180 vendors—her 3-person team would become a bottleneck.
- **What triggers distrust:** Two things. First, **"consciously accept the SLA gap and assign an owner"** creates a permanent, discoverable record of *known risk, no action*—one of Noura's top blockers (`ucd/01-noura-legal.md`, `ucd/06-adoption-trust-risks.md`). Second, catching a **Bahrain backup violation** *after* signing on Signit and calling it "costs a phone call" sounds naive. Under [SAMA outsourcing rules](https://rulebook.sama.gov.sa/en/node/3972), that contract cannot be used for a bank without remediation; once signed, CloudPeak has zero incentive to grant a free in-Kingdom addendum.
- **What's missing:** Khalid's "deal story"—*why* he accepted 99.5% instead of 99.9% (e.g., SAR 400K price delta)—is absent, even though both Noura and Majed need it later. Also missing: **in-Kingdom AI data residency** reassurance. Neither Noura nor Faisal will let a bank's contract touch a foreign LLM endpoint.

### Chapter 02 — Obligations Start (Day 1: Majed & Faisal)
- **Would they do this?** Majed averages 153 Teams messages a day ([Microsoft Work Trend Index](https://microsoft.com/en-us/worklab/work-trend-index/breaking-down-infinite-workday)), so a Teams card is the right channel. Faisal will **not** log in on Day 1 for one SAR 3.6M contract; his controller sees it in a monthly rollup or above a materiality threshold.
- **What's fake-sounding:** Pushing a reactive rule ("claim credits within 30 days of an outage") to Majed on Day 1 with a *"Working on it, before [date]"* button makes no sense—there is no outage yet. On Day 1, Majed needs **kickoff setup actions** (configure ServiceNow SLA timers, verify 72-hour PDPL/SAMA breach escalation path, confirm data location), plus a **"Not mine / Reassign"** button and one-click access to the governing clause.
- **What's missing for Faisal:** Any link to **ERP reconciliation** (PO/vendor master) or **IFRS 16 embedded-lease screening** (his #3 pain—49% of finance teams cite hidden leases in service contracts, [KPMG/ELFA](https://www.elfaonline.org/communications/july-august-september/finding-the-hidden-lease)). Showing SAR 3.6M with no ERP tie-out looks like a second source of truth.

### Chapter 03 — Running: Small Windows (Month 2: Khalid)
- **Would they do this?** Yes—expiring Saudization certificates (valid 3 months, [HRSD](https://hrsd.gov.sa/en/ministry-services/services/70071)) are a genuine weekly pain for Khalid and a bank audit trigger.
- **What triggers distrust:** **Where did the expiry date come from?** A 3-month Saudization certificate date is not inside a 3-year MSA. If Khalid has to manually upload and key in CR, Zakat, GOSI, Saudization, and insurance dates across 180 vendors, that is the exact data-entry tax that kills CLM adoption ([Zuva/LawNext](https://www.lawnext.com/2024/03/despite-all-the-hype-over-clm-software-most-companies-dont-use-it-to-manage-their-contracts-survey-finds.html)). Be explicit that it is read from the vendor's attached compliance pack (or onboarding PDF), not magically inferred from the MSA.

### Chapter 04 — The Shock: 9-Hour Outage (Month 4: Noura, Majed, Faisal)
- **Would they do this?** This is the highest-value chapter—recovering unclaimed vendor credits hits Majed's #2 pain and Faisal's #4 pain (52% fail to collect contractual remedies, [Agiloft/CFO.com](https://www.cfo.com/news/one-in-10-chief-procurement-officers-have-no-shared-metrics-with-cfos-agiloft/830524/)).
- **What triggers distrust (critical):**
  1. **Noura's click mutating Faisal's financial total from `0` to `95K`:** In reality, choosing Reading B on an ambiguous Force Majeure clause creates a *disputed claim* (contingent asset), **not** booked cash. If Noura's click changes Faisal's board figure to `95K` as if recovered, Faisal risks an audit error and Noura will refuse to click it (moral crumple zone, [Elish 2019](https://papers.ssrn.com/abstract=2757236)). Fix: show it shifting from `Uncertain (SAR 0–95K)` to `Claimable — Legal position: Reading B (SAR 95K contingent, pending vendor agreement)`.
  2. **Magic outage math:** Contract tools don't monitor server uptime. Show the **input + formula** (Majed enters `9h downtime` from ServiceNow → system applies the clause's credit tier table against monthly fee, flagging any maintenance exclusions).
  3. **Blame link:** Tying the SAR 215K gap back to "the owner from Chapter 01" feels like surveillance; frame it as *"Logged commercial trade-off (Day 0)"*, not an individual's fault.

### Chapter 05 — Renewal Window: Cost of Doing Nothing (Month ~32: Khalid & Faisal)
- **Would they do this?** Catching the Arabic 90-day vs. English 60-day notice trap ([Pinsent Masons](https://www.pinsentmasons.com/out-law/analysis/navigating-saudi-civil-transactions-law)) and warning that email notice is legally invalid when registered mail is required is an instant winner for Khalid.
- **What's wrong / fake-sounding:**
  1. **Hard-locking the Cancel button is dangerous:** In real procurement, Khalid often **must** send a registered-mail non-renewal notice before Day -90 *precisely to stop auto-renewal while he negotiates*. Locking Cancel because 3 customers depend on CloudPeak traps him into the +7% rollover! Replace the lock with a **dependency warning + "Send protective non-renewal notice" override**.
  2. **Wrong persona on the scrubber:** Khalid (or Faisal's controller) scrubs upcoming notice windows 41 days out; Faisal uses the scrubber at **quarterly/annual budget** scale.
  3. **Too-good-to-be-true outcome:** Winning *both* a 0% price freeze *and* a free upgrade from 99.5% to 99.9% SLA off one outage 28 months earlier sounds scripted. Keep one realistic concession (e.g., waived +7% uplift).
  4. **Hijri dates vanished:** `story.html` drops Hijri vs. Gregorian period counting (~11 days/year difference, [Mayer Brown](https://www.mayerbrown.com/en/perspectives-events/publications/2023/07/the-new-saudi-civil-transactions-law-what-you-need-to-know)), even though it is a sharp Saudi-specific trap. Plant it in at least one contract.

### Chapter 06 — "Show Me": Board Pack & Legal Query (End of Quarter: Faisal & Noura)
- **Would they do this?** Yes—coverage honesty ("18 of 18 read, 16 verified, 1 scan excluded") directly counters omission bias ([Parasuraman & Manzey 2010](https://pubmed.ncbi.nlm.nih.gov/21077562/)).
- **What's missing:**
  1. **Materiality of the unknowns:** Faisal needs to know the *SAR weight* of the 2 unverified contracts and 1 excluded scan—is the unread scan a SAR 50K printer or a SAR 10M vendor? Also label `18 of 18 in scope`, never implying 100% of all company contracts.
  2. **Noura's #2 pain (regulatory sweeps) is gone:** Her query ("hosting liability cap < 4M") echoes the brief's own example. Swap or add a **PDPL/SAMA data-residency sweep** ("which vendor contracts allow data outside KSA or are silent?")—silence is the real legal finding.
  3. **Amendments:** Chapter 01 creates a Bahrain addendum, yet no chapter shows an **amendment overriding a base clause** (`ucd/05` Failure #5).

---

## The 5 Decisions

- **D1 (Smart Cancel button): MODIFY.** Keep the notice-clause check and the invalid-email / registered-mail warning—that is real legal intelligence. **Remove the hard lock** when customer contracts depend on the vendor; replace it with a loud dependency warning and a *"Send protective non-renewal notice (negotiating)"* override so Khalid isn't forced into auto-renewal. Label Signit send as simulated.
- **D2 (Majed as Teams/email card, not in switcher): APPROVE.** Matches real behaviour—Majed will not log into a separate contract portal. Ensure the card distinguishes Day-1 setup tasks from event-triggered claims, links one click to the governing clause, and includes *"Not mine / Reassign"*.
- **D3 (AI suggests promise→guarantee links, Legal confirms): MODIFY.** AI suggestion + human confirmation is right, but do not route every link to Noura's 3-person legal team. Let Khalid or Majed confirm operational vendor-to-customer links, escalating only regulated (bank/government) or high-value gaps to Noura.
- **D4 (Cut list + 15–18 contracts): APPROVE.** None of the four users want BYOK, custom what-if builders, or fragile live uploads. Fifteen to eighteen deep contracts with real Saudi messiness (bilingual mismatch, 1 unreadable scan, 1 linked amendment, 1 Hijri-dated clause) build far more trust than thin volume.
- **D5 (One hero story + ≥3 standalone flows): MODIFY.** The Al-Rimal Bank ← CloudPeak chain makes cross-persona handoffs clear and proves one unified product. Keep all flows independently enterable for unguided evaluators, and include a **PDPL/SAMA sweep** in Legal's "Show Me" flow so Noura's regulatory pain is covered.
