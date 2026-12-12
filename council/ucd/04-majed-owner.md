# 04 — Majed, IT service manager (the obligation owner)

Solution-blind. "Inference" = my reasoning. No verbatim quotes; paraphrases marked. Reddit searches returned nothing usable, so evidence is practitioner press, regulators and vendor research (read critically).

## 1. Profile and context
- **Role:** Runs delivery for 2–4 accounts (a bank, a ministry) and the vendors underneath. Team of 8–20, some subcontracted (inference). Service delivery and facilities managers share this shape.
- **Tools:** ITSM (ServiceNow/Jira) holds SLA timers, with customer SLAs, OLAs and vendor *underpinning contracts* as separate types [1]; Teams and email carry the rest; Excel tracks certificates. Knowledge workers average 117 emails and 153 Teams messages a day [2].
- **Judged on:** SLA attainment, penalty and credit totals, audit findings, customer satisfaction (inference). Green dashboards can hide unhappy customers ("watermelon effect") [3].

## 2. How he learns what a contract requires
He rarely sees the signed contract; he gets a handover deck, an SOW extract or an email. Late sales commitments scatter across email, redlines, CRM notes and memory (paraphrase, [4]); handover quality rarely affects sales pay (paraphrase, [5]). 76% of employees don't know who owns contracts [6]; ~88–90% of business users find contracts hard or impossible to understand [7]. So he learns obligations **late and second-hand**: at kickoff, when a customer cites a clause, or when an auditor asks (inference).

## 3. Jobs to be done
**Functional**
- When an account goes live, I want to know every commitment my team must meet (targets, reports, data rules, people), so I can set up ITSM, staffing and reports on day one.
- When a vendor's outage breaks my customer SLA, I want to know what the vendor owes us and by when we must claim, so I can recover the money before the window closes.
- When an auditor or a bank asks for proof, I want to find the right certificate, report or log fast, so I can answer without a scramble.

**Emotional**
- When a customer escalates, I want to be sure of what we actually promised, so I can push back calmly instead of guessing.

**Social**
- When a breach is reviewed, I want the record to show I acted on what I knew, so I am not blamed for a promise I never saw.

## 4. Role across the lifecycle
| Stage | Does | Thinks / feels | Handoffs |
|---|---|---|---|
| S1 Signed | Usually not involved | "What did sales sign us up for?" Anxious | Sales → him (thin) |
| S2 Obligations start | Builds SLA timers, report templates, escalation matrix, vendor contacts | Rushed; reads only the SLA schedule | Legal/procurement → him; him → engineers |
| S3 Running | Monthly reports, credits, certificate and insurance renewals, data-handling checks | Routine with spikes; admin load | Him ↔ vendors, finance (credits) |
| S4 Shock | Incident, outage, audit, complaint; gathers evidence, works out who owes whom | Stressed, exposed | Him → legal, execs, customer |
| S5 Renewal | Gives performance history; flags vendor gaps | Asked late, if at all (inference) | Him → procurement |
| S6 Exit/transition | Runs transition, data return or deletion, knowledge transfer | Tedious; data-deletion risk | Him ↔ outgoing/incoming vendor |

## 5. Pains (Frequency × Severity)
| # | Pain | F | S | Score | Basis |
|---|---|---|---|---|---|
| 1 | **Obligations nobody told him about** (reports, response times, staffing, residency) | 4 | 5 | **20** | F: every new contract has a handover [4][5][6]. S: a missed obligation can trigger penalties or termination |
| 2 | **Paying service credits / penalties while not claiming vendor credits** | 4 | 4 | **16** | Vendor credits are not automatic; customer must claim within a window with evidence [8][9]. New Saudi procurement law caps delay fines at 15% for non-supply contracts [10]. Leakage ~9% of contract value [11] |
| 3 | **Sales promise exceeds vendor guarantee** (back-to-back gap) | 3 | 5 | **15** | Weaker vendor targets than the customer SLA leave no recourse when the vendor fails [12]; some promised SLAs are impossible given supplier SLAs (paraphrase, [13]). F=3: not every contract, but structural |
| 4 | **Audit evidence scramble** | 3 | 4 | **12** | SAMA requires right-to-audit and SAMA access in outsourcing contracts [14]; NCA ECC 4-1 requires cyber clauses in third-party contracts [15]; auditors find folders of unopened vendor SOC 2 reports (paraphrase, [16]) |
| 5 | **Certificates and insurance expiring unnoticed** (ISO 27001, SOC 2, vendor insurance) | 4 | 3 | **12** | Tracked in spreadsheets with no owner or follow-up proof [16][17] |
| 6 | **Contract terms don't map into ITSM** (business hours, pause rules, definitions) | 3 | 3 | **9** | Mapping SLA/OLA/UC terms into ServiceNow is hard when terms are imprecise (paraphrase, [18]) |
| 7 | **Green SLA, angry customer** | 3 | 3 | **9** | Watermelon effect [3] |

