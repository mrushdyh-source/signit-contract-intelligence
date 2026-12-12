# 03 — Faisal, CFO (also covering COO concerns)

Solution-blind. [n] = source list at end. "Inference" = my reasoning.

## 1. Profile and context
- **Rhythm (inference):** weekly cash and collections; monthly close (median ~6.4 business days, APQC via [14]) and management pack; quarterly board / audit-committee pack; Q4 budget; year-end audit under SOCPA-endorsed IFRS [13].
- **Tools:** ERP (AP, AR, fixed assets, GL), a BI layer, and spreadsheets. Cash forecasting is still mainly run in spreadsheets for many treasury teams [9].
- **Judged on:** no board surprises, clean audit opinion, forecast accuracy, DSO on government and bank receivables, cost. Controller owns close quality; CFO owns narrative and escalations (paraphrase, [14]).

## 2. How contract information reaches him today
- **From whom:** procurement (vendor spend), legal (disputes), sales/delivery (customer contracts), AP (invoices).
- **How late:** over half of finance teams see a commitment only at approval or later; under 20% before the request; 89% of confident leaders still had a late-visibility event in 12 months (n=257) [1]. A 90-day renewal view can miss the notice window [1].
- **Form:** a PO or invoice in the ERP, email, a renewal spreadsheet, the controller's lease schedule. The bilingual, sometimes Hijri-dated contract itself rarely reaches finance (inference).

## 3. Jobs to be done
**Functional**
- When I close the year, I want a complete list of commitments and leases, so I can sign the statements without a late audit adjustment.
- When I build the cash forecast, I want dated payment obligations and realistic government collections, so I can plan funding.
- When a bank customer asks about our third parties, I want to show which contracts carry the required cyber and data clauses, so I can keep the customer.
- When I prepare the board pack, I want exposure by vendor, customer and type, so I can answer concentration questions on the spot.

**Emotional**
- When the board or auditor asks, I want to already know, so I can feel in control, not exposed.

**Social**
- When I present to the audit committee, I want my numbers to tie to the ERP and the auditor's view, so I am seen as the one whose figures are never wrong.

## 4. Role across S1–S6
| Stage | Faisal's role | Decider or informed |
|---|---|---|
| S1 Signed and filed | Needs commitment value, lease test, payment terms | Informed (often not at all) |
| S2 Obligations start | PO raised, lease capitalised | Informed; decides lease accounting |
| S3 Running | Escalations, credits owed, receivables | Informed; decides accruals |
| S4 Shock | Vendor failure, dispute, audit finding, payment freeze | **Decider**: provisions, disclosure, funding |
| S5 Renewal window | Budget impact, negotiation mandate | **Decider** above authority limit |
| S6 Renew / exit | Exit cost, write-offs | **Decider** with CEO |

He decides in S4–S6 but is blind in S1–S3, where the facts he later needs are created (inference).

## 5. Pains ranked (Frequency × Severity)
| # | Pain | F | S | Score | Basis |
|---|---|---|---|---|---|
| 1 | Commitments reach finance late | 5 | 4 | **20** | Weekly; [1]. Severity: forecast/budget misses, not fatal alone. |
| 2 | Government receivable timing unpredictable in cash forecast | 4 | 4 | **16** | Auditors of a Saudi IT firm noted government collection delays [10]; no late-payment interest, limited right to suspend public-benefit work [6]. Payment orders cut from 45 to 22 working days from ~Jan 2027 [5]: unproven. |
| 3 | Lease and commitments completeness at year-end (IFRS 16) | 3 | 5 | **15** | Lease identification most-cited IFRS 16 issue [2]; 49% top concern embedded leases (KPMG 2017) [3]; they sit in service contracts run by operations [4]. Saudi: since 25 Sep 2025 leases auto-renew unless ≥60 days' notice; Riyadh rents frozen 5 years [7], changing lease term and escalations. S5 = audit adjustment. |
| 4 | Value leaks: wrong escalations, unclaimed credits/penalties, unwanted renewals | 4 | 3 | **12** | Value erosion ~9% (WorldCC, secondary) [8]; 52% failed to collect a contractual remedy last year (n=2,005) [11]. |
| 5 | Contract figures do not reconcile to the ERP | 4 | 3 | **12** | Data collated from disparate sources, spreadsheets dominate [9]. |
| 6 | Cannot evidence compliance posture to bank customers / regulators | 2 | 5 | **10** | SAMA CSF 3.4.2: cyber controls before, during, on exit of outsourcing [12]; NCA ECC 4-1-2 minimum third-party clauses [15]; PDPL enforced Sep 2024 [16]. Rare, but losing a bank is severe. |
| 7 | Concentration risk invisible (one hosting provider behind many contracts; few big government customers) | 2 | 4 | **8** | A Saudi listed IT firm reports moving "from concentration to diversification" after lower government revenue [10]; vendor side is inference. |

