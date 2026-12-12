# 12 — Novelty check: does the proposal copy an existing product?

Date: 2026-12-10. Method: web search of vendor pages, help centres, release notes and trade press. Most sources are vendor marketing, so they show what vendors say they ship, not proof that it works.

## Bottom line

Each of the 8 elements exists somewhere. The thesis, "a commitment with an owner and a clock", is close to word for word what Leah (ContractPodAi) says, and the two headline interactions (renewal decision briefs, and a question turned into a cited grid) are shipped by Ironclad and Harvey. **Signit's own site already lists an Obligations Agent and a Renewal Agent.** If the proposal is pitched to Signit as it stands, it reads as "your roadmap plus Ironclad". The originality has to come from the twists below, not from the elements themselves.

## Element by element

### 1. Commitment/obligation as the core object: EXISTS (crowded)
- Icertis ObligationsAI plus the Vera Fulfillment Agent extract obligations and track fulfilment KPIs (https://www.icertis.com/products/operate/vera-fulfillment-agent/, https://www.icertis.com/products/platform/contract-performance/).
- Agiloft launched AI Obligation Management in Dec 2025, covering SLAs, renewals, payments and milestones (https://www.lawnext.com/2025/12/agiloft-launches-ai-powered-obligation-management-system-for-contract-lifecycle.html).
- Ironclad AI Obligation Extraction turns commitments into structured obligations that users verify, assign and monitor (https://ironcladapp.com/resources/articles/introducing-new-era-contract-intelligence).
- Leah Obligation Hub says obligations are "extracted at signature, mapped to an owner, monitored against deadlines, escalated" (https://leahai.com/use-cases/obligation-management).
- Sirion links obligations and SLAs to actual performance data (https://www.sirion.ai/platform/manage/contract-performance-management).
- **Signit's AI Assistant has an Obligations Agent that captures milestones, owners and dates** (https://signit.sa/en/ai-assistant, https://signit.sa/en/clm).
- Twist available: none in the object itself. Do not claim it as new. Use it as the base layer.

### 2. Renewal decision cards (renew / renegotiate / cancel with leverage): EXISTS
- Ironclad Renewal Agent (generally available since 15 May 2026) writes a four-section Renewal Brief before the notice window, surfaces savings and "obligation misses as leverage", and lets you launch the renewal workflow from the brief (https://support.ironcladapp.com/hc/en-us/sections/42992352248727-Renewal-Agent, https://support.ironcladapp.com/hc/en-us/articles/40504286943895-What-s-New-in-Ironclad-Special-Edition-May-2026, https://ironcladapp.com/resources/articles/meet-ironclad-agent).
- Docusign Iris "finds savings and renewal opportunities" across the portfolio (https://www.docusign.com/blog/docusign-iris-agreement-ai).
- Signit lists its own Renewal Agent (https://signit.sa/en/ai-assistant).
- Twist available: (a) the card ends in a recorded decision plus the reason, which builds a memory used next cycle ("last year we renegotiated and got 8%"); (b) leverage drawn from the org's own contract chain, for example "a customer contract needs this vendor until 2028, so cancelling is not a real option".

### 3. NL question → comparison grid with clause citations → pinned watch: EXISTS (all three parts)
- Harvey Review Tables: one row per document, one column per question, sentence-level citations that highlight the passage, verify/lock status, and new files processed automatically (https://www.harvey.ai/platform/review-tables, https://help.harvey.ai/articles/using-review-tables, https://developers.harvey.ai/guides/review_tables).
- Workday Contract Intelligence (Evisort) "Ask AI" answers with citations, and a question can be "saved as a live data field" across the repository. It also has search alerts (https://blog.workday.com/en-au/workday-brings-agentic-ai-entire-contract-lifecycle.html, https://doc.workday.com/content/dam/fmdita-outputs/pdfs/evisort/en-us/Workday-Contract-Management-and-Document-Intelligence.pdf).
- AskSirion gives portfolio answers with clause-level citations (https://www.sirion.ai/library/platform-brochures/asksirion-conversational-ai-platform-for-contracts/). Luminance Ask Lumi answers repository questions with links to the source (https://www.luminance.com/resources/videos/the-power-of-ask-lumi-in-the-repository/).
- Twist available: the watch fires **before signing**. At the Signit signing step, the system says "this draft would enter your 'cap < 1M' watch". The watch then becomes a gate on what gets signed, not an alert after the fact. Only an e-signature company sits at that point.

### 4. Confidence-based human verify queue: EXISTS
- Juro shows source highlights and confidence scores on bulk extraction (https://juro.com/product-updates/july-2025).
- LinkSquares marks values as high-confidence, "Inconclusive" or "Not Present" (https://help.linksquares.com/hc/en-us/articles/360001102754).
- Ironclad shows AI suggestions in green, and imported records stay "unverified" until checked (https://support.ironcladapp.com/hc/en-us/articles/12277809086615).
- Harvey cells carry verification and flag status (https://developers.harvey.ai/guides/review_tables).
- Twist available: order the queue by **money or risk at stake × uncertainty** rather than confidence alone, and send each item to the commitment's owner (the procurement manager confirms the price, legal confirms the cap), not to a single legal queue.

### 5. Signer confirms key terms at signature: PARTLY NEW
- Docusign Agreement Summary (Iris) shows the signer a plain-language summary and lets them ask questions while signing. It explains the terms but does not capture a confirmation (https://community.docusign.com/what-s-new-at-docusign-129/docusign-iris-how-docusign-powers-ai-features-across-the-agreement-journey-23658, https://www.techradar.com/pro/docusign-wants-to-use-ai-to-turn-your-complex-contracts-into-plain-english).
- Leah extracts obligations "at signature" (https://leahai.com/use-cases/obligation-management). Navigator auto-processes newly signed agreements (https://www.docusign.com/en-au/blog/answer-questions-about-your-business-with-custom-extractions).
- What looks new: a **human confirmation, captured at signing, that becomes the verified data record**. Strongest form: both parties confirm the same 5 terms. A mismatch ("you think 60 days' notice, they think 90") is caught before signing. Risk to address: a confirmed summary must never override the contract text. Label it "agreed reading", not a contract term.

### 6. Cross-contract back-to-back gap detection: EXISTS IN OTHER FIELDS, NEW-ISH IN CLM
- Flow-down gap detection between prime contract and subcontract is a known construction use case (https://datagrid.com/guides/construction-contract-red-flags).
- Sirion covers conflicts *within* a contract family (MSA, SOWs, schedules), not across counterparties (https://www.sirion.ai/fr/library/contract-insights/contract-intelligence-conflicting-terms-solutions/).
- A clinical-supply column describes the same gap problem with no tool named (https://www.clinicalleader.com/doc/accountability-gaps-can-break-clinical-supply-contracts-0001).
- None of the major CLMs checked (Ironclad, Icertis, Sirion, Workday, LinkSquares, Docusign, Juro, Leah) markets matching **sell-side promises against buy-side guarantees across different counterparties**. Present it as "commercial flow-down for services companies". Do not present it as invented from scratch.

### 7. Persona lenses on one dataset: EXISTS (standard practice)
- Role-based dashboards on one data model are "now standard practice" (https://legistify.com/blogs/contract-management-dashboard/). Conga ships procurement and contract dashboards (https://conga.com/node/11495). Leah has per-role solution pages, for example for the CLO (https://www.leahai.com/solutions/chief-legal-officer). Sirion has CFO-type views of SLA financial impact (https://www.sirion.ai/platform/manage/contract-performance).
- Twist available: no dashboards. **The same commitment object is shown at three depths**: the CFO sees the SAR at stake and the decision, procurement sees dates and leverage, legal sees the clause text. Moving between lenses is drilling into the same card. This matches the brief's "progressive disclosure" criterion.

### 8. Arabic + English bilingual contract intelligence: EXISTS IN MENA
- Signit's own AI Assistant supports Arabic and English (https://signit.sa/en/pricing, https://signit.sa/en/ai-assistant).
- Clauze.AI (Riyadh, backed by White & Case) offers Arabic/English review with risks and obligations (https://www.zawya.com/en/press-release/companies-news/clauze.ai-launches-as-the-first-enterprise-legal-ai-platform-built-for-saudi-arabia-and-the-region-483577).
- Other players: UrNamu (https://techindex.law.stanford.edu/companies/urnamu), IBRAAM (https://techindex.law.stanford.edu/companies/ibraam) and Lexzur Contra (https://www.lexzur.com/?p=29511).
- Luminance ran due diligence on 600 Arabic/English documents for a Saudi firm (https://luminance.com/news/press/20220315_khoshaim_.html).
- No vendor found handling **Hijri-aware deadlines**. HAQQ notes Saudi limitation periods run in Hijri years (354/355 days) and that Gregorian-only systems miss them (https://www.haqq.ai/blog/contract-management-saudi-arabia-uae). Ironclad's help centre admits it defaults to US date formats (https://support.ironcladapp.com/hc/en-us/articles/12277809086615).

## Three under-served directions that would read as original

1. **Arabic/English divergence detector ("which version wins?").** In bilingual Saudi contracts the Arabic text usually prevails (https://www.haqq.ai/de/blog/contract-management-saudi-arabia-uae.md), yet teams read the English. The product would flag every place where the two versions differ: numbers, notice days, caps, Hijri vs Gregorian dates. It would show both versions side by side and say "the Arabic says 90 days and the Arabic governs". No vendor found does this. It fits Signit's Arabic-first position, and planted sample data can prove it.
2. **Commitment chain / pass-through exposure.** Link each promise made to a customer to the vendor guarantee that backs it, and show uncovered exposure in SAR ("we promise 99.9%, our vendor gives 99.5%, so 0.4% of uptime is ours alone, worth SAR X in service credits"). The same link feeds renewal leverage ("you cannot cancel this vendor, 3 customer contracts depend on it"). Flow-down exists in construction, but not as a cross-portfolio commercial graph in CLM.
3. **Bilateral "agreed reading" at the moment of signing.** Both parties confirm the 5 key terms in the Signit flow, and mismatches block signing until resolved. The confirmed terms become verified data from day one, and pinned watches can stop a contract that breaches policy before it is signed. Docusign explains terms to signers but captures no confirmation. Only a signing platform can do this, so it makes Signit's strength the moat rather than a copy of Ironclad's post-signature tools.

Secondary option: a renewal **decision log** (what was decided, why, and the outcome) that turns each renewal into leverage for the next one. No vendor found keeps this record as a first-class object.
