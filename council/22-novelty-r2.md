# 22 — Novelty check, round 2 (proposal v1)

Date: 2026-12-10. Sources are mostly vendor pages, so they show what vendors say they ship. "Not found" means it did not turn up in standard searches, not that it is proven absent.

## Verdicts

### (a) Simulate, TIME mode ("if we do nothing" scrubber): EXISTING DATA, NEW INTERACTION
- Spend tools forecast from contracts and show renewal calendars. Tropic "projects spend based on contracts signed" and keeps a renewal calendar (https://www.g2.com/products/tropic-tropic/features, https://tropicapp.io/blog/proactive-procurement-management).
- Vertice sends alerts ahead of auto-renewals (https://www.vertice.one/contract-renewal-management).
- Ironclad's Vendor Renewals view colour-codes notice deadlines (https://support.ironcladapp.com/hc/en-us/articles/40074088867863-Upcoming-Renewals-View-on-the-Dashboard).
- Not found anywhere: a draggable time axis where SAR moves from "still decidable" to "locked in" as cancel-by dates pass. The data is common; the interaction is fresh. Call it a view on renewal data, not a new capability.

### (b) Simulate, EVENT mode (what-if on the contract graph): EXISTS IN SUPPLY-CHAIN RISK, NEW IN CLM
- Resilinc runs what-if disruption scenarios and links them to revenue exposure (https://resilinc.ai/glossary/what-if-scenario-planning/, https://resilincorg.freshdesk.com/support/solutions/articles/159000409092-use-case-analyze-what-if).
- Interos puts dollars at risk on a supplier graph (https://itbrief.com.au/story/interos-launches-iq-platform-for-supply-chain-risk).
- Mitratech Prevalent maps fourth parties, concentration risk and critical dependencies (https://mitratech.com/products/prevalent/).
- OneTrust links vendor risk to the data map (https://www.onetrust.com/how-to-maintain-an-up-to-date-data-map-with-onetrust-vendor-risk-management).
- None of these work on **contract terms**. They do not show which clauses trigger, which customer promises lose their cover, or which deadlines start. Twist: the same "vendor fails" question as Resilinc, answered from the clauses. Credit the risk-tool idea openly in the doc.

### (c) Free question → clause line-up: EXISTS
- Harvey Review Tables: a free question becomes a column across documents, with a cited, highlighted passage in each cell (https://www.harvey.ai/platform/review-tables, https://help.harvey.ai/articles/using-review-tables).
- Luminance compares many contracts against a model clause and flags deviations (https://www.luminance.com/files/use_cases/Dil%20use%20cases%20%7C%20contract%20harmonisation%202021.pdf).
- LegalOn aligns and compares clauses article by article (https://intercom.help/legalon/en/articles/11685424-contract-comparison-feature-overview).
- Relativity Contracts Compare colour-codes differences (https://help.relativity.com/RelativityOne/Content/Contracts/Compare.htm).
- Showing clause text instead of a short answer is a small step from these. Keep it, because it meets the brief's "compare terms" need. Do not claim it as new.

### (d) Ambiguous clause → two readings, lawyer's choice propagates: NEW (as a product feature)
- Found only in research: generating clarification questions for ambiguous contracts (https://arxiv.org/html/2403.08053v1), and testing whether LLMs detect multiple meanings (https://karolinum.cz/en/journal/auc-iuridica/year-71/issue-4/article-15649).
- Sirion writes about ambiguity as a drafting risk (https://www.sirion.ai/library/contract-management/contract-ambiguity/).
- Not found in any CLM: AI shows two readings, a lawyer picks one, and every number that depends on it recomputes.
- Closest product pattern: Harvey's verified/locked cells, which stop re-runs but do not branch readings (https://developers.harvey.ai/guides/review_tables).

### (e) Commitment owner persona: EXISTS, WITH A TWIST
- Ironclad assigns extracted obligations to people and monitors them (https://ironcladapp.com/resources/articles/introducing-new-era-contract-intelligence).
- Leah: obligations "mapped to an owner ... escalated automatically" (https://leahai.com/use-cases/obligation-management).
- Docusign CLM: every contract has a named owner and alerts (https://www.docusign.com/en-us/products/clm).
- Twist: the screen states the consequence for a non-lawyer ("or we breach the bank contract"), and "Not mine" sends the item back to whoever assigned it. That is a UX detail, not a category. Don't lead with it.

### (f) Cancel → bilingual non-renewal notice → sent for signature with proof of delivery: NOT FOUND AS ONE NATIVE STEP
- Ironclad: the Renewal Brief can launch a renewal workflow (https://support.ironcladapp.com/hc/en-us/sections/42992352248727-Renewal-Agent). Ironclad-to-Docusign signing needs an iPaaS connector (https://tray.ai/connectors/ironclad-docusign-integrations/).
- Tropic recommends "renegotiate, replace, cancel, or auto-renew" (https://www.tropicapp.io/ai-procurement-software/saas-renewal-management). Its notice step was not found.
- Vertice tracks deadlines and negotiates for you. Sending a notice for you was not confirmed (https://vertice.one/inside-saas/software-renewal-deadline).
- The parts exist, but one-click closing of the loop was not found. It fits Signit well, since it owns signing and DGA-licensed proof of delivery. Keep it as an ending, not the lead.

### (g) Depth ladder: EXISTS AS A PATTERN
Progressive disclosure is standard UX. Cited answers linked to the source are what Harvey and Workday already do (https://blog.workday.com/en-au/workday-brings-agentic-ai-entire-contract-lifecycle.html). What is distinctive is *one* ladder (SAR → commitment → clause → PDF) for every persona. Present it as a design principle, not a feature.

## Pitch recommendation

**Lead with:**
1. **(b) EVENT what-if on the promise→guarantee graph.** It shows uncovered customer promises in SAR when a vendor fails or the PDPL data-residency rule applies. Supply-chain tools ask the question, but no CLM answers it from clauses. This is the "oh, that's clever" moment, and it rests on the declared promise→guarantee links, which competitors lack.
2. **(d) Two readings, lawyer's choice propagates.** No product found does this, and it hits the "AI-native UX / handling uncertainty" criterion directly. Pair it with the Arabic/English mismatch check from round 1, which was also not found. Together they make a trust layer no competitor shows.

The time scrubber (a) works best as the *view* for (b), not as a separate claim.

**Biggest copy risk: (c) the clause line-up.** An evaluator who knows Harvey Review Tables will see the same thing. Keep it small, call it "built on the known review-table pattern", and don't put it in the opening. Second risk: the Renewal desk wording ("cost of doing nothing", renegotiate/cancel). Tropic and the Ironclad Renewal Agent already make that pitch. Differentiate it only through the dependency leverage from the graph and the Signit-native Cancel step.
