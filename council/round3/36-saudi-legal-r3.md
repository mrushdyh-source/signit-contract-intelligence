# 36 — Saudi Legal & Compliance Accuracy Review (Round 3)

**Target:** `story.html` ("The One Story" — bank customer contract ← hosting vendor)  
**Verdict:** **MODIFY** — The Saudi enterprise scenario is genuinely authentic and high-leverage, but five claims overstate statutory rules or miss recent 2025–2026 Saudi legal changes, and several UI copy lines state legal conclusions the prototype must not make.

---

## 1. Claim-by-Claim Legal Audit

### 1. SAMA Data Residency & Breach Notification (Bank Outsourcing / Cloud)
- **Claim in `story.html`:** Bank contract (*Masraf Al-Rimal*) mandates "data inside KSA only (SAMA)" and "72-hour breach notification"; CloudPeak's Bahrain backup "violates the in-Kingdom requirement."
- **Rating:** **OVERSTATED** (data residency) + **WRONG/MISALIGNED** (72-hour bank breach clause).
- **Legal reality:** Under SAMA's *Rules on Outsourcing* and *Cyber Security Framework (CSF)*, SAMA-regulated financial institutions must host core data, transaction logs, and disaster-recovery backups physically within KSA *unless* they obtain explicit prior written SAMA approval/no-objection ([SAMA/Google Cloud KSA compliance](https://cloud.google.com/security/compliance/sama), [Kiteworks SAMA guide](https://www.kiteworks.com/regulatory-compliance/sama-cyber-security-framework/)). Separately, **72 hours is the PDPL/SDAIA ceiling** — not SAMA's. Under SAMA CSF Domain 3, banks face much tighter regulatory reporting windows for critical/high cyber incidents (typically **1–6 hours** initial notice for critical, **24 hours** for high; NCA mandates 2 hours for critical infrastructure) ([Cybersilo SAMA CSF](https://cybersilo.tech/), [ITButler SAMA](https://itbutler.sa/)). A Saudi bank's managed-IT contract would require vendor notification in hours (e.g., 4–12 hours), not 72 hours.
- **Safe wording:**
  - *Doc:* "SAMA's Rules on Outsourcing and CSF require in-Kingdom hosting for primary data and DR backups unless prior SAMA written no-objection is obtained."
  - *Prototype UI:* Never output "Violates SAMA." Output: `"Contractual mismatch: Bank Clause X requires KSA-only storage; CloudPeak Clause Y replicates backups to Bahrain — flag for Legal/Compliance review prior to go-live."` Change the bank contract's breach notice to **4–12 hours** (for SAMA readiness) and keep **72 hours** strictly for PDPL/SDAIA references.

### 2. PDPL Cross-Border Data Transfer
- **Claim in `story.html`:** Groups PDPL with SAMA localization risks ("مخالفات SAMA وPDPL").
- **Rating:** **OVERSTATED** if treated as an absolute localization ban.
- **Legal reality:** Under the Saudi *Personal Data Protection Law* (enforceable Sept 2024) and its *Regulation on Personal Data Transfer Outside the Kingdom*, cross-border transfer is **not** strictly prohibited. It is permitted via (a) SDAIA adequacy decisions, (b) appropriate safeguards (SDAIA-approved Standard Contractual Clauses, Binding Corporate Rules, or recognized certifications), or (c) narrow statutory derogations ([DLA Piper PDPL](https://www.dlapiperdataprotection.com/), [SDAIA](https://sdaia.gov.sa/)). PDPL Art. 20 / Impl. Regs Art. 24 set the **72-hour** SDAIA breach notification window.
- **Safe wording:** Keep SAMA localization and PDPL transfer rules distinct. Prototype output: `"Personal data backup outside KSA (Bahrain, Clause Y) — verify PDPL transfer mechanism (adequacy/SCCs) and SAMA no-objection with DPO/Legal."`

### 3. "Arabic Text Governs" in Bilingual Saudi Contracts
- **Claim in `story.html`:** Notice is 60 days in English vs. 90 days in Arabic, and "Arabic governs."
- **Rating:** **CORRECT (when tied to a contractual precedence clause); OVERSTATED if implied as a blanket statute.**
- **Legal reality:** Arabic is the official language of Saudi courts under the *Basic Law* and *Law of Commercial Courts* (foreign documents require certified Arabic translation), and courts lean on the Arabic text if a bilingual contract is silent ([Pinsent Masons](https://www.pinsentmasons.com/)). However, statutory "Arabic alone prevails" applies strictly to specific instruments (e.g., employment contracts under the Labor Law, MoC corporate filings). In B2B commercial contracts, Arabic prevails primarily via a standard **Precedence Clause** enforced under the Civil Transactions Law.
- **Safe wording:** Always cite the contract's extracted clause: `"Governing language: Arabic (per Clause 18.2). English text differs (60d vs. 90d) — confirm with Legal."`

### 4. Registered Mail vs. Email Notice Validity
- **Claim in `story.html`:** "Notice must be by registered mail, email won't count" ("الإيميل مش هيتحسب").
- **Rating:** **OVERSTATED** (too absolute as a legal conclusion).
- **Legal reality:** Under the *Civil Transactions Law*, courts generally enforce contractually agreed notice formalities, so emailing when registered mail is stipulated creates serious risk of a defective notice. However, the *Electronic Transactions Law (M/18)* and *Law of Evidence (M/43, Arts. 53–55)* give digital correspondence equal evidentiary weight to paper ([Legal 500 Saudi Evidence](https://www.legal500.com/)). An email with proven delivery/acknowledgment is contestable rather than automatically void.
- **Safe wording:** Replace "email won't count" with: `"Clause X requires registered mail/courier. Email notice risks being challenged as non-compliant — prepare physical notice and confirm with Legal."`

### 5. Saudization (Nitaqat) Certificate Validity for Subcontractors
- **Claim in `story.html`:** Subcontractor's Saudization certificate expires every 3 months and is checked in bank audits.
- **Rating:** **CORRECT.**
- **Legal reality:** MHRSD/Qiwa Nitaqat certificates are valid for **3 months** from issuance and renew online if compliance holds ([Qiwa/Lendo KSA](https://lendo.sa/)). Banks and large Saudi enterprises routinely audit prime and subcontractor Nitaqat compliance.
- **Safe wording:** Cite the specific bank contract obligation requiring valid subcontractor Nitaqat certificates and track the 3-month renewal window.

### 6. GOSI, ZATCA, and Commercial Registration (CR) Vendor Documents
- **Claim in `story.html`:** Mentions Saudi vendor compliance documents and insurance (Table row 3).
- **Rating:** **CORRECT in concept — WATCH OUT FOR 2025 CR LAW.**
- **Legal reality:**
  - **GOSI e-Certificate:** Short-term validity (typically **30 days**), regenerated via [gosi.gov.sa](https://www.gosi.gov.sa/).
  - **ZATCA Zakat/Tax Certificate:** Typically **~1 year**, tied to annual filing (due within 120 days of fiscal year-end) ([zatca.gov.sa](https://zatca.gov.sa/)).
  - **Commercial Registration (CR):** Under the new *Commercial Register Law* (effective **April 3, 2025**), CRs **no longer have expiry dates**. Companies instead complete an **annual electronic data confirmation** on their CR anniversary via the Saudi Business Center (`business.sa`), with a 90-day grace period before suspension ([CorpSec KSA](https://corpsec.io/)).
- **Safe wording:** In the dataset/UI, track **"Annual CR confirmation due"** rather than "CR expired." That single detail proves authentic 2025–2026 Saudi domain fluency.

### 7. GTPL Delay Penalties ("Up to 15%")
- **Claim in `story.html`:** "Delay penalties in the Government Tenders and Procurement Law can reach 15% of contract value."
- **Rating:** **OVERSTATED / INCOMPLETE** (correct cap under the new law, missing scope and transition).
- **Legal reality:** Under the new *GTPL* (**Royal Decree No. M/76**, Sept 2026, effective **Jan 2027**), Article 70 caps delay fines at **6% for supply contracts** and **15% for other/works/continuous-service contracts** — reduced from **20%** under Article 72/73 of the 2019 GTPL (Royal Decree M/128, still governing pre-effective tenders) ([Umm Al-Qura](https://uqn.gov.sa/), [NextBidSA](https://nextbidsa.com/)). Higher caps require prior Minister of Finance approval. Also note: GTPL applies to government contracts in the portfolio, not the private bank hero contract.
- **Safe wording:** `"Under Saudi GTPL (Royal Decree M/76, Art. 70, effective Jan 2027), delay fines cap at 6% (supply) and 15% (other contracts; 20% under the 2019 M/128 regime)."`

### 8. Force Majeure Under Saudi Civil Transactions Law (CTL)
- **Claim in `story.html`:** Ambiguous CloudPeak clause on "third-party provider failure" yields Reading A (force majeure → SAR 0) vs. Reading B (vendor failure → SAR 95K credits).
- **Rating:** **CORRECT as a contractual-ambiguity pattern.**
- **Legal reality:** Under the *Civil Transactions Law* (**Royal Decree No. M/191**), **Article 125** excuses liability for causes beyond a party's control (force majeure, third-party fault, injured party's fault) *"unless otherwise agreed"* ([Baker McKenzie KSA CTL](https://www.bakermckenzie.com/)). By statutory default, a subcontractor's failure is **not** force majeure because subcontractors sit within the contractor's performance sphere. However, because Art. 125 allows contractual risk allocation (cf. Art. 174), a loosely drafted "third-party provider failure" clause creates a genuine interpretive dispute.
- **Safe wording:** Frame Readings A/B as a contractual interpretation question under CTL Art. 125. Keep the prototype's design: **never auto-decide**; record Legal's chosen reading and rationale to update the financial exposure model.

---

## 2. The 5 Decisions

- **D1 (Smart Cancel button): MODIFY.** Locking cancellation when customer contracts depend on the vendor and gating Signit e-send on whether the notice clause permits e-notice is strong. Fix the copy: replace "email won't count" with "risks being challenged under Clause X (registered mail required) — confirm with Legal," and label the output a *draft notice pack for Legal review* (simulated Signit handoff).
- **D2 (Majed as Teams/email card, not switcher persona): APPROVE.** Legally preferable: enforces separation of duties (Legal verifies; Operations executes plain-language cards stamped "Verified by Legal"). Add an "Escalate to Legal" link so IT never waives credit/notice rights informally.
- **D3 (AI suggests promise→guarantee links, Legal confirms): APPROVE.** Essential for legal defensibility. Auto-linking SAMA/PDPL obligations across contracts without Legal confirmation risks false compliance conclusions; human confirmation creates a clean audit trail.
- **D4 (Cut list + 15–18 contracts): APPROVE.** Cutting live PDF upload with a free-tier BYOK key avoids clashing with Signit's zero-retention/KSA residency posture, and 15–18 contracts keeps bilingual legal accuracy auditable.
- **D5 (One hero story across personas + ≥3 standalone flows): MODIFY.** The bank ← hosting vendor chain is the best possible Saudi compliance showcase, but fix the 72-hour bank breach clause (use 4–12 hours for SAMA) and ensure each standalone flow can be entered directly without walking through all 6 chapters.