## 6. Fears and politics
- **Top fear: the board or auditor finds it first.** An unknown commitment, lease or penalty surfaces in an audit query or board question; auditors search contracts and minutes for unrecorded commitments [17].
- **Numbers that don't reconcile:** two totals for one vendor in one meeting destroys credibility (inference).
- **Being last to know:** operations and procurement sign; finance learns at invoice [1][4].
- **Politics:** chasing other functions for contract data feels like policing; 61% of procurement teams keep separate scorecards from finance day-to-day [11].
- **Saudi specifics:** under the Civil Transactions Law (16 Dec 2023) courts may reduce agreed damages on petition; how far is disputed [18], so penalty exposure is uncertain. ZATCA Phase 2 e-invoicing fines are a known compliance line (amounts vary by source) [19].

## 7. What trust means for AI-derived numbers
- **Reconciliation first:** an AI total is believed only if it ties to the ERP (vendor master, POs, GL) or differences are explained (inference; EY: finance must own, understand and challenge its data, paraphrase [20]).
- **Provenance:** every figure traceable to clause, page and language version, so the auditor can re-perform it (inference).
- **Understanding how it works:** Gartner reports CFOs want to understand how the technology works before trusting it (paraphrase, [21]).
- **Completeness over precision:** an accurate total from 80% of contracts, shown as 100%, is worse than none (inference).
- **Materiality:** he accepts uncertainty below a threshold, not above it (inference).

## 8. Adoption
Inference: minutes a week himself; deeper use by his controller and FP&A, who build his packs. Channel: board pack, Excel export, email, a pre-meeting note; not a new daily destination. Moments: close, budget, board, audit, crises.

