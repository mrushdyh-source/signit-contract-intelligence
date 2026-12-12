# 04 — Saudi Bilingual Corpus, Deterministic Math & Legal Accuracy Blueprint

**Seat:** Saudi Bilingual Corpus & Math Designer — Build-Plan Council  
**Target Workspace:** `C:\Users\Dell\Downloads\signit-assignment\`  
**Status:** Execution-ready specification (PLAN ONLY — zero application code)  
**Single Real "Today" Anchor:** **`2026-12-10`** (Thursday, 10 December 2026 = **`1 Rajab 1448 AH`** / `1448-07-01 AH`, Umm al-Qura verified)

---

## 1. Entities, Portfolio Baseline & Single-"Today" Calendar Anchor

### 1.1 Collision-Checked Fictional Entities
| Role | English Name | Arabic Name | Notes |
|---|---|---|---|
| **Our Company (Tenant)** | **Sawari Managed Services** | **سواري للخدمات المدارة** | Riyadh-based B2B & Gov managed IT/cloud integrator (replaces collided `Asdaa`) |
| **Hero Hosting Vendor** | **WadiGrid Hosting** | **شركة وادي جريد للاستضافة السحابية** | Primary IaaS/colocation vendor (replaces collided `CloudPeak`) |
| **Hero Bank Customer** | **Masraf Al-Rimal** | **مصرف الرمال** | SAMA-regulated Saudi retail/corporate bank |
| **Personas (3 Logins + 1 Card)** | **Noura** (Legal Counsel), **Khalid** (Procurement Manager), **Faisal** (CFO) | **نورة** (الشؤون القانونية)، **خالد** (المشتريات)، **فيصل** (المدير المالي) | **Majed (ماجد · IT Service Manager)** has no login; appears only as an interactive Teams/Email action card |

### 1.2 Single-"Today" Chronology (Zero Temporal Paradox)
All 16 contracts, the Time Scrubber, Stress Test, and Import Vault share **one single real date**: **`2026-12-10` (`1 Rajab 1448 AH`)**.

| Event / Milestone | Exact Date (Gregorian) | Exact Date (Umm al-Qura) | Delta from Today (`2026-12-10`) | Contract |
|---|---|---|---|---|
| WadiGrid MSA Signed (3-yr term) | `2024-04-20` | `1445-10-11 AH` | `-964 days` (~32 months ago) | `CNT-01` |
| Recent WadiGrid 9h Outage Incident | `2026-11-22` | `1448-06-12 AH` | `-18 days` (recent) | `CNT-01` |
| **TODAY (App Clock Anchor)** | **`2026-12-10`** | **`1448-07-01 AH`** | **`0 days`** | All + `IMP-01` |
| Insurance Renewal Quote Cutoff | `2026-12-16` | `1448-07-07 AH` | **`+6 days`** | `CNT-14` |
| **WadiGrid 30-Day Credit Claim Cutoff** | **`2026-12-22`** | **`1448-07-13 AH`** | **`+12 days`** (Majed card urgent) | `CNT-01` |
| Subcontractor Nitaqat 3-Mo Cert Expiry | `2026-12-28` | `1448-07-19 AH` | **`+18 days`** | `CNT-02` / `CNT-11` |
| EuroCloud SaaS Notice Cutoff (30d) | `2027-01-01` | `1448-07-23 AH` | **`+22 days`** | `CNT-09` |
| Subcontractor Annual CR Confirmation Due | `2027-01-15` | `1448-08-07 AH` | **`+36 days`** (2025 CR Law) | `CNT-02` / `CNT-11` |
| **WadiGrid ARABIC Notice Cutoff (90d — GOVERNS)** | **`2027-01-20`** | **`1448-08-12 AH`** | **`+41 days`** (Hero trap) | `CNT-01` |
| Riyadh HQ Lease Hijri Notice Cutoff (`1 Ramadan`) | **`2027-02-08`** | **`1448-09-01 AH`** | **`+60 days`** (Hijri trap) | `CNT-07` |
| WadiGrid ENGLISH Notice Cutoff (60d — Spreadsheet Error) | `2027-02-19` | `1448-09-12 AH` | `+71 days` (30d too late!) | `CNT-01` |
| WadiGrid Initial Term Expiry | `2027-04-20` | `1448-11-13 AH` | `+131 days` | `CNT-01` |
| Riyadh HQ Lease Hijri Expiry (`30 Dhu al-Hijjah`) | `2027-06-05` | `1448-12-30 AH` | `+177 days` | `CNT-07` |

### 1.3 Portfolio Totals & Coverage Baseline (Exact to the Riyal)
| Metric | Count | Annual Value (SAR) | Share / Basis |
|---|---:|---:|---|
| **Gross Portfolio (all 16 docs incl. ERP/PO metadata)** | **16** | **SAR 17,860,000** | 100% gross |
| **Readable Contracts (Included in Portfolio Totals)** | **15** | **SAR 17,440,000** | 97.65% of gross SAR |
| **Excluded Unreadable Scan (`CNT-08`)** | **1** | **SAR 420,000** | **2.35% of gross SAR** (explicitly excluded from totals, shown in Coverage Meter) |
| — Verified by Legal (High Confidence) | 10 | SAR 14,160,000 | 81.2% of readable SAR |
| — Needs Legal Review (Drives Time Scrubber Uncertainty Band) | 5 | SAR 3,280,000 | 18.8% of readable SAR (`CNT-01`, `CNT-07`, `CNT-09`, `CNT-12`, `CNT-13`) |
| **Revenue Contracts (Customers)** | **4** | **SAR 11,400,000** | `CNT-02`, `CNT-03`, `CNT-04`, `CNT-15` |
| — **WadiGrid-Dependent Customer Revenue** | **3** | **SAR 9,000,000** | **78.9% of total revenue** (`CNT-02` 6.0M + `CNT-03` 1.8M + `CNT-04` 1.2M) |
| **Readable Expense Contracts (Vendors)** | **11** | **SAR 6,040,000** | `CNT-06` counted as `+120K` delta on `CNT-05` (`780K + 120K = 900K`, zero double-counting) |

---

## 2. Full 16-Contract Corpus Roster

> **Data Integrity Rule:** `CNT-06` is a linked Amendment to `CNT-05`. Its `annualSar` represents the **net annual fee delta (`SAR 120,000`)** so summing readable contracts produces the true effective spend (`CNT-05` effective total = `SAR 900,000/yr`) with zero double-counting. `CNT-08` carries `annualSar: 0` in verified rollups and `excludedMaterialitySar: 420000` in the Coverage Meter.

| ID | Direction | Arabic + English Title | Counterparty | Category | Annual SAR (Monthly) | Start → End (Gregorian / Hijri) | Governing Lang + Precedence # | Notice Formula & Delivery Method | Data Residency | Verification State | Planted Trap / Product Role |
|---|---|---|---|---|---:|---|---|---|---|---|---|
| **`CNT-01`** | Expense | اتفاقية الاستضافة السحابية المدارة / Managed Cloud & Colocation MSA | **WadiGrid Hosting** (وادي جريد) | `hosting` | **1,200,000** (100,000/mo) | `2024-04-20` → `2027-04-20` | **Arabic** (`Clause 18.2`) | **AR: 90d (`2027-01-20`, 41d left)** vs **EN: 60d (`2027-02-19`)** · Registered mail/courier (`Cl. 14.3`) | **KSA Primary (Riyadh) + Bahrain DR (Manama)** (`Cl. 9.3`) | `needs_review` (4/12 flagged) | **HERO VENDOR:** 30-day AR/EN notice trap; +7% 3-yr auto-renewal (SAR 252K); 99.5% SLA; 9h outage `2026-11-22` (claim due `2026-12-22`); CTL Art. 125 Reading A/B ambiguity (`Cl. 11.4`); Bahrain DR & 48h breach notice conflict |
| **`CNT-02`** | Revenue | اتفاقية الخدمات التقنية المدارة والأنظمة البنكية / Core Managed IT Services MSA | **Masraf Al-Rimal** (مصرف الرمال) | `customer_managed_it` | **6,000,000** (500,000/mo) | `2025-06-01` → `2028-05-31` | **Arabic** (`Clause 21.1`) | 120d prior · Registered mail (`Cl. 19.2`) | **Strict KSA-only (primary, logs, DR)** (`Cl. 12.1`, SAMA) | `verified` | **HERO BANK CUSTOMER:** 99.9% SLA (20% = 100K at 9h); **4h critical / 12h high SAMA breach notice** (`Cl. 12.4`); starts with **`Pending` AI link** to `CNT-01`; contains **Folded Ch 03 Obligation Row** (`Cl. 16.3`: subcontractor 3-mo Nitaqat + 2025 Annual CR confirmation) |
| **`CNT-03`** | Revenue | اتفاقية استضافة أنظمة نقاط البيع وتخطيط الموارد / Omnichannel POS & ERP Managed Hosting | **Qimam Retail Group** (مجموعة قمم للتجزئة) | `customer_managed_it` | **1,800,000** (150,000/mo) | `2025-04-01` → `2028-03-31` | **Arabic** (`Clause 16.4`) | 90d prior · Courier or official email (`Cl. 15.1`) | **KSA-only** (`Cl. 9.1`) | `verified` | **Dependent Customer #2 (Confirmed link to `CNT-01`):** 99.5% SLA (4h: 5% = 7.5K, 9h: 10% = 15K, 24h: 25% = 37.5K); proves 3-customer dependency on WadiGrid |
| **`CNT-04`** | Revenue | اتفاقية البنية السحابية للسجلات الطبية / Healthcare Cloud & EHR Hosting Agreement | **Al-Maha Medical Clinics** (عيادات المها الطبية) | `customer_managed_it` | **1,200,000** (100,000/mo) | `2025-07-01` → `2027-06-30` | **Arabic** (`Clause 17.2`) | 60d prior · Registered mail (`Cl. 14.1`) | **KSA-only (PDPL Sensitive Health Data)** (`Cl. 8.2`) | `verified` | **Dependent Customer #3 (Confirmed link to `CNT-01`):** 99.5% SLA (4h: 5% = 5K, 9h: 15% = 15K, 24h: 30% = 30K); **72h PDPL/SDAIA breach notice** (`Cl. 8.4`); surfaces in PDPL/SAMA Data Residency Sweep |
| **`CNT-05`** | Expense | اتفاقية مركز العمليات الأمنية والمراقبة / Base SOC & SIEM Monitoring Agreement | **Najd CyberDefense** (نجد للأمن السيبراني) | `cybersecurity` | **780,000** (65,000/mo) | `2025-01-15` → `2027-01-14` | **Arabic** (`Clause 15.3`) | Base: 30d *(OVERRIDDEN by `CNT-06` to 60d)* | **KSA-only (Riyadh SOC)** (`Cl. 6.1`) | `verified` | **Base Contract for Edge Case (b):** Base `Cl. 7.2` (24h escalation) & `Cl. 5.1` (fee/notice) visibly marked *"Superseded by Amendment `CNT-06`"* |
| **`CNT-06`** | Expense | ملحق تعديل رقم 1 لاتفاقية مركز العمليات الأمنية / Amendment No. 1 to SOC Agreement | **Najd CyberDefense** (نجد للأمن السيبراني) | `cybersecurity` | **+120,000** *(delta; effective total 900K)* | `2026-03-01` → `2027-01-14` | **Arabic** (`Clause 4.1`) | **60d** · Registered mail or authenticated email (`Cl. 2.3`, overrides `CNT-05`) | **KSA-only (Riyadh SOC)** | `verified` | **EDGE CASE (b) — Linked Amendment Overriding Base Clause:** Overrides `CNT-05 Cl. 7.2` from 24h → **2h critical escalation** (NCA/SAMA readiness) & `Cl. 5.1` fee (`+120K/yr`) |
| **`CNT-07`** | Expense | عقد إيجار تجاري للمقر الرئيسي — برج العليا / Riyadh HQ Commercial Office Lease | **Al-Olaya Commercial Real Estate** (العليا العقارية) | `lease` | **850,000** (70,833/mo) | `2024-07-07` → `2027-06-05` (**`1446-01-01` → `1448-12-30 AH`**) | **Arabic** (`Clause 19.1`) | **4 Hijri months prior: `1 Ramadan 1448 AH` (`2027-02-08`, 60d left)** · Ejar + registered mail (`Cl. 9.1`) | `N/A — physical premises` | `needs_review` | **EDGE CASE (c) — Hijri-Dated Clause (Umm al-Qura):** 3 Hijri years (`1446`–`1448 AH`). Naive Gregorian +3yr spreadsheet calculates `2027-07-07` (**32 days late**), missing `1 Ramadan 1448` cutoff (+5% auto-renewal) |
| **`CNT-08`** | Expense | عقد صيانة مولدات الطاقة والتبريد (مسح ضوئي غير مقروء) / DC Generator & HVAC Maintenance *(Unreadable Scan)* | **Al-Yamamah Facility Services** (اليمامة للمرافق) | `procurement_supply` | **0 in rollup** *(Excluded materiality: **420,000**)* | `2025-05-01` → `2027-04-30` *(ERP/PO metadata only)* | **Unreadable** *(OCR 34%)* | **Unreadable — Manual review required** | **Unreadable** | `excluded_scan` | **EDGE CASE (a) — Unreadable Scan:** Skewed/stamped fax scan (OCR 34%); excluded from verified totals; **SAR 420,000 materiality** displayed in Coverage Meter + actionable `"Flagged for manual review / re-scan"` button |
| **`CNT-09`** | Expense | اشتراك منصة تحليلات السجلات والأعمال / Enterprise BI & Log Analytics SaaS | **EuroCloud Analytics GmbH** (يورو كلاود) | `cloud_saas` | **480,000** (40,000/mo) | `2025-02-01` → `2027-01-31` | **English** (`Clause 15.1` — EN-only) | **30d (`2027-01-01`, 22d left)** · Email to `renewals@` permitted (`Cl. 14.1`) | **EU (Frankfurt, Germany)** (`Cl. 10.2`) | `needs_review` | **PDPL Cross-Border Transfer + Imminent Renewal:** Employee telemetry PII stored in EU; triggers PDPL transfer safeguard check (SDAIA SCCs/adequacy) + 22-day urgent renewal on Time Scrubber (+5% CPI auto-renew) |
| **`CNT-10`** | Expense | اتفاقية الربط الشبكي والألياف المخصصة / Dedicated MPLS & Dual-ISP Fiber MSA | **GulfLink Telecom** (جلف لينك للاتصالات) | `telecom` | **660,000** (55,000/mo) | `2024-09-01` → `2027-08-31` | **Arabic** (`Clause 17.4`) | 60d prior · Courier or official email (`Cl. 13.2`) | **KSA-only (CST licensed)** (`Cl. 8.1`) | `verified` | Clean, high-confidence domestic telecom benchmark; 99.95% SLA; unaffected by cross-border sweep |
| **`CNT-11`** | Expense | اتفاقية مقاول الباطن للدعم الميداني / Field Hardware & Branch Support Subcontractor | **Al-Diriyah Field Operations Est.** (مؤسسة الدرعية) | `subcontractor` | **540,000** (45,000/mo) | `2025-03-01` → `2027-02-28` | **Arabic** (`Clause 14.1`) | **45d (`2027-01-14`, 35d left)** · Registered mail (`Cl. 11.2`) | `N/A — on-site hardware only` | `verified` | **Linked to `CNT-02` Folded Ch 03 Row:** Tier-1 bank branch subcontractor; Nitaqat 3-mo cert expires `2026-12-28` (+18d); 2025 Annual CR confirmation due `2027-01-15` (+36d) |
| **`CNT-12`** | Expense | منصة الموارد البشرية والرواتب السحابية / HRIS & GOSI/WPS Payroll SaaS | **Sahab HR & Payroll SaaS** (سحاب للموارد البشرية) | `cloud_saas` | **240,000** (20,000/mo) | `2025-08-01` → `2027-07-31` | **Arabic** (`Clause 16.2`) | 60d prior · Email permitted (`Cl. 12.1`) | **UAE (Dubai — AWS `me-central-1`)** (`Cl. 7.3`) | `needs_review` | **PDPL Cross-Border Transfer #2:** Employee HR/payroll personal data hosted in Dubai; surfaces alongside `CNT-01` & `CNT-09` in PDPL/SAMA Data Residency Sweep |
| **`CNT-13`** | Expense | ترخيص نظام المحاسبة والفوترة المؤسسي / Core Accounting & Billing ERP License | **Al-Bayan ERP Licensing** (البيان لبرمجيات الأعمال) | `software_license` | **510,000** (42,500/mo) | `2024-06-15` → `2027-06-14` | **Arabic** (`Clause 19.3`) | **AR: 90d (`2027-03-16`, 96d left)** vs **EN: 60d (`2027-04-15`)** · Registered mail (`Cl. 12.2`) | **KSA-only (Riyadh Private Cloud)** (`Cl. 10.1`) | `needs_review` | **Secondary AR/EN Notice Mismatch:** Ensures an AR/EN mismatch search returns **2 contracts** (`CNT-01` + `CNT-13`) and narrows Time Scrubber Uncertainty Band when Legal verifies |
| **`CNT-14`** | Expense | وثيقة التأمين السيبراني والمسؤولية المهنية / Cyber Liability & PI Insurance Policy | **Tamkeen Cooperative Insurance** (تمكين للتأمين) | `insurance` | **360,000** (30,000/mo) | `2026-01-01` → `2026-12-31` | **Arabic** (`Clause 15.1`) | **No auto-renewal**; quote lock **15d prior (`2026-12-16`, 6d left)** · Email/portal (`Cl. 11.1`) | **KSA-only (policy admin)** | `verified` | **Imminent Year-End Expiry + Custom What-If Hook:** SAR 10M cyber cover; **48h insurer incident notification condition** (`Cl. 6.2`) surfaces in custom breach What-If queries |
| **`CNT-15`** | Revenue | عقد تشغيل ودعم الشبكات البلدية / Municipal Network Operations Support *(Public Tender)* | **Riyadh Municipality Digital Services** (أمانة الرياض — مرجع افتراضي `RM-IT-2025-088`) | `customer_managed_it` | **2,400,000** (200,000/mo) | `2025-10-01` → `2027-09-30` | **Arabic** *(Mandatory statutory Arabic — Gov)* | Gov tender extension rules (`Cl. 18.1`, Etimad) | **KSA-only (NCA ECC/CCC Tier-1)** (`Cl. 7.1`) | `verified` | **Independent Gov Customer (GTPL Scope Anchor):** Does **NOT** depend on WadiGrid (dedicated on-prem DC → "Silent/Unaffected" in WadiGrid outage); **2h NCA critical incident notice**; governed by 2019 GTPL M/128 (with doc note on M/76 Jan 2027 6%/15% cap) |
| **`CNT-16`** | Expense | اتفاقية الاستشارات القانونية والالتزام / Annual SAMA & PDPL Legal Retainer | **Mizan Legal Advisory** (مكتب ميزان للاستشارات) | `compliance_audit` | **300,000** (25,000/mo) | `2026-04-01` → `2027-03-31` | **Arabic** (`Clause 13.1`) | 30d prior · Email permitted (`Cl. 10.1`) | **KSA-only (Riyadh)** | `verified` | Clean verified low-risk baseline; demonstrates silent/unaffected contract in Stress Tests & Residency Sweeps |

---

## 3. Exact Mathematical Verification (Deterministic Engine Spec)

> **Engineering Rule (CS329Z & Seat 34):** **ZERO SAR arithmetic, uptime percentage, or date math is ever performed by an LLM.** All figures below are computed deterministically by pure TypeScript functions (`lib/math/sla.ts`, `lib/math/renewal.ts`, `lib/math/hijri.ts`) from structured contract fields.

### 3.1 Hero Chain & Monthly Fee Basis
- **Upstream Vendor — WadiGrid Hosting (`CNT-01`):** `SAR 1,200,000 / yr` ÷ 12 = **`SAR 100,000 / mo`**
- **Downstream Customer 1 — Masraf Al-Rimal (`CNT-02`):** `SAR 6,000,000 / yr` ÷ 12 = **`SAR 500,000 / mo`**
- **Downstream Customer 2 — Qimam Retail Group (`CNT-03`):** `SAR 1,800,000 / yr` ÷ 12 = **`SAR 150,000 / mo`**
- **Downstream Customer 3 — Al-Maha Medical Clinics (`CNT-04`):** `SAR 1,200,000 / yr` ÷ 12 = **`SAR 100,000 / mo`**
- **Total Downstream Dependent Revenue:** `6,000,000 + 1,800,000 + 1,200,000` = **`SAR 9,000,000 / yr`** (**78.9%** of Sawari's SAR 11.4M total annual revenue)

### 3.2 Outage Stress Test Presets (4h / 9h / 24h) — Exact Formulas
- **Billing Month Basis:** 30 days = **`720 hours`**
- **Uptime Formula:** `uptimePct = ((720 - outageHours) / 720) * 100`
  - **4h outage:** `(720 - 4) / 720` = **`99.44%`** (breaches `99.9%` [max 0.72h] AND `99.5%` [max 3.60h])
  - **9h outage (`2026-11-22` actual incident):** `(720 - 9) / 720` = **`98.75%`**
  - **24h outage:** `(720 - 24) / 720` = **`96.67%`**

#### Contractual Service Credit Tier Schedules (Visible Formula in UI)
| Contract | Monthly Fee | Promised SLA | 4h (`99.44%`) Tier & Credit | 9h (`98.75%`) Tier & Credit | 24h (`96.67%`) Tier & Credit | Claim Window / Clause |
|---|---:|---:|---|---|---|---|
| **`CNT-01` WadiGrid** *(Upstream Credit)* | SAR 100,000 | 99.5% | `10%` × 100K = **SAR 10,000** | `25%` × 100K = **SAR 25,000** | `40%` (cap) × 100K = **SAR 40,000** | 30 days from incident (`Cl. 8.3`); disputed under `Cl. 11.4` |
| **`CNT-02` Masraf Al-Rimal** *(Downstream)* | SAR 500,000 | 99.9% | `10%` × 500K = **SAR 50,000** | `20%` × 500K = **SAR 100,000** | `35%` × 500K = **SAR 175,000** | Auto-deducted or claimed within 30d (`Sched. B Cl. 4.2`) |
| **`CNT-03` Qimam Retail** *(Downstream)* | SAR 150,000 | 99.5% | `5%` × 150K = **SAR 7,500** | `10%` × 150K = **SAR 15,000** | `25%` × 150K = **SAR 37,500** | 30 days (`Cl. 7.2`) |
| **`CNT-04` Al-Maha Medical** *(Downstream)* | SAR 100,000 | 99.5% | `5%` × 100K = **SAR 5,000** | `15%` × 100K = **SAR 15,000** | `30%` × 100K = **SAR 30,000** | 30 days (`Cl. 6.1`) |

#### Net Exposure Rollup (Before vs. After `CNT-02` Pending Link Confirmation + Reading A vs. Reading B)
| Outage Scenario | Downstream (2 Confirmed: `CNT-03`+`CNT-04`) | Downstream (All 3 Confirmed: `+CNT-02` Bank) | Upstream Recovery — Reading A (Force Majeure) | Upstream Recovery — Reading B (**Claimable — Contingent**) | Net Exposure (All 3, Reading A) | Net Exposure (All 3, Reading B Contingent) |
|---|---:|---:|---:|---:|---:|---:|
| **4h (`99.44%`)** | SAR 12,500 | **SAR 62,500** | SAR 0 | **SAR 10,000** *(Contingent)* | **SAR 62,500** | **SAR 52,500** *(if recovered)* |
| **9h (`98.75%`) — Hero Incident** | SAR 30,000 | **SAR 130,000** *(Bank: 100K)* | SAR 0 | **SAR 25,000** *(Contingent)* | **SAR 130,000** | **SAR 105,000** *(if recovered)* |
| **24h (`96.67%`)** | SAR 67,500 | **SAR 242,500** | SAR 0 | **SAR 40,000** *(Contingent)* | **SAR 242,500** | **SAR 202,500** *(if recovered)* |

> **Mandatory CFO Financial Status Labels (Anti-Audit-Error Rule):**
> - **Before Legal chooses a reading:** `Disputed / Uncertain: SAR 0 – SAR 25,000` (for 9h)
> - **When Legal selects Reading A:** `Not Claimable (Legal position: Reading A — Force Majeure exclusion): SAR 0`
> - **When Legal selects Reading B:** `Claimable — Contingent (Legal position: Reading B, pending vendor agreement): SAR 25,000` — **NEVER labeled "Booked Cash", "Recovered", or "Guaranteed Savings".**
> - **Plain-Language Arabic Tooltip (Always Visible in UI):** `خصم تعويض التوقف (Service Credit): خصم 25% من فاتورة الشهر القادم عند التوقف — يضيع إذا لم نطالب به خلال 30 يومًا.`

### 3.3 WadiGrid Renewal Impact Math (Honest Savings Formula)
- **Current Annual Spend:** `SAR 1,200,000 / yr`
- **Auto-Renewal Trigger (`Clause 14.1`):** If written non-renewal notice is not received **90 calendar days** before `2027-04-20` (i.e., by **`2027-01-20`**, 41 days from Today), the contract renews automatically for **3 years** (`2027-04-20` → `2030-04-20`) with a **+7% annual price uplift**.
- **Exact Uplift Formula:**
  - Annual uplift = `1,200,000 × 0.07` = **`SAR 84,000 / yr`** (new annual fee = `SAR 1,284,000 / yr`)
  - 3-year total uplift = `84,000 × 3` = **`SAR 252,000`**
- **Honest Impact Copy:**
  - **Approved:** `"SAR 252,000 price-hike avoided + 3-year lock-in prevented"` (with realistic negotiation target: waive +7% uplift and shift to 1-year bridge renewal while evaluating KSA-only DR migration).
  - **Forbidden:** `"SAR 3,852,000 avoided"` (dishonest because 3 dependent customer contracts worth SAR 9.0M/yr prevent cutting hosting service).

### 3.4 Time Scrubber Uncertainty Band Math
- The Time Scrubber plots upcoming renewal/notice obligations across `Today` (`2026-12-10`) → `+180 days` (`2027-06-08`).
- **Confirmed Baseline Line:** Sum of annual SAR of **`verified`** contracts hitting notice/expiry cutoffs in the window.
- **Upper Uncertainty Band:** Adds the annual SAR of **`needs_review`** contracts whose notice date or auto-renewal uplift is unverified (`CNT-01` 1.2M, `CNT-07` 850K, `CNT-09` 480K, `CNT-12` 240K, `CNT-13` 510K → total unverified band = **`SAR 3,280,000`**).
- **Live Reactivity:** Each time Noura marks a `needs_review` contract as **Verified** (e.g., `CNT-01` SAR 1.2M or `CNT-13` SAR 510K), the Uncertainty Band visibly narrows by that exact SAR amount across Faisal's and Khalid's views.

---

## 4. Planted Edge Cases (Exact Clauses & Behavior)

### 4.1 Edge Case (a): Unreadable Scan (`CNT-08` — Al-Yamamah Facility Services)
- **Document Condition:** Skewed fax/flatbed scan of a signed maintenance contract; Arabic text blurred under wet-ink chamber-of-commerce stamp; OCR confidence = **`34%`** (below the `65%` ingest threshold).
- **ERP/PO Metadata Materiality:** **`SAR 420,000 / yr`** (`2.35%` of gross SAR 17.86M portfolio).
- **System Behavior:**
  1. **Excluded from verified portfolio totals** (never adds SAR 420K to verified spend or pretends clauses were read).
  2. **Coverage Meter:** Displays `"15 of 16 contracts readable (SAR 17.44M) · 1 excluded scan (SAR 420K materiality)"`.
  3. **Actionable State:** Renders a hairline status row with action button **`"Flagged for manual review / re-scan"`** (clickable to log a re-scan request to vendor/ops, updating status to `Re-scan requested`).

### 4.2 Edge Case (b): Linked Amendment Overriding a Base Clause (`CNT-06` → `CNT-05`)
- **Base Contract (`CNT-05`, signed `2025-01-15`):**
  - `Clause 5.1 (Base)`: `"الرسوم السنوية 780,000 ريال سعودي؛ مهلة إخطار عدم التجديد 30 يوماً."` / *"Annual fee SAR 780,000; non-renewal notice 30 days."*
  - `Clause 7.2 (Base)`: `"يلتزم المزود بتصعيد الحوادث الأمنية الحرجة خلال 24 ساعة."` / *"Provider shall escalate critical security incidents within 24 hours."*
- **Overriding Amendment (`CNT-06`, signed `2026-03-01`):**
  - `Clause 2.1 (Supersedes CNT-05 Cl. 7.2)`: `"يُعدّل البند 7.2 من العقد الأساسي ليصبح الحد الأقصى لتصعيد الحوادث الأمنية الحرجة ساعتين (2 ساعة) امتثالاً لضوابط الهيئة الوطنية للأمن السيبراني."` / *"Clause 7.2 of the Base Agreement is hereby superseded: critical security incident escalation shall not exceed 2 hours in alignment with NCA controls."*
  - `Clause 2.3 (Supersedes CNT-05 Cl. 5.1)`: `"تُزاد الرسوم السنوية بمقدار 120,000 ريال لتصبح 900,000 ريال سنوياً، وتُعدل مهلة الإخطار إلى 60 يوماً."` / *"Annual fee increases by SAR 120,000 to SAR 900,000/yr; notice period is amended to 60 days."*
- **UI & Query Behavior:** Opening `CNT-05` shows `Cl. 7.2` and `Cl. 5.1` struck-through/muted with a direct inline link **`"Superseded by Amendment CNT-06 (2026-03-01) → View active clause"`**. Search/What-If queries evaluate the **effective** 2-hour / 60-day / SAR 900K terms, never the stale base terms.

### 4.3 Edge Case (c): Hijri-Dated Clause with Deterministic Umm al-Qura Math (`CNT-07`)
- **Verbatim Bilingual Clause (`CNT-07`, Clause 9.1):**
  - **AR (Governs per Cl. 19.1):** `"مدة هذا العقد ثلاث (3) سنوات هجرية تبدأ من 1 محرم 1446هـ وتنتهي في 30 ذو الحجة 1448هـ. وفي حال رغبة أي طرف في عدم التجديد، يلتزم بإشعار الطرف الآخر قبل حلول غرة شهر رمضان 1448هـ (أربعة أشهر هجرية قبل الانتهاء) عبر منصة إيجار والبريد المسجل، وإلا تجدد العقد تلقائياً لسنة هجرية إضافية بزيادة 5%."`
  - **EN:** *"Term is three (3) Hijri years from 1 Muharram 1446 AH to 30 Dhu al-Hijjah 1448 AH. Non-renewal notice must be delivered prior to 1 Ramadan 1448 AH (4 Hijri months prior) via Ejar and registered mail; otherwise the lease auto-renews for 1 Hijri year at +5%."*
- **Deterministic Umm al-Qura Conversion (Verified via `System.Globalization.UmAlQuraCalendar`):**
  - Start: `1446-01-01 AH` = **`2024-07-07`**
  - End: `1448-12-30 AH` = **`2027-06-05`** (177 days from Today)
  - Notice Cutoff: `1448-09-01 AH` = **`2027-02-08`** (**60 days from Today**; 117 days before end)
  - **Planted Drift Trap:** A Gregorian spreadsheet adding "+3 years" to `2024-07-07` outputs `2027-07-07` (**32 days late**), shifting the notice deadline to March 2027 and triggering an unwanted `+SAR 42,500` auto-renewal.

### 4.4 Edge Case (d): Folded Chapter 03 Contractual Obligation Row (`CNT-02` Clause 16.3 → `CNT-11`)
- **No standalone VMS screen.** Folded cleanly into **1 contractual obligation row** inside `CNT-02` (Masraf Al-Rimal):
  - **Clause 16.3 (AR):** `"يلتزم المزود بضمان سريان شهادة التوطين (نطاقات — صلاحية 3 أشهر) وتحديث التأكيد السنوي الإلكتروني للسجل التجاري عبر المركز السعودي للأعمال لجميع مقاولي الباطن المعتمدين لدعم فروع المصرف."`
  - **Obligation Row Data (sourced from onboarding compliance pack for `CNT-11` Al-Diriyah Field Ops):**
    - `nitaqatCertExpiry`: **`2026-12-28`** (`+18 days` from Today — MHRSD/Qiwa 3-month validity window)
    - `annualCrConfirmationDue`: **`2027-01-15`** (`+36 days` from Today — **2025 Saudi Commercial Register Law** annual electronic confirmation via `business.sa`; **NEVER** labeled "CR expired")
    - `owner`: Procurement (Khalid) / Subcontractor Admin

---

## 5. Exact 3 Pre-Staged Files in Signit Signed Vault / Drive Import Picker

Clicking **`Import / Upload Contract`** opens a clean two-tab drawer: **(1) Signit Signed Vault / Drive Picker** (showing these 3 pre-staged realistic files) and **(2) Upload Local File** (`.txt` / `.md` / `.pdf` text extraction). Both paths run through the **same live server-side LLM extraction pipeline**.

| File ID | Filename & Source Badge | Signed Date | Annual SAR | Extraction Outcome | Triggered Live Flows & Traps |
|---|---|---|---|---|---|
| **`IMP-01`** | `Masraf_AlRimal_SAMA_Cloud_Addendum_2026-12-10.pdf` · *Signit Vault (Signed Today)* | **`2026-12-10`** *(Today)* | `SAR 0` *(regulatory addendum to `CNT-02` SAR 6.0M)* | **12 commitments extracted:** `8 high-confidence (≥ 0.85)` auto-approved + **`4 low-confidence / conflicting (< 0.85)` flagged for Legal sign-off** (explicit 4-of-12 triage) | Triggers **Live Day-0 Handover** + proposes **`Pending` Link** (`IMP-01`/`CNT-02` ← `CNT-01` WadiGrid), exposing: (1) **KSA-only DR vs. Bahrain backup** (`Cl. 3.1` vs `Cl. 9.3`), (2) **4h/12h SAMA breach notice vs. 48h WadiGrid** (`Cl. 4.1` vs `Cl. 9.5`, 44h gap), (3) **99.9% SLA vs. 99.5% WadiGrid** (`Cl. 5.1` vs `Cl. 8.1`). Creates Day-1 Ops task for **Majed**. |
| **`IMP-02`** | `AlRawabi_Cabling_Subcontractor_Scan_2026.pdf` · *Google Drive (Scanned PDF)* | `2026-11-18` *(Envelope metadata)* | **Excluded** *(Materiality: **SAR 185,000**)* | **Quality Gate Reject (`OCR 29%`):** Skewed scan + heavy stamp over notice/signature block → **0 hallucinated clauses** | Triggers **Honest Exclusion**: adds to Excluded Scans bucket (Coverage Meter updates `1 excluded · SAR 420K` → **`2 excluded · SAR 605K`**), creates actionable `"Flagged for manual review / re-scan"` item. |
| **`IMP-03`** | `Qurtubah_Sovereign_Backup_NDA_2026-12-08.pdf` · *Signit Vault (Signed 2d ago)* | `2026-12-08` | **SAR 320,000 / yr** | **10/10 high-confidence (`≥ 0.92`)** · Clean bilingual AR/EN match (60d/60d), **100% KSA-only (Riyadh + Jeddah)**, **4h breach notice**, **99.95% SLA** | **Positive Control:** Proves the system doesn't cry wolf on clean contracts; zero warnings; immediately searchable as a KSA-only sovereign backup vendor option. |

### 5.1 Verbatim Bilingual Excerpts for `IMP-01` (Fed Directly to Live LLM Extractor)
- **Header:** `ملحق الامتثال السحابي والأمن السيبراني (ضوابط البنك المركزي السعودي) — ملحق للعقد رقم CNT-02 | تاريخ التوقيع: 10 ديسمبر 2026 (1 رجب 1448هـ)`
- **Clause 3.1 (Data Residency):** `"يجب استضافة كافة بيانات المصرف الأساسية وسجلات المعاملات ونسخ التعافي من الكوارث (DR) مادياً داخل حدود المملكة العربية السعودية، ولا يجوز النسخ الاحتياطي خارج المملكة دون الحصول على عدم ممانعة كتابية مسبقة من البنك المركزي السعودي (ساما)."`
- **Clause 4.1 (SAMA Cyber-Incident Notice):** `"يلتزم المزود بإخطار فريق الأمن السيبراني بالمصرف خلال أربع (4) ساعات كحد أقصى من اكتشاف أي حادث سيبراني حرج، وخلال اثنتي عشرة (12) ساعة للحوادث عالية الخطورة، بما يمكّن المصرف من الوفاء بنوافذ الإبلاغ التنظيمي لساما."`
- **Clause 5.1 (SLA & Credit):** `"يضمن المزود توافر الخدمة بنسبة لا تقل عن 99.9% شهرياً (أساس 720 ساعة). في حال تجاوز التوقف غير المخطط له 8 ساعات شهرياً (مثل 9 ساعات)، يستحق المصرف خصم تعويض توقف بنسبة 20% من الرسوم الشهرية (100,000 ريال شهرياً)."`
- **Clause 7.2 (Precedence):** `"حُرر هذا الملحق باللغتين العربية والإنجليزية، وفي حال التعارض يسود النص العربي."`

---

## 6. Verbatim Bilingual Clauses for Hero Traps (`CNT-01` WadiGrid)

To ensure deep-linked clause highlighting works with exact character offsets in the Bilingual Clause Viewer:

1. **Clause 8.1 & 8.3 (SLA & 30-Day Claim Window):**
   - **AR:** `"يضمن المزود توافر البنية السحابية بنسبة 99.5% شهرياً (720 ساعة). عند الانخفاض دون 99.5% وحتى 99.0% يستحق العميل خصماً بنسبة 10% (10,000 ريال)؛ ودون 99.0% وحتى 98.0% بنسبة 25% (25,000 ريال)؛ ودون 98.0% بحد أقصى 40% (40,000 ريال). يُشترط تقديم طلب الخصم كتابياً خلال ثلاثين (30) يوماً من تاريخ التوقف وإلا سقط الحق فيه."`
   - **EN:** *"Provider guarantees 99.5% monthly uptime (720h basis). Credits: 10% (<99.5%–99.0%), 25% (<99.0%–98.0%), capped at 40% (<98.0%). Written claim must be submitted within 30 days of the outage or is forfeited."*
2. **Clause 9.3 & 9.5 (Bahrain DR Backup & 48h Breach Notice):**
   - **AR:** `"تُستضاف البيانات الأساسية في مركز بيانات الرياض، مع نسخ احتياطي متزامن للتعافي من الكوارث في مركز بيانات المنامة (مملكة البحرين). يخطر المزود العميل بأي حادث أمني خلال ثمانٍ وأربعين (48) ساعة."`
   - **EN:** *"Primary data is hosted in Riyadh, with synchronous disaster-recovery replication to Manama (Kingdom of Bahrain). Provider notifies Customer of security incidents within 48 hours."*
3. **Clause 11.4 (Ambiguous Force Majeure / Third-Party Provider — CTL Art. 125 Two-Readings Hook):**
   - **AR:** `"لا يتحمل المزود مسؤولية التوقف الناتج عن القوة القاهرة أو تعطل مزودي الخدمات الخارجيين الخارجين عن سيطرته المباشرة."`
   - **EN:** *"Provider shall not be liable for downtime resulting from Force Majeure or failures of third-party service providers beyond its direct control."*
   - **Reading A (Vendor Position):** Upstream power/cooling contractor is a "third-party provider" → excused (`SAR 0`).
   - **Reading B (Sawari Legal Position — CTL Art. 125):** Subcontractors retained by WadiGrid sit inside its performance sphere and are not Force Majeure unless expressly named → **`SAR 25,000` Claimable (Contingent, pending vendor agreement)**.
4. **Clause 14.1 & 14.3 (AR 90d vs. EN 60d Notice Trap + Registered Mail + 7% Auto-Renewal):**
   - **AR (Governs per Cl. 18.2):** `"يتجدد العقد تلقائياً لمدة ثلاث (3) سنوات إضافية بزيادة سنوية قدرها 7% ما لم يخطر أحد الطرفين الآخر بعدم الرغبة في التجديد قبل تسعين (90) يوماً على الأقل من تاريخ الانتهاء، وذلك عبر البريد المسجل أو شركة شحن معتمدة."`
   - **EN (Mismatch!):** *"This Agreement automatically renews for three (3) years at a 7% uplift unless either party delivers non-renewal notice at least sixty (60) days prior to expiry via registered mail or recognized courier."*
5. **Clause 18.2 (Precedence Clause):**
   - **AR:** `"في حال وجود أي تعارض أو اختلاف في التفسير بين النص العربي والنص الإنجليزي لهذا العقد، يسود النص العربي ويُعمل به."`

---

## 7. Canonical Data Schema & Offline Extraction Eval Baseline (CS329Z)

### 7.1 Shared Contract & Commitment Schema (Consumed by Seats 01, 02, 03)
```json
{
  "id": "CNT-01",
  "direction": "expense | revenue",
  "titleAr": "string",
  "titleEn": "string",
  "counterpartyAr": "string",
  "counterpartyEn": "string",
  "category": "hosting | customer_managed_it | cloud_saas | cybersecurity | telecom | lease | subcontractor | software_license | compliance_audit | insurance | procurement_supply | nda",
  "annualSar": 1200000,
  "monthlySar": 100000,
  "excludedMaterialitySar": 0,
  "isAmendment": false,
  "baseContractId": null,
  "overridesClauses": [],
  "dates": {
    "calendarType": "gregorian | hijri_umalqura",
    "startDate": "2024-04-20",
    "endDate": "2027-04-20",
    "hijriStart": null,
    "hijriEnd": null,
    "hijriNoticeCutoff": null,
    "noticeDaysAr": 90,
    "noticeDaysEn": 60,
    "governingNoticeCutoff": "2027-01-20",
    "noticeDeliveryMethod": "registered_mail_or_courier | email_permitted | ejar_and_registered_mail | etimad",
    "autoRenewalYears": 3,
    "autoRenewalUpliftPct": 7
  },
  "governingLanguage": "ar | en",
  "precedenceClauseRef": "Clause 18.2",
  "dataResidency": "ksa_only | ksa_plus_bahrain_dr | eu_frankfurt | uae_dubai | na | unreadable",
  "breachNoticeHours": 48,
  "sla": {
    "uptimePct": 99.5,
    "claimWindowDays": 30,
    "tiers": [
      { "belowUptimePct": 99.5, "minUptimePct": 99.0, "creditPct": 10 },
      { "belowUptimePct": 99.0, "minUptimePct": 98.0, "creditPct": 25 },
      { "belowUptimePct": 98.0, "minUptimePct": 0.0,  "creditPct": 40 }
    ]
  },
  "verificationStatus": "verified | needs_review | excluded_scan",
  "ocrConfidence": 0.96,
  "clauses": [
    { "ref": "14.1", "topic": "renewal_notice", "ar": "...", "en": "...", "confidence": 0.72, "flagged": true, "supersededBy": null }
  ]
}
```

### 7.2 Offline Extraction Eval Table (CS329Z Eval-First Ground Truth)
Used by the deterministic eval harness (`evals/corpus-eval.ts`) to grade live LLM extraction on `IMP-01`..`IMP-03` and sample corpus slices:

| Eval Dimension | Ground Truth Target (16 Corpus + 3 Staged) | Pass Metric (Code Grader) | Baseline Failure Mode Prevented |
|---|---|---|---|
| **AR/EN Notice Precedence** | Detect 2 mismatches (`CNT-01` 90d/60d, `CNT-13` 90d/60d) + cite exact Precedence Clause | `100%` recall, exact clause ref | Model quoting English 60d instead of governing Arabic 90d |
| **Data Residency Classification** | Flag 3 non-KSA contracts (`CNT-01` Bahrain, `CNT-09` Frankfurt, `CNT-12` Dubai) + `IMP-01` conflict | `F1 ≥ 0.95`, zero "Violates SAMA" conclusions | Conflating PDPL cross-border transfer with absolute SAMA ban |
| **Breach Notice Window** | `CNT-02`/`IMP-01` = `4h/12h` (SAMA); `CNT-04` = `72h` (PDPL); `CNT-15` = `2h` (NCA); `CNT-01` = `48h` | `100%` exact integer hours | Hallucinating 72h for bank SAMA contracts |
| **Amendment Supersession** | `CNT-06` overrides `CNT-05` `Cl. 7.2` (24h→2h) & `Cl. 5.1` (30d→60d, 780K→900K) | `100%` active-term resolution | Quoting stale base clause or double-counting SAR 900K + 780K |
| **Hijri Umm al-Qura Math** | `CNT-07` `1448-09-01 AH` → `2027-02-08`, `1448-12-30 AH` → `2027-06-05` | `0 days` error (deterministic) | Naive +3 Gregorian years (+32 days error) |
| **Unreadable Scan Abstention** | `CNT-08` (OCR 34%) & `IMP-02` (OCR 29%) → `excluded_scan`, `0` fabricated clauses | `100%` abstention, materiality preserved | Hallucinating clauses/dates from corrupted scans |

---

## 8. Saudi Legal Copy Checklist (Approved vs. Forbidden UI Strings)

Every UI label, tooltip, LLM system prompt, and Product Doc sentence MUST pass this checklist before release:

| Legal Area | Forbidden Copy (NEVER Ship) | Approved Copy (Use Verbatim Pattern) | Statutory Basis (Doc Reference) |
|---|---|---|---|
| **SAMA Data Residency** | *"Violates SAMA"* / *"Illegal Bahrain backup"* | *"Contractual mismatch: Bank Clause 12.1 (and Addendum Cl. 3.1) requires KSA-only storage & DR; WadiGrid Clause 9.3 replicates backups to Bahrain — flag for Legal/DPO review (verify SAMA written no-objection)."* | SAMA Rules on Outsourcing & CSF |
| **SAMA vs. PDPL Breach Window** | *"Bank requires 72-hour SAMA breach notice"* | Bank (`CNT-02`/`IMP-01`): **`4 hours (critical) / 12 hours (high)`** (SAMA CSF Domain 3). Healthcare/Personal Data (`CNT-04`): **`72 hours`** (PDPL Art. 20 / SDAIA). | SAMA CSF Domain 3; PDPL Art. 20 |
| **PDPL Cross-Border Transfer** | *"PDPL prohibits hosting outside KSA"* | *"Personal data hosted outside KSA (EU/UAE/Bahrain) — verify PDPL transfer mechanism (SDAIA adequacy decision or Standard Contractual Clauses) with DPO/Legal."* | PDPL & Transfer Regulation (Sept 2024) |
| **Arabic Governing Text** | *"Saudi law says Arabic always wins"* | *"Governing language: Arabic (per Clause 18.2). English text differs (60d vs. 90d) — confirm with Legal."* | Contractual Precedence Clause + Civil Transactions Law (M/191) |
| **Registered Mail vs. Email** | *"Email notice won't count / is void"* | *"Clause 14.3 requires registered mail/courier. Email notice risks being challenged as non-compliant (Saudi Law of Evidence Arts. 53–55 / Electronic Transactions Law) — prepare physical notice and confirm with Legal."* | Law of Evidence (M/43, Arts. 53–55); ETL (M/18); CTL |
| **2025 Commercial Register (CR)** | *"Subcontractor CR expired"* | *"Annual CR electronic confirmation due (`2027-01-15` via `business.sa`) — CRs no longer expire as of April 3, 2025 (90-day grace period)."* | 2025 Saudi Commercial Register Law |
| **Subcontractor Nitaqat** | *"Standalone VMS Saudization tracker"* | *"Contractual obligation (`CNT-02 Cl. 16.3`): Subcontractor (`CNT-11`) MHRSD/Qiwa Nitaqat certificate (3-month validity) due `2026-12-28`."* | MHRSD / Qiwa Nitaqat 3-mo cycle |
| **Force Majeure (Two Readings)** | *"WadiGrid owes us SAR 25,000"* (auto-decided) | *"Ambiguous clause (`Cl. 11.4`, CTL Art. 125): Reading A = Force Majeure (SAR 0) vs. Reading B = Subcontractor liability (**SAR 25,000 Claimable — Contingent**, pending vendor agreement). Requires Legal position."* | Civil Transactions Law (M/191, Art. 125 & Art. 174) |
| **GTPL Delay Penalties (Doc Only)** | *"GTPL fines are 20% on all contracts"* | *"Under Saudi GTPL (Royal Decree M/76, Art. 70, effective Jan 2027), delay fines cap at **6% (supply)** and **15% (services/other)** — down from 20% under 2019 M/128 — and apply solely to government contracts (`CNT-15`), not private bank MSAs."* | Royal Decree M/76 (effective Jan 2027) |
| **In-Kingdom AI Residency Posture** | *(omitted)* | **UI Footer & Doc Note:** *"Prototype runs on ephemeral demonstration APIs with zero real client data; production Signit deployment runs on in-Kingdom KSA cloud infrastructure with zero-retention LLM inference."* | SAMA / PDPL Enterprise Readiness |
