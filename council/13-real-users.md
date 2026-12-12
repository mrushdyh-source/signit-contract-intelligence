# 13 — Real users: Noura (legal), Khalid (procurement), Faisal (CFO)

Setting: a Saudi retail + logistics group, ~2,000 staff. The logistics arm sells 3PL/last-mile services and subcontracts trucks, warehouses and software. The retail arm buys from about 180 vendors.

Evidence used: WorldCC finds firms lose about 9% of contract value to poor contract management, and its newer figure is 11%. Most firms do not measure this loss ([WorldCC 2025](https://info.worldcc.com/contract-management-aug-2025), [Digital Journal on 11%](https://www.digitaljournal.com/business/contracts-signed-value-lost-how-businesses-are-leaking-11-of-spend/article)). Vertice reports that 89% of SaaS contracts auto-renew and that 70% of tail-spend renewals pass with no review ([Vertice](https://www.vertice.one/blog/saas-renewal-best-practices)). Vertice sells a product in this space, so read its numbers as a direction only. In a vendor survey, 77% of in-house lawyers said they had lived through a failed legal-tech rollout ([Artificial Lawyer](https://www.artificiallawyer.com/2022/05/23/77-of-inhouse-lawyers-experience-failed-legal-tech-projects/)). People kept working outside CLM tools after pilots ([Legal Dive](https://www.legaldive.com/news/what-to-do-when-your-clm-integration-suffers-a-rough-debut/726665/)). Saudi PDPL transfer rules require SCCs and a risk assessment before personal data leaves the Kingdom ([King & Spalding](https://www.kslaw.com/insights/articles/international-personal-data-transfers-under-saudi-arabias-data-protection-law), [Baker McKenzie](https://insightplus.bakermckenzie.com/bm/data-technology/saudi-arabia-updates-data-transfer-regulations-and-introduces-the-first-set-of-standard-contractual-clauses)).

---

## Noura — in-house counsel

**Top 3 real pains**
1. **"Which version is actually in force?"** The signed copy sits in someone's inbox. Amendments, side letters and renewals are not linked to the main contract. The Arabic and English texts differ, and she has to find the clause that says which language prevails.
2. **Interruptions.** The business keeps asking the same questions: "Can we exit Aramex early?" and "Are we allowed to share this data with the vendor?" Every answer means opening PDFs again from scratch.
3. **PDPL remediation backlog.** Since enforcement began she has had to answer, across all vendors, who processes personal data and where they store it. The answer lives in a few hundred unread DPAs.

**Reaction**
- *Day 1:* Question → grid, with each cell opening the clause in Arabic and English side by side. This is the only feature she would open without being asked.
- *Ignores:* decision cards. They are not her decisions.
- *Threat:* business users getting legal answers without her ("the system said we can cancel"). An AI reading of a termination clause turns into her liability. She will block any rollout in which non-lawyers see interpretations she has not signed off.
- *Annoyed by:* the gap detector's hosting-uptime example. "We are a logistics company, not a SaaS company."

**Trust in AI extraction:** Low at first. She will test it on 20 contracts she knows by heart, and one confident wrong answer kills it. She trusts the tool when it shows the clause, reads the contract *as amended* (the latest amendment wins), and says "not found" instead of guessing. She also needs to know it runs in KSA and does not train on their data. The prototype's free Gemini tier would fail her procurement review for real contracts, so the doc has to say so plainly.

**Would champion it if:** it had a **"legal-verified" status**. Business users see only answers she has approved, and each answer comes with the clause. The tool should cut down her inbox, not route around her.

---

## Khalid — procurement & vendor manager

**Top 3 real pains**
1. **Expiring paper that is not the contract.** Bank guarantees, insurance certificates, CR, VAT and Zakat certificates, Nitaqat status. These expire every week and nobody tracks them.
2. **Missed notice windows, and nobody to ask.** The business owner who requested the vendor has left. He does not know whether the warehouse still uses the vendor, so the contract renews by default.
3. **No leverage at renewal.** SLA failures live in warehouse managers' WhatsApp chats, not in any system. Price increases get applied without anyone checking the contract's escalation formula.

**Reaction**
- *Day 1:* the 90-day renewal list as decision cards, plus the notice-deadline date calculated for him, with the Hijri/Gregorian and business-day rules shown.
- *Ignores:* clause grids and the gap detector.
- *Threat:* the "leverage: price vs similar contracts" panel. If the CFO can see it, it shows which of Khalid's past renewals were above benchmark. Owner assignment also worries him: if every unowned commitment lands on him, the tool becomes his punishment.
- *Annoyed by:* another login. He lives in Outlook and Excel. "SLA breaches" as leverage is a promise the product cannot keep, because breach data is operational and integrations are out of scope.

**Trust in AI extraction:** He will check dates against the PDF for the first few months. One wrong notice date that costs a renewal is the end of it. He trusts it when it shows its working ("expiry 30 Jun 2027 − 90 days notice = 1 Apr 2027; clause 14.2") and when corrections stick.

**Would champion it if:** "Cancel" did the whole job in one click: draft the Arabic non-renewal notice, send it signed through Signit, and keep proof of delivery. That loop belongs to Signit and no repository tool closes it. Add a weekly Outlook digest and an Excel export.

---

## Faisal — CFO

**Top 3 real pains**
1. **Commitments that are not in the ERP.** Minimum volumes, take-or-pay warehouse and fleet leases, and price escalations. At year-end the auditors ask for the commitments note and the IFRS 16 lease list, and finance scrambles.
2. **Tax and contingent exposure hidden in clauses.** VAT-inclusive vs VAT-exclusive pricing, withholding tax on foreign vendors with no gross-up clause, penalties, and guarantees given.
3. **Concentration.** Dependence on one last-mile carrier or one WMS vendor, with no view of exit terms.

**Reaction**
- *Day 1:* the weekly "what changed / what needs my decision" view, used for 5 minutes.
- *Ignores:* everything below SAR 1M.
- *Threat:* low, with one exception. A logged "CFO was alerted on X on date Y" is a record that can be discovered later. That cuts both ways.
- *Annoyed by:* any total that does not match finance's number. "SAR 412M committed" that disagrees with SAP gets thrown out on day one. With no ERP link, he cannot reconcile it.

**Trust in AI extraction:** He trusts what traces back. Every figure must drill down to the contracts and clauses behind it, and each must be marked verified by legal or procurement. AI-only figures should be shown as estimates.

**Would champion it if:** it produced an **auditor-ready commitments schedule**: contractual commitments, lease candidates and guarantees, each linked to its source. That is a deadline he faces every year, not a dashboard he might open.

---

## Across personas

**Is "Commitment with an owner and a clock" the right core?** Half right. It is the right *atom* for alerts and actions, but no persona *navigates* by commitment:
- Khalid and Faisal think in **vendors** (counterparty plus every contract, amendment, guarantee and certificate).
- Noura thinks in **questions/risk**.
- The output they all want is a **decision with evidence**.

Recommended framing: **Vendor as the home, Commitment as the atom, Decision as the output.**

"Owner" is the hard part, not the clock. Owner fields are empty or stale in real life. Signit can *infer* an owner from who requested and who signed, and that is a real advantage. Most commitments are dull (payment terms), so the tool should surface only the four clocks that bite weekly: notice deadlines, guarantee and certificate expiry, price-escalation dates and PDPL data clauses.

**Is the back-to-back gap real or a rarity?** Real but narrow. The logistics arm genuinely has client SLAs and liability caps that are not passed down to subcontracted carriers and warehouses ([Morgan Lewis on retail subcontractor gaps](https://www.morganlewis.com/blogs/sourcingatmorganlewis/2025/08/from-checkout-to-crisis-subcontractor-risk-in-retail-contracts); [Brodies: gaps are often seen only after signing](https://brodies.com/insights/oil-and-gas/whos-left-holding-the-risk-when-a-contract-chain-breaks/)). Two limits apply:
- It covers dozens of contract pairs, not thousands, and gets checked when a deal is signed or an incident happens, not weekly.
- The hard part is **linking** which vendor contract supports which client contract. No metadata records that link, and an AI guess needs Noura to confirm it.

Keep it as one demo flow, not the core. Use local examples: a goods-in-transit liability cap (client SAR 500k vs carrier SAR 100k) and a WMS vendor storing customer data outside KSA. The **PDPL residency check across all vendors** is the more frequent and more urgent version of the same idea.

**Signature-time capture:** a smart Signit hook with a blind spot. Executives sign on their phones and will click through five confirmations. The *requester* should confirm the terms, not the signer. It also does nothing for the backlog of legacy PDFs, which is where the risk is today.

**Who opens it first, who pays?**
- Khalid opens it first and most often: renewals, every week.
- Noura decides whether it is allowed to exist, because she owns the repository and the trust question. If she says no, it dies.
- Usually the General Counsel's budget pays, since that buyer already uses Signit. The CFO approves it when the case is made in money: avoided auto-renewals, unchecked price increases, and an audit schedule produced in days instead of weeks.

Expect the question "Why not the Ariba contracts module?" The answer is Arabic-first extraction, legacy PDFs, and the signed-notice loop.
