# 06 — Adoption, trust and user-side risk

Lens: what can go wrong (and right) for Noura, Khalid, Faisal and Majed when a machine starts reading their signed contracts and telling them things. Solution-blind. "Inference" marks my own reasoning.

## 1. Why contract tools fail after purchase

| Finding | Source |
|---|---|
| Contract value erosion averages 8.6–9.2% (best ~3%, worst >20%); WorldCC's 2025 work puts it near 9% of annual revenue, 15%+ in complex industries; contract data sits in ~24 systems on average | [WorldCC/Deloitte ROI](https://www2.deloitte.com/content/dam/Deloitte/us/Documents/Tax/us-tax-roi-of-contracting-excellence.pdf), [WorldCC 2025](https://info.worldcc.com/contract-management-aug-2025), [CFO.com](https://www.cfo.com/press-release/20250819-the-multi-million-dollar-leak-in-your-contracts-and-how-to-stop-it/) |
| Only 36% of 80 companies use a dedicated CLM, and only 28% of those enterprise-wide (~8 of 80); 86% store contracts in a DMS/shared drive; metadata extraction "manual, error-prone" | [Zuva survey via LawNext, 2024](https://www.lawnext.com/2024/03/despite-all-the-hype-over-clm-software-most-companies-dont-use-it-to-manage-their-contracts-survey-finds.html) (vendor-run) |
| Of CLM users, half rate maturity 1–2 of 5; under 1% rate 5 | [Legal Dept Ops Survey via Icertis, 2019](https://www.icertis.com/research/blog/new-survey-reveals-the-unrealized-value-of-contract-management-software/) (vendor) |
| Only 23% of 140 legal functions scored high on digital readiness; causes: poor planning, lawyers not involved in buying | [Gartner, Aug 2025](https://www.gartner.com/en/newsroom/press-releases/2025-08-11-gartner-says-legal-departments-are-not-realizing-the-full-benefits-from-technology-investments) |
| 37% of GCs report low confidence using advanced contract analytics | [Gartner, Oct 2025 (104 GCs)](https://www.gartner.com/en/newsroom/press-releases/2025-10-01-gartner-survey-shows-ai-and-contract-analytics-ar-urgent-priorities-for-general-counsel) |
| "Nearly 50% of first CLM implementations fall short" is widely attributed to Gartner but I could not find the primary source: **unverified** | [eDiscovery Today](https://ediscoverytoday.com/2024/04/29/many-first-time-clm-implementations-fail-heres-why-contract-best-practices/) |

Failure mechanisms (paraphrase): adoption drops when the tool adds steps to existing work ([PandaDoc](https://www.pandadoc.com/blog/clm-implementation-challenges/)); users bypass via email and local tools; when users fall off the "happy path", legal becomes the workflow engine ([Conventus](https://conventuslaw.com/business-of-law/why-matter-management-often-works-where-clm-struggles/)); unclear use case and treating CLM as only technology ([Deloitte UK](https://www.deloitte.com/uk/en/services/legal/perspectives/why-clm-implementations-fail.html)). No public, verified "shelfware %" exists; the evidence is indirect.

**Inference:** tools fail less from bad features than from (a) a data-entry tax paid by people who get no benefit, (b) a library that starts empty and never fills, (c) ownership sitting with legal only.

## 2. Human-AI trust in high-stakes work

- **Two failure modes.** Misuse (over-reliance) and disuse (under-reliance); the goal is *calibrated* trust that tracks real reliability, per function ([Lee & See 2004](https://pubmed.ncbi.nlm.nih.gov/15151155/)).
- **Automation bias** produces omission errors (missing what the tool did not flag) and commission errors (following a wrong flag), worse under multitasking ([Parasuraman & Manzey 2010](https://pubmed.ncbi.nlm.nih.gov/21077562/)). Omission matters most here: "no alerts" reads as "no risk".
- **Algorithm aversion.** People abandon an algorithm faster than a human after the same error, even when it outperforms the human ([Dietvorst et al. 2015](https://repository.upenn.edu/fnce_papers/58)); letting people adjust outputs, even slightly, reduces aversion ([Dietvorst et al. 2018](https://marketing.wharton.upenn.edu/wp-content/uploads/2020/07/Dietvorst-Overcoming-Algorithm-Aversion.pdf)).
- **Observed beats stated accuracy.** Claimed accuracy raises trust only until users see lower accuracy themselves ([Yin, Vaughan, Wallach, CHI 2019](https://par.nsf.gov/servlets/purl/10142468)).
- **Explanations alone do not cure over-reliance;** cognitive forcing (decide first, then see the AI) does, but users rate those designs least favourably ([Buçinca et al., CSCW 2021](https://arxiv.org/abs/2102.09692)). Over-technical explanations can backfire ([2025 review, 35 studies](https://link.springer.com/article/10.1007/s13347-026-01090-9)).
- **Legal AI errs, with citations.** Lexis+ AI and Westlaw AI hallucinated 17–33% of the time; "misgrounded" answers cite a real source that does not support the claim ([Magesh et al., Stanford RegLab/HAI](https://hai.stanford.edu/news/ai-trial-legal-models-hallucinate-1-out-6-queries)). Courts logged 120+ AI-hallucination decisions within two years of *Mata v. Avianca* ([Charlotin database, via ABA Journal](https://www.abajournal.com/web/article/meet-legal-ai-researcher-damien-charlotin)). So a citation is necessary but not sufficient: the cited text must actually say it.
- **Professionals' bar is high.** 91% say AI should meet a higher accuracy standard than humans; 41% say output must be 100% accurate to skip review; accuracy is the top AI investment barrier (50%) ([Thomson Reuters 2025](https://www.thomsonreuters.com/en/insights/articles/addressing-top-ai-concerns-what-you-really-want-to-know)).
- **Blame flows down.** In automated systems, the nearest human becomes the "moral crumple zone" who absorbs fault ([Elish 2019](https://papers.ssrn.com/abstract=2757236)).
- **Alert fatigue.** Clinical decision-support alerts are overridden at 49–96%, often >90%, driven by low specificity more than volume ([ACI review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7646870), [BMC 2017](https://link.springer.com/10.1186/s12911-017-0430-8)).

## 3. User-side risks per persona (inference, grounded above)

- **Noura (legal):** is the moral crumple zone — signs off on a summary she did not write; a misgrounded clause citation costs her credibility with the GC; fears her judgement becomes "checking the bot" ([TR: 48% of legal worry about independent judgement](https://www.thomsonreuters.com/en-us/posts/technology/future-of-professionals-2026/)). Arabic-governed contracts: LLMs trail experts on Saudi legal tasks (GPT-4o ~77–79% vs expert ~90% on MCQs; reasoning degraded in Arabic for one model) ([ArabLegalEval](https://arxiv.org/html/2408.07983v1)); the Arabic text prevails over English in Saudi practice ([Pinsent Masons](https://www.pinsentmasons.com/out-law/analysis/navigating-saudi-civil-transactions-law)), so an English-only reading is a legal risk, not a UX flaw.
- **Khalid (procurement):** exposure — the system makes visible missed renewals he "owned"; status loss if vendor knowledge stops being his leverage; extra work if he must fix extractions for 180 vendors; Hijri-calculated notice dates silently mis-converted ([Haqq practitioner note](https://www.haqq.ai/blog/contract-management-saudi-arabia-uae.html), unverified against CTL text).
- **Faisal (CFO):** false confidence — a portfolio total that looks precise but rests on missing or misread contracts, reported to the board; worst omission error.
- **Majed (IT ops):** alert fatigue and blame for obligations he never saw; plain-language summaries he cannot verify against legal text; surveillance feeling if SLA misses become visible upward.
- **All, data residency:** customers are government bodies and banks. Government data must stay in-Kingdom ([Morgan Lewis 2026](https://www.morganlewis.com/ru/blogs/sourcingatmorganlewis/2026/03/saudi-arabia-cloud-compliance-part-1-data-residency-and-contractual-expectations)); banks need SAMA approval and in-Kingdom cloud by default ([SAMA rulebook 3.4.3](https://rulebook.sama.gov.sa/en/node/3972)); PDPL cross-border transfers need safeguards and a transfer risk assessment ([King & Spalding](https://www.kslaw.com/insights/articles/international-personal-data-transfers-under-saudi-arabias-data-protection-law)). Contracts with these customers contain their data-handling clauses; sending them to a foreign model endpoint may itself breach them (inference).

## 4. Saudi/GCC context

- **Trust in AI is high, use outruns trust.** 62% of Saudis are willing to trust AI, 84% accept it ([KPMG/Melbourne 2025](https://kpmg.com/sa/en/insights/ai-and-technology/trust-attitudes-and-use-of-artificial-intelligence.html)); 69% of employees used AI at work last year ([PwC Hopes & Fears KSA 2025](https://www.pwc.com/m1/en/issues/upskilling/hopes-and-fears-2025/hopes-and-fears-ksa-2025.html)). Inference: low algorithm aversion at start, higher automation-bias risk.
- **Hierarchy.** Power distance 95, uncertainty avoidance 80 (Hofstede, regional estimate, [arXiv 1807.01930](https://arxiv.org/pdf/1807.01930)). Inference: juniors are less likely to challenge an AI output a senior has already seen; approvals need a named human owner.
- **Arabic first.** Arabic governs government and employment contracts ([Tamimi](https://turtl.tamimi.com/story/doing-business-in-saudi-arabia/page/12), [CMS](https://cms.law/en/int/legal-updates/saudi-arabia-s-national-arabic-language-policy-what-businesses-need-to-know)).
- **Local vendors.** Buyers interviewed in one case study would not consider a vendor without local presence ([Octopus Intelligence](https://www.octopusintelligence.com/competitive-insight-case-study-the-saudi-deal-that-almost-did-not-happen/), single anonymised case); government tenders give local SMEs a 10% price preference ([MoF regulation](https://mof.gov.sa/en/docslibrary/RegulationsInstructions/Documents/Regulations%20on%20Preference%20for%20Local%20Content%20and%20Local%20SMEs%20and%20Companies%20Listed%20on%20the%20Capital%20Market%20in%20Business%20and%20Procurement%20Transactions2.pdf)). Buying starts with an influencer/gatekeeper before leadership (same case study).

**Other company types:** retail — high volume, low-value leases/supplier terms, less residency pressure; healthcare — patient-data clauses and stricter PDPL sensitive-data rules; government entity — Arabic-only, Etimad-standard forms, residency non-negotiable, audit by the General Court of Audit (inference).

## 5. Opportunities

**Welcome (low threat, high relief):** finding a clause or date across hundreds of PDFs (search pain is universal); pre-filling metadata nobody wants to type (removes the data-entry tax); reminders of notice windows owners already know they miss; Arabic/English side-by-side reading for non-lawyers like Majed.
**Resisted:** anything that scores a person ("Khalid missed 12 renewals"); verdicts on legal risk without Noura in the loop; numbers reaching the board before an owner has seen them; anything that requires uploading government/bank contracts abroad.

How might we make the machine's reading cheaper to verify than to redo? How might we let the people who own the risk stay the ones who decide?

## 6. User-risk register

L = likelihood, I = impact (1–5). Scores are my judgement from the evidence cited above.

| Risk | Persona | L | I | Early warning sign | Design principle |
|---|---|---|---|---|---|
| Omission error: "no flag" read as "no risk" | Faisal, Khalid | 4 | 5 | Users stop opening contracts once summaries exist | Always state what was *not* read or found |
| Misgrounded citation | Noura | 3 | 5 | Spot-checks find citations that do not support the claim | Never show a claim without the exact source text beside it |
| One visible error kills use | All | 4 | 4 | Usage drops after a wrong answer is shared | Make correction easy and visible; show track record per field |
| Blame lands on the reviewer | Noura, Majed | 3 | 4 | People refuse to "approve" AI outputs | Separate machine-read from human-confirmed, with who confirmed |
| Alert fatigue | Majed, Khalid | 4 | 3 | Rising dismiss rate, unread alerts | Alert only on events with an owner and a deadline |
| Arabic text misread / English-only reading | Noura, Khalid | 3 | 5 | Disagreement between language versions | Treat the governing-language text as the source of truth |
| Hijri/Gregorian date errors | Khalid | 3 | 4 | Notice dates off by days | Show the original date as written next to any conversion |
| Data leaves the Kingdom | Faisal, Noura | 2 | 5 | Customer audit questions on processing location | Residency must be provable, not promised |
| Exposure / surveillance | Khalid, Majed | 3 | 3 | Users hide contracts or delay uploads | Surface portfolio gaps, not individual blame |
| Data-entry tax | Khalid, Majed | 4 | 4 | Library stops growing after month 1 | Nobody types what the machine can read |
| False precision to the board | Faisal | 3 | 5 | Totals quoted without coverage | Every number carries its coverage and confidence |

## 7. Design principles for trust and adoption

1. **Source beside every claim** — exact clause, page, governing language; a citation is checked, not decorative (Magesh et al.).
2. **Say what you don't know** — coverage, gaps and unread contracts are first-class output (Parasuraman & Manzey).
3. **Earn trust by observed accuracy** — let users see the track record, not a stated percentage (Yin et al.).
4. **Humans can adjust, and that is recorded** — correction reduces aversion and builds the record (Dietvorst 2018).
5. **Named human owner for every consequential output** — matches hierarchy and avoids crumple zones (Elish; Hofstede).
6. **Few, owned, dated alerts** — specificity over volume (alert-fatigue literature).
7. **Zero added typing** — the user who pays the effort must get the benefit (Zuva, PandaDoc).
8. **Arabic and residency are trust conditions, not features** — Arabic text prevails; government/bank data stays in-Kingdom (CTL commentary, SAMA, PDPL).