## 9. Moments that matter
1. **Year-end audit (commitments / lease note)** — a miss becomes an audit finding.
2. **Quarterly board / audit-committee pack** — exposure and concentration asked out loud.
3. **Budget season and cash forecast** — renewals, escalations and government collection timing set next year.
(Runner-up: a vendor failure or a bank's third-party audit.)

## 10. How might we…
1. HMW let finance see a commitment when it is created, not invoiced? (Pain 1)
2. HMW make the year-end lease and commitments population demonstrably complete? (Pain 3, Moment 1)
3. HMW reflect contract payment terms and real government payment behaviour in the cash forecast? (Pain 2, Moment 3)
4. HMW make every contract-derived number traceable to its source and reconciled to the ERP? (Pain 5, §7)
5. HMW turn credits and penalties owed to us into money collected? (Pain 4)
6. HMW answer a bank customer's third-party compliance question in hours, not weeks? (Pain 6)
7. HMW surface hidden dependence on a single vendor or customer before the board asks? (Pain 7, Moment 2)

## 11. New risks a contract-intelligence system would create for him
- **False completeness:** a register that looks complete invites reliance by him and the auditor; a missing contract becomes his failure.
- **Constructive knowledge:** a flagged-and-ignored risk means "we knew" (inference).
- **A second source of truth** against the ERP.
- **Data residency and confidentiality:** personal data and pricing under PDPL and NCA hosting rules [15][16].
- **Automation bias:** extractions accepted unchecked.
- **Bilingual or Hijri-dated terms** misread (Hijri year 10–11 days shorter) [22].

**Other company types (inference):** retail is store-lease heavy, so IFRS 16 dominates; healthcare adds payer contracts and health regulation; a government entity cares about budget appropriation and Etimad, not receivables risk.

## Sources
1. Zone & Co, Spend Visibility Report 2026 — https://www.zoneandco.com/reports/spend-visibility-report-2026
2. EFRAG preparers' survey on IFRS 16 — https://efrag.org/system/files/sites/webpublishing/Meeting%20Documents/2312131633450944/07-02%20-%20Summary%20of%20responses%20-%20EFRAG%20Preparer%27s%20Survey%20on%20IFRS%2016%20Leases%20-%20EFRAG%20FR%20TEG-User%20Panel%20joint%20meeting%2024-05-14.pdf
3. KPMG via ELFA, "Finding the hidden lease" — https://www.elfaonline.org/communications/july-august-september/finding-the-hidden-lease
4. BDO, Identifying embedded leases — https://www.bdo.com.au/en-au/blogs/corporate-reporting/identifying-embedded-leases
5. Saudi Gulf Projects, new procurement rules (7 Dec 2026) — https://www.saudigulfprojects.com/2026/12/saudi-government-procurement-regulations-contractors-payment-22-days/
6. DLA Piper, Security of payment: Saudi Arabia (2025) — https://www.dlapiper.com/en/insights/publications/global-construction-bulletin/2025/september-2025/security-of-payment-saudi-arabia
7. King & Spalding, rent controls and automatic lease renewal — https://www.kslaw.com/Insights/Articles/saudi-arabia-introduces-rent-controls-and-automatic-lease-renewal
8. WorldCC / Ironclad summary of ROI of Contracting Excellence — https://ironcladapp.com/resources/articles/key-takeaways-from-the-roi-of-contracting-excellence-2026-report ; Legal Dive — https://legaldive.com/news/contract-value-erosion-CLM-software-contracts-contracting/688790
9. Deloitte Global Treasury Survey 2024 — https://www2.deloitte.com/content/dam/Deloitte/us/Documents/Advisory/us-global-treasury-survey-2024.pdf
10. Saudi Exchange filings (Al Moammar FY2022; DRC FY2025) — https://www.saudiexchange.sa/Resources/fsPdf/1361_0_2023-03-01_09-41-43_En.pdf ; https://www.saudiexchange.sa/Resources/fsPdf/24435_6726_2026-03-30_09-43-44_en.pdf
11. CFO.com on Agiloft Procurement Pulse (Sep 2026) — https://www.cfo.com/news/one-in-10-chief-procurement-officers-have-no-shared-metrics-with-cfos-agiloft/830524/
12. SAMA rulebook, 3.4.2 Outsourcing — https://rulebook.sama.gov.sa/en/node/3969
13. IFRS Foundation, Saudi Arabia profile — https://www.ifrs.org/content/dam/ifrs/publications/jurisdictions/pdf-profiles/saudi-arabia-ifrs-profile.pdf
14. Umbrex CFO handbook, board pack and close — https://umbrex.com/resources/chief-financial-officer-handbook/board-audit-committee-reporting-packboard-audit-committee-reporting-pack/
15. NCA ECC — https://nca.gov.sa/ecc-en.pdf ; NCA third-party policy template — https://cdn.nca.gov.sa/api/files/public/upload/e1304ba0-3d66-42b1-925a-5783bdfd8b44_POLICY_Third_Party_Cybersecurity_template_en-.pdf
16. CMS, SDAIA rules and PDPL enforceable — https://cms.law/en/int/expert-guides/cms-expert-guide-to-data-protection-and-cyber-security-laws/saudi-arabia
17. CPA Journal, search for unrecorded liabilities — https://www.cpajournal.com/tag/unrecorded-liabilities/
18. Freshfields / Gibson Dunn on liquidated damages under the Civil Transactions Law — https://riskandcompliance.freshfields.com/post/102j2mg/riyals-on-the-line-liquidated-damages-under-the-saudi-civil-transactions-law ; https://www.gibsondunn.com/liquidated-damages-made-simple-what-saudi-arabia-civil-transactions-law-says/
19. ZATCA Phase 2 notice — https://zatca.gov.sa/en/MediaCenter/News/Pages/E-Invoicing-Phase-2-ntegration.aspx ; Tally (vendor) — https://tallysolutions.com/mena/saudi-vat/zatca-phase-2-penalties-what-saudi-small-business-must-know/
20. EY, why cash forecasts fall short — https://www.ey.com/en_be/insights/assurance/why-do-cash-flow-forecasts-fall-short-of-their-potential
21. Gartner, finance AI adoption 2025 — https://www.gartner.com/en/newsroom/press-releases/2025-11-18-gartner-survey-shows-finance-ai-adoption-remains-steady-in-2025 ; CFO.com — https://www.cfo.com/news/for-cfos-digital-transformation-requires-letting-go/655047/
22. Arab News, Gregorian calendar for official dealings — https://www.arabnews.com/node/2401501
