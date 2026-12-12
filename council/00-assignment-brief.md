# Signit — AI Product Manager candidate assignment (verbatim summary of the PDF)

Role: AI Product Manager. Effort: 2–3 days, AI agents encouraged. Submission: working prototype (hosted link or GitHub repo with run instructions). Multiple prototypes allowed; highlight the best.

## The problem
Enterprises handle thousands of contracts a year (vendor agreements, NDAs, SaaS subscriptions, employment, partnerships). They contain obligations, deadlines, auto-renewal traps, penalty clauses, compliance requirements buried in dense legal language. Today: shared drives of PDFs nobody reads after signing; spreadsheets of renewal dates (often outdated); legal reviews manually when something goes wrong; unfavorable terms discovered only after triggered; zero visibility into what the org has committed to across all contracts.
Result: money lost to forgotten auto-renewals, missed deadlines, contradictory terms across vendors, no way to answer "which of our vendor contracts have a liability cap below $1M?" or "what contracts are up for renewal in the next 90 days that we should renegotiate?"

## The challenge
Design and build a **post-signature contract intelligence system** — AI-powered product turning signed contracts from static, forgotten documents into a live, queryable, actionable knowledge base. Deliberately NOT about e-signatures or contract authoring.

## Personas (at least these three)
1. Legal counsel — assess risk exposure across portfolio, compare terms across similar contracts, catch problematic clauses before they become liabilities. Spends hours searching documents.
2. Procurement/operations manager — vendor relationships and renewals; what's coming up, what terms agreed, where leverage to renegotiate. Relies on calendar reminders and memory.
3. Executive (CFO/COO) — strategic view: total contractual commitments, concentration risk, upcoming financial obligations, compliance posture. Gets it weeks late, if at all.

## Evaluation
1. Problem decomposition & product thinking (30%): real pain vs surface symptoms; highest-leverage problems first; feasible-with-AI-today vs aspirational; deliberate trade-offs articulated.
2. Solution design & UX innovation (35%, heaviest): interaction design that feels new (generic dashboards with tables and filters are not interesting; paradigms that make legal info accessible to non-lawyers); AI-native UX (not AI bolted on; handling confidence/uncertainty; how users build trust in extracted info); multi-persona coherence (same data, different needs, without three separate products); edge cases & messiness (formats, languages, structures; AI wrong; ambiguous contract; missing data); progressive disclosure (CFO vs lawyer depth).
3. Functional prototype (25%): working interactive app, core flows demonstrated, polished enough, realistic sample data, state/navigation/flows feel like a real product.
4. AI integration (10%): live AI features (parsing, NL queries, summaries) = strong bonus, not required; at minimum simulate convincingly; bonus for creative AI in product or in build process.

## Deliverables
1. Product document, max 5 pages: problem analysis (real pains, non-obvious learnings, assumptions); solution overview (thesis, what left out and why); user flows & interaction model (2–3 core scenarios); AI architecture conceptual (capabilities, accuracy, confidence, failure modes); what with more time (phase 2).
2. (Most important) Working prototype: runnable, realistic sample data (no lorem ipsum), at least 3 distinct user flows, feels like a real product someone could test.

## What they DON'T want
Feature-list product doing everything badly; generic dashboard with charts/tables applicable to any domain; ChatGPT-in-a-box (only interaction = typing into chat); wireframes/Figma/non-functional; a copy of an existing product ("we will check").

## Practical
~3 calendar days. Use any AI tools, document which. Create own realistic sample contracts; data quality and realism is evaluated.

## What great looks like
Sharp angle rather than boiling the ocean; at least one interaction pattern that makes them say "oh, that's clever"; AI used naturally, not forced; deep empathy for users; prototype surprisingly complete for the timeframe.
