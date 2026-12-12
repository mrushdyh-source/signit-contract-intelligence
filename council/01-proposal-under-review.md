# Proposal under review (draft v0 — written by the candidate's assistant, NOT validated)

## Context assumed
Signit (signit.sa) is a Riyadh-based, Arabic-first e-signature company (founded 2021, DGA Trust Service Provider licence, 700+ customers across government, financial services, healthcare, enterprise). Reported $15M Series A (Apr 2026, Raed Ventures) to expand into AI-powered contract lifecycle management. Assumption: this assignment previews their next product.

## Claimed real pains (vs symptoms)
- PDFs nobody reads → real pain: no OWNER of an obligation after signature; info exists but isn't tied to a person, a date, or a decision.
- Renewal spreadsheets → the alert comes late and doesn't say WHAT TO DO (renew / renegotiate / cancel) or how much leverage you have.
- Legal searches for hours → legal won't trust AI unless every number shows the source clause.
- CFO gets info late → CFO doesn't want a dashboard; wants "what changed and what needs my decision".
- Non-obvious: biggest risk is BETWEEN contracts ("back-to-back gaps"): we promise a client 99.9% uptime, our hosting vendor only promises us 99.5%; a client requires data in KSA, a vendor stores abroad.

## Thesis
"Every contract becomes a set of commitments, each with an owner and a clock." Core object = Commitment (obligation / right / deadline / money), not Document. The three personas are three LENSES on the same commitment graph.

## Key interactions
1. Decision cards instead of alerts: "Aramex Logistics renewal in 47 days: Renew / Renegotiate / Cancel", each with leverage (price vs similar contracts, SLA breaches, last notice day).
2. Question → Watch: a legal question ("liability cap < 1M") returns a generated comparison grid; each cell opens the source clause highlighted (Arabic + English side by side); pin it → becomes a standing watch that alerts when a new contract matches. Argued as "not ChatGPT-in-a-box".
3. Confidence = verify queue: low-confidence extractions go to a review queue, one-click confirm/correct, corrections logged.
4. Signature-time capture (Signit-specific): at the moment of signing, signer confirms 5 key terms → data human-verified from day one; competitors OCR legacy PDFs.
5. Back-to-back gap detector across contracts (the main "wow" for legal).

## Deliberately out
Authoring, redlining/negotiation, integrations (ERP/SAP), full ingestion pipeline, complex permissions.

## Prototype plan
Fictional Saudi retail/logistics group, ~40 bilingual (Arabic + English) contracts in SAR with Hijri + Gregorian dates; planted messiness (missing data, ambiguous clause, scanned doc, cross-contract conflict). Live AI: PDF upload extraction + natural-language questions using a free model (Gemini free tier) with cached fallback. Deliver GitHub repo + hosted link. Day 1 data + core flows; Day 2 AI + polish; Day 3 5-page doc + short walkthrough video.
