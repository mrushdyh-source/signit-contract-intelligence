# 05 — Journey and handoffs: the space between people

Lens: a service designer who does not yet have a solution. Setting: Saudi managed IT and facilities provider, ~2,000 staff, customers are government bodies and banks. Labels: **[E]** evidence with source, **[P]** paraphrase of a source, **[I]** my inference.

**Hypothesis check.** The evidence mostly supports it. WorldCC lists "poor handover from deal team to implementation team" as one of its 10 contracting pitfalls. It says well-negotiated terms go unused when the people who closed the deal are cut off from the people who deliver it [P, [Radiant Law summary of WorldCC](https://www.radiantlaw.com/resources/worldcc-pitfalls-in-contracting)]. WorldCC also says leakage happens after signature because "Procurement and Legal… frequently exit at the moment they are most needed" [E, [WorldCC](https://info.worldcc.com/closing-the-procurement-value-gap)]. Average loss is 8.6–11% of contract value, and disputes are a minor cause (6–9% of respondents) [E, [Legal Dive](https://legaldive.com/news/contract-value-erosion-CLM-software-contracts-contracting/688790), [Ironclad summary of WorldCC/CCM](https://ironcladapp.com/resources/articles/key-takeaways-from-the-roi-of-contracting-excellence-2026-report), vendor source]. There is one caveat. Some losses are not handoff failures. They are **ownership vacuums**, where the information never had an owner to hand it from (section 3).

## 1. Journey map

| Stage | Trigger | Who acts | Who should know but usually doesn't | Information that gets lost | Typical failure |
|---|---|---|---|---|---|
| S1 Signed and filed | Last signature | Noura files it; Khalid moves to the next deal | Majed, Faisal, the account manager on the customer side | Why terms were agreed, side promises, which language version governs | Contract sits in a folder; ops "may never be properly briefed" [P, [Ironclad](https://ironcladapp.com/resources/articles/preventing-contract-value-leakage-through-operations), vendor] |
| S2 Obligations start | Kickoff or go-live date | Majed, vendor delivery team | Noura (what was promised), the customer (who owns the vendor's part) | SLA definitions, credits, certificates and insurance due at start, data-location clauses | Majed runs to the SOW or habit, not to the contract [I] |
| S3 Running | Invoices, tickets, expiry dates, change requests | Majed, Faisal's AP team, Khalid | Noura (amendments), the auditor | Amendments, price escalations, expired certificates, new subcontractors | Credits never claimed; side letters are not linked to the contract; certificates lapse [E/I, below] |
| S4 Shock | Outage, breach, audit, new regulation, customer complaint | Everyone at once, plus regulator, auditor, customer | Whoever signed the vendor side of the same service | The back-to-back map: which vendor clause covers which customer promise | The company pays a customer penalty it can't recover from the vendor [P, [Contracko](https://contracko.com/glossary/back-to-back-contracting/index.html.md)] |
| S5 Renewal window | Notice date (often 30–90 days before term end) | Khalid, if he has the date | Majed (performance history), Faisal (budget), Noura (risk changes) | Performance record, original deal rationale, Hijri vs Gregorian date basis [I] | Notice is missed and the contract auto-renews [E, below] |
| S6 Renew / exit / transition | Decision, or the default when nobody decides | Khalid, Faisal approve; Majed migrates | The vendor (exit duties), the customer (continuity), the regulator (data return) | Exit assistance, data return and deletion duties (NCA ECC 4-1-2 [E, [Clyde & Co](https://www.clydeco.com/es/insights/2025/01/saudi-arabia-essential-cybersecurity-controls)]) | Data stays with the old vendor; the next vendor is on worse terms [I] |

## 2. Top 6 handoff failures (Frequency × Severity, 1–5)

| # | Failure | F | S | Score | Basis |
|---|---|---|---|---|---|
| 1 | **Signed terms never reach operations** | 5 | 4 | 20 | F: WorldCC treats it as a systemic pitfall, and "clarity of responsibilities" is its most severe gap [E, WorldCC above]. S: it drives most of the 8.6–11% erosion [I from E] |
| 2 | **Customer promises not backed by vendor terms** | 4 | 5 | 20 | F [I]: every managed-service deal resells vendor capacity. S: the new Saudi GTPL caps delay fines at 15% of contract value [E, [Baker McKenzie](https://www.bakermckenzie.com/en/insight/publications/2026/10/saudi-arabia-key-changes-under-new-government-procurement-law)]. The prime contractor carries any default it cannot recover from the vendor [P, Contracko]. Service levels and credits are the usual mismatch [P, [Sprintlaw](https://www.sprintlaw.co.uk/articles/back-to-back-contracts-key-clauses-risks-and-when-you-need-one)] |
| 3 | **Notice periods missed** | 4 | 4 | 16 | 46% of UK in-house lawyers saw a missed auto-renewal in the last 12 months, at roughly £30k per contract [E, [Legal Futures](https://www.legalfutures.co.uk/latest-news/half-of-in-house-lawyers-say-companies-miss-contract-renewals), vendor-commissioned]. 87% of SaaS deals auto-renew, and about 70% have a 30-day notice window [E, [CloudEagle citing Common Paper](https://www.cloudeagle.ai/blogs/auto-renewal-roulette-how-saas-vendors-extend-contracts-without-your-consent)]. A Hijri term runs ~11 days a year shorter than a Gregorian one, so the date basis matters [I] |
| 4 | **Certificates and insurance lapse** | 4 | 3 | 12 | Only about 25% of vendors met contractual insurance requirements, and ~9% had once complied and then lapsed [E, [PropertyCasualty360/Evident ID](https://propertycasualty360.com/2022/02/22/majority-of-third-party-vendors-arent-meeting-insurance-obligations/?amp=1)]. Expiry dates "sit in spreadsheets with no owner" [P, vendor blogs, weak] |
| 5 | **Amendments not linked to the original** | 4 | 3 | 12 | Practitioners advise updating the master record "immediately" after each amendment [P, [Morgan Lewis](https://morganlewis.com/blogs/sourcingatmorganlewis/2021/07/contract-corner-practical-tips-for-amending-complex-commercial-contracts)]. No survey found. F is inferred from S3 change volume |
| 6 | **A subcontractor breaks data-residency commitments** | 2 | 5 | 10 | Under PDPL, a processor must notify the controller before engaging a sub-processor [P, [PwC](https://pwc.com/m1/en/media-centre/2024/documents/PDPL-Part-3-EN-2nd-Edition.pdf)]. Banks need SAMA no-objection for overseas outsourcing and must govern subcontracting [E, [SAMA](https://www.sama.gov.sa/en-US/RulesInstructions/FinanceRules/Outsourcing%20Rules%20-%20Revised%20v2%20Final%20Draft-Dec-2019.pdf)]. Low frequency, regulator-level severity |

Below the cut: **the negotiator leaves** (3×3=9) and **Arabic and English versions differ** (2×4=8). The negotiator leaving is better seen as an *amplifier* of failures 1–3 than a separate failure. Departing staff take "informal supplier commitments" with them [P, [Procurement for Housing](https://www.procurementforhousing.co.uk/?p=12222)]. On language, Saudi courts generally treat the Arabic text as controlling [P, [Pinsent Masons](https://www.pinsentmasons.com/out-law/analysis/navigating-saudi-civil-transactions-law)]. The risk is that Majed and the vendor work from the English version while the Arabic one binds [I].

## 3. Service blueprint: where nobody owns the information

- **The deal story.** Why a cap or credit was traded away, and what was promised verbally. It sits in Khalid's and Noura's inboxes. Nobody owns it after S1.
- **The cross-contract map.** Which vendor clause backs which customer promise. Legal owns each contract and procurement owns each vendor, but **no one owns the link** [I]. This is the largest blind spot for a services company.
- **The obligation owner.** "Who checks this clause?" is rarely written down. One vendor survey found that when contract data is wrong, 68% say a team *other than Legal* is accountable [E, [Procurement Magazine/Pramata](https://procurementmag.com/news/pramata-procurements-costly-contract-intelligence-gaps), vendor].
- **Facts held by outside parties.** Insurance status, the vendor's subcontractor list and data location all live with the vendor. The company holds only a certificate from the past [I].
- **The amendment chain and the governing language.** These are filed, but not as one connected record.
- **Retrieval at scale.** Gartner reports that only 13% retrieve contract data successfully from decentralised sources [E, [Gartner abstract](https://www.gartner.com/en/documents/7228230)].

Backstage, the Saudi approval hierarchy (delegation of authority) adds people who sign but never operate [I].

## 4. Where the interests conflict

| Decision | Noura (legal) | Khalid (procurement) | Faisal (CFO) | Majed (ops) |
|---|---|---|---|---|
| Renewal | Re-cap the liability, add PDPL terms | Renew and keep the relationship | Cut cost or exit | Continuity, no migration |
| SLA breach | Preserve the claim | Don't sour the vendor | Claim the credits | Fix it quietly and keep going [I] |
| Subcontractor change | Approve under PDPL/SAMA | Accept, keep the price | Indifferent unless a fine is possible | Accept, it's operational |

**How conflicts are resolved today [I, partly E]:** mostly *by default*. The calendar and the auto-renewal clause decide before the four people ever meet. Otherwise the approval hierarchy decides late, on the one figure Faisal can see. One vendor survey found that about 1 in 10 procurement chiefs share no metrics with the CFO [E, [CFO.com/Agiloft](https://www.cfo.com/news/one-in-10-chief-procurement-officers-have-no-shared-metrics-with-cfos-agiloft/830524/)]. Majed's evidence (performance history) rarely reaches the decision.

## 5. How might we…

1. …make sure the person who has to deliver a contract knows what it promises before the first deliverable is due?
2. …see, for each promise to a customer, whether a vendor commitment stands behind it, and where it doesn't?
3. …keep the "why" behind negotiated terms with the company when the negotiator moves on?
4. …make the renewal window a joint decision by all four personas, not a default set by the calendar?
5. …know the current state of facts held by outside parties (insurance, certificates, subcontractors, data location) without relying on a document from the past?
6. …make sure every amendment updates the shared understanding of the contract it changes?
7. …let a non-lawyer like Majed trust which language version binds him and where the versions differ?
8. …bring the operator's performance evidence to the person who decides on renewal?

## 6. The single most important cross-persona moment

**The S1→S2 handover: the moment a signed contract becomes someone's job.**

Reasoning:
- **It is upstream of the top three failures.** Missed operations briefings, uncovered customer promises and missed notices are all set at this moment. Later stages only reveal the failure [I].
- **It is the last moment everyone is present.** Legal, procurement and the counterparty are all engaged at signature. WorldCC says this is exactly when they "exit" [E].
- **It is when the cross-contract map can still be built.** Both the customer deal and the vendor deal are fresh in the negotiators' heads.
- **It is cheap to act on.** Fixing a gap at kickoff costs a conversation. At S4 it costs a penalty [I].

The S5 notice deadline is more visible, but it is a symptom. If the handover held, the deadline would already have an owner.

**Context differences [I]:** retail has more SaaS auto-renewals and less back-to-back risk. Healthcare adds licensing, malpractice insurance and patient-data rules. A government entity is the *customer* side: it buys through Etimad, has fixed notice rules under the GTPL, and carries less auto-renewal risk but heavier audit exposure.
