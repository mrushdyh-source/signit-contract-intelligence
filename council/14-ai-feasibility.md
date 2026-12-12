# 14 — AI feasibility review (senior AI/ML + prototyper lens)

Verdict: the thesis (commitments, not documents) is sound. But the proposal treats four aspirational capabilities as if they were features: owner assignment, the back-to-back gap detector, leverage, and Arabic scan OCR. And the 3-day plan has no plan for the thing that will actually eat day 1, the sample data.

## 1. Capability ratings

| Capability | Rating | Why / what breaks |
|---|---|---|
| Clause & term extraction (EN, born-digital) | **HITL** | Frontier models handle well-defined fields well (parties, dates, term, renewal, notice, governing law). They fail on nuance: liability caps are often a *formula* ("fees paid in the prior 12 months", carve-outs for IP/data breach), not a number. On CUAD-based ContractEval, proprietary models lead but no model is clean, and models wrongly answer "no related clause" when one exists. "Cap < $1M" needs a cap-type field (fixed / formula / uncapped / unclear). |
| Same, Arabic | **HITL (weaker)** | There is little Arabic contract-extraction evidence. ArabLegalEval covers Saudi legal QA, not clause extraction. Extra traps: which language prevails in bilingual contracts, Eastern Arabic numerals, amounts written in words. |
| Hijri date normalization | **Works reliably if done in code, not by the LLM** | The LLM extracts the literal string. Code converts it with Umm al-Qura (`Intl` `islamic-umalqura`). Real edge case worth demoing: "سنة" in a Hijri-dated contract can mean a 354-day year, so the renewal date shifts about 11 days. Flag it as ambiguous; don't guess. |
| Scanned Arabic PDF OCR | **Aspirational → HITL** | KITAB-Bench: VLMs beat classic OCR by about 60% CER, but the best model (Gemini 2.0 Flash) reaches only about 65% on PDF-to-Markdown. Stamps, signatures and handwritten fill-ins fail. In the demo, show the scan as "low quality, verify everything". |
| Obligation extraction + **owner** | Extraction = HITL; **owner = aspirational from text** | Contracts name *parties*, not employees. An owner comes from org rules (contract owner, department, category) plus a human. Say this in the doc, or legal reviewers will. |
| Cross-contract back-to-back gaps | **Aspirational in general; reliable only as typed rules** | Two hard parts: (a) normalized comparable fields (uptime %, data residency, cap, payment days); (b) **linkage**: nothing in a PDF says client contract A depends on vendor contract B. The prototype must use user-declared links + deterministic rules, not "LLM finds conflicts". |
| NL query → structured grid | **Works reliably when it is NL → validated JSON filter over the extracted schema** | Do not use RAG over raw text. Failure mode: the question needs a field not in the schema. Say "not extracted yet → extract this field across 40 contracts?" (slow, live). Never silently return a partial grid. |
| Confidence scores | **Self-reported confidence is not meaningful** | Verbalized confidence is badly overconfident (Xiong et al., ICLR 2024). Use: (1) **citation verification**: the quoted span must exist in the source after Arabic normalization; (2) **agreement** between 2 runs or 2 models; (3) **rule checks**: renewal after effective date, notice < term, amount parses, currency present; (4) expected-field-missing. Show 3 tiers (Verified by human / Machine-checked / Needs review), never "87%". Calibrate the tiers against a gold set. |
| Leverage for renegotiation | **Aspirational as AI; fine as transparent heuristics** | "Price vs similar contracts" needs at least 3 truly comparable contracts, which 40 synthetic ones barely support. "SLA breaches" come from operational data, *not contracts*; the prototype must seed it and the doc must say so. The one hard fact is days to the notice deadline. Lead with that. |

## 2. Conceptual architecture (for the product doc)

1. **Ingest**: born-digital PDFs go to the model as native PDF input. Scans get a quality score from page-image heuristics plus model self-check, and low-quality scans are routed straight to review.
2. **Classify**: contract type and language(s), plus which language prevails. This picks the extraction schema per type.
3. **Extract to a typed schema**: every field = `{value, raw_text, quote, page, cap_type/ambiguity_flag}`. No field without a quote.
4. **Normalize in code**: dates (Hijri/Gregorian), currency (SAR), durations, numerals. The LLM never does arithmetic or calendar maths.
5. **Verify**: quote-in-source check, rule checks, second-run agreement on high-stakes fields (cap, renewal, notice, fees). The result is a confidence tier.
6. **Human gate**: risky or uncertain fields go to the verify queue. Signature-time capture is the zero-cost human gate for new contracts. Corrections are logged as labels.
7. **Commitment graph**: obligations/rights/deadlines/money linked to contracts, counterparties and internal owners (rules + human).
8. **Cross-contract rules**: back-to-back and concentration checks are deterministic over normalized fields and declared links. The LLM only *explains* a finding.
9. **Query**: NL → JSON filter (schema-validated, shown to the user as editable chips) → grid. Every cell links to its quote.
10. **Evals**: a gold set per field (EN/AR/scan split). Track precision/recall per field and the rate of wrong "not found" answers, and calibrate the tiers. Corrections feed the gold set. Fields with poor scores ship as "suggested", never "verified".