## 6. Fears and politics
- **Top fear: blamed for a breach he didn't know about.** The contract was negotiated without him; the incident review lands on him. Some contracts treat the provider's own SLA report as the only record (paraphrase, [9]), so weak data means he loses.
- In multi-vendor outages each vendor brings its own timeline [19]; he sits in the middle.
- **Extra admin:** any "contract" chore competes with incidents; becoming legal's data-entry clerk is a real fear (inference).
- **Politics:** calling out a sales overpromise is risky; "knowing the contract" is status (inference).
- Saudi PDPL's 72-hour breach notice by the controller [20] puts his team on the clock during a bank customer's incident.

## 7. Understanding an obligation without legal text
He needs: **who does what, by when, measured how, what happens if missed, and what we can claim from whom.** Numbers and dates, not clauses, in Arabic and English.
Trust comes from (inference): the exact clause one step away; agreement with the ITSM figure, or a flag where they differ; knowing whether legal confirmed it; saying plainly when something is unclear or missing. One wrong number in front of a bank customer would end his trust.

## 8. Adoption
- Another tool to log into: unlikely to be opened unprompted (inference, given overload [2]).
- **Channels:** Teams, email, and the ITSM ticket or SLA record he already works in.
- **He'd click** something tied to a live event (incident, audit request, certificate expiring, vendor claim deadline), not a general contract summary.

## 9. Moments that matter
1. **Kickoff (S2):** first sight of the full commitments; getting it right prevents a year of surprises.
2. **Vendor outage breaks a customer SLA (S4):** knowing within hours what we owe, what the vendor owes us, and the claim deadline.
3. **Audit or evidence request (S4):** finding proof (certificate, report, data-location record) in minutes, not a week.

## 10. How might we…
1. HMW make sure the person delivering a contract knows every commitment before day one? (Pain 1, Moment 1)
2. HMW connect what we promise customers with what our vendors promise us, so gaps show up before they bite? (Pain 3)
3. HMW make sure money owed to us under vendor SLAs is claimed in time? (Pain 2, Moment 2)
4. HMW help Majed answer an auditor with evidence in minutes? (Pain 4, Moment 3)
5. HMW keep certificates and insurance current without a spreadsheet nobody owns? (Pain 5)
6. HMW let non-lawyers trust a plain summary while staying one step from the original clause? (Section 7)
7. HMW give Majed a record that shows what he was told and when? (Fear)

## 11. Risks to him if such a system existed
- A wrong or missing obligation is *more* dangerous once he relies on it and stops asking legal.
- More alerts in an overloaded day; real warnings get lost.
- Visibility cuts both ways: management sees what he "should have known", more accountability without more authority.
- He becomes the data-entry owner for contract upkeep.
- Exposed sales overpromises pull him into internal conflict.

**Other company types:** retail shifts to leases and logistics SLAs; healthcare adds life-critical equipment and patient-data duties; in a government entity he is the customer, enforcing vendor penalties, with no back-to-back gap (inference).

## Sources
[1] https://www.servicenow.com/docs/bundle/washingtondc-it-service-management/page/product/service-level-management/task/t_CreateAnSLADefinition.html
[2] https://microsoft.com/en-us/worklab/work-trend-index/breaking-down-infinite-workday
[3] https://workativ.com/it/blog/watermelon-effects-itsm (vendor)
[4] https://www.bitrix24.com/articles/service-delivery-handoff-context-dying-after-closed-won.php (vendor)
[5] https://blog.rocketlane.com/blogs/sales-to-customer-success-handoff (vendor)
[6] https://newsroom.workday.com/2025-07-09-New-Workday-Report-Unmanaged-Contracts-Result-in-Significant-Financial-Losses-and-Undiscovered-Business-Value (vendor survey)
[7] https://worldcc.com/Advocacy/Simpler-Contracts-by-Design ; https://www.iicj.net/paper/1509
[8] https://isg-one.com/articles/service-credits-won-t-save-you--the-reality-of-network-slas
[9] https://www.cio.com/article/3603508/sla-service-level-agreement-mistakes.html
[10] https://www.clydeco.com/en/insights/2026/10/saudi-arabia-new-government-tenders-procurement
[11] https://info.worldcc.com/contract-management-aug-2025
[12] https://www.xurrent.com/glossary/underpinning-contract (vendor)
[13] https://dev.to/anderson_leite/your-sla-maybe-is-a-lie-why-most-companies-get-rto-rpo-and-service-level-agreements-wrong-229c
[14] https://rulebook.sama.gov.sa/en/entiresection/3966
[15] https://cdn.nca.gov.sa/api/files/public/upload/86e09090-44e4-481f-bc28-355673607654_ECC--2024-EN.pdf ; https://www.bclplaw.com/print/v2/content/1583739/when-compliance-creates-friction.pdf
[16] https://safe.security/resources/insights/soc-2-third-party-requirements/ (vendor)
[17] https://vendorfi.pages.dev/blog/vendor-compliance-document-expiry-calendar/ (vendor)
[18] https://sii.pl/blog/en/servicenow-and-sla/
[19] https://itsm.tools/when-three-different-vendors-each-say-the-outage-isnt-their-fault/
[20] https://insightplus.bakermckenzie.com/bm/data-technology/saudi-arabia-publishes-guidance-on-data-breach-notification