## 3. Prototype: live vs pre-computed vs simulated

- **Pre-computed (core, must never break)**: all 40 contracts were extracted *by your actual pipeline during the build* and committed as JSON, with a spot-check eval table (gold vs extracted per field). That earns the "AI in build process" bonus honestly and is a talking point for the 10%.
- **Live**: (a) upload one born-digital PDF: streamed extraction, quote verification and tiers appear live; (b) NL query → JSON filter → grid.
- **Fallbacks**: cache by file hash and query string. Recorded responses for 6–8 canned questions and 2 sample uploads. If there is no key or a 429, replay them, labelled "replayed response" (be honest; evaluators check).
- **Simulated**: SLA breach history, watch alerts firing, signature-time capture (a clickable mock flow), owner assignment rules.
- **Free Gemini tier is risky.** Free-tier quotas are per project and have been cut sharply. Reports range from 1,500 to 20 requests a day depending on model and date, and third-party tables disagree. Several evaluators on one hosted key can exhaust it in minutes. Free-tier inputs may also be used by Google to improve products, which is a bad look for "upload your contracts". Put a line in the doc.
- **Recommendation**: hosted = server-side key in an env var (never in the client bundle), with per-IP limit + cache + replay fallback. Add a **bring-your-own-key** field: kept in localStorage and sent only to your own API route per request. Locally, `GEMINI_API_KEY` is optional, and without it the app runs fully in replay mode. Pin the model name in env so a deprecated model is a config change.

## 4. Stack

Next.js (App Router) + TypeScript + Tailwind + shadcn/ui. **No database**: contracts + extractions as static JSON. Verify-queue corrections and pinned watches live in localStorage (Zustand persist), with a "reset demo" button. One API route uses `@google/genai`. Deploy to Vercel Hobby (free). Local start is `npm i && npm run dev`.

Key pragmatic call: **generate the contracts from structured ground truth** (JSON spec → LLM writes the bilingual contract text → render as HTML, print PDFs from it). You get free gold labels for evals, and source highlighting becomes span anchors in HTML instead of fighting PDF.js text layers in RTL. Keep 2–3 real PDFs (one scan) for the upload and messiness flows.

## 5. Top 5 build risks

1. **Sample data eats day 1.** 40 realistic bilingual contracts is a lot. *Mitigation:* spec-first generation; 10 full-length "hero" contracts plus 30 short ones (2–4 pages); plant the 5 messiness cases deliberately.
2. **Source highlighting in Arabic PDFs.** Arabic text extracted from PDFs is often reversed or uses presentation forms, so quote matching fails. *Mitigation:* HTML renders for the corpus. For uploads, NFKC + strip tashkeel + unify alef/ya/ta-marbuta, then fuzzy match.
3. **Live AI flakiness or quota on evaluation day.** *Mitigation:* cache, replay, BYOK; the core flows never depend on a live call.
4. **Scope: 5 headline interactions in 3 days.** *Mitigation:* the gap detector = 3 planted gaps via rules; signature capture = one mock flow.
5. **RTL/bidi bugs** (SAR amounts, mixed dates, percentages flipping). *Mitigation:* `dir` per element, `<bdi>` around numbers and Latin names, test Arabic screens on day 1, not day 3.

Also: the "ChatGPT-in-a-box" perception if NL query becomes the hero. Make the editable filter chips + grid + watch the hero, not the text box. Separately, don't put unverified Signit funding facts in the doc.

**If day 2 slips, cut in this order:** signature-time capture (show it as a doc figure) → live upload (keep a replayed extraction animation) → watch alerts (pin only) → scan OCR flow (show the flagged scan, nothing more) → leverage maths (keep the notice-deadline countdown). **Never cut:** click-to-source on every number, the verify queue with tiers, decision cards, the query grid.

## Sources
- ContractEval (CUAD-based, 19 LLMs, "no related clause" laziness): https://arxiv.org/abs/2508.03080
- LLM-orchestrated iterative retrieval on CUAD (TU Delft): https://repository.tudelft.nl/record/uuid:1cca8afa-7aae-425c-9d06-ce98dce177b9
- KITAB-Bench Arabic OCR/doc understanding: https://arxiv.org/abs/2502.14949
- ArabLegalEval (Saudi legal): https://arxiv.org/abs/2408.07983
- Verbalized confidence overconfidence (ICLR 2024): https://arxiv.org/abs/2306.13063
- Gemini API rate limits (official): https://ai.google.dev/gemini-api/docs/rate-limits
- Free-tier quota cut reports: https://discuss.ai.google.dev/t/do-they-really-think-we-wouldnt-notice-a-92-free-tier-quota/111262
