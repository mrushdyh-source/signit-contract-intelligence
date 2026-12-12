# 15 — Devil's Advocate review of proposal v0

Role: argue the angle is wrong, then build the strongest alternative. Research date 2026-12-10.

## 1. What holds up about Signit, and what doesn't

| Assumption in v0 | Verdict | Evidence |
|---|---|---|
| Riyadh, founded 2021, DGA Trust Service Provider licence | **True** | [arageek founder profile](https://www.arageek.com/en/i-am-mohamed-el-abbouri-i-treated-e-signatures-as-the-entry-point), [signit.sa/about](https://signit.sa/en/about) |
| Arabic-first | **True, and stronger than v0 says.** The founder: Arabic "is not a localisation layer". He names mixed-direction text and legal vs everyday Arabic. | arageek |
| $15M Series A, Apr 2026, Raed lead, for AI CLM | **True.** STV, Seedra, Takamol and Suhail also joined. | [Signit blog](https://signit.sa/en/blogs/Signit-raises-15m-series-a-ai-contract-management-saudi), [Wamda](https://www.wamda.com/en/2026/04/signit-raises-15-million-series-a-led-raed-ventures) |
| 700+ customers: gov, financial services, healthcare, enterprise | **True but self-reported.** The founder says 30+ government entities. No bank is named anywhere. | same |
| "This assignment previews their next product" | **Mostly wrong.** See below. | [signit.sa/clm](https://signit.sa/en/clm), [signit.sa/ai-assistant](https://signit.sa/en/ai-assistant) |

**The fact v0 missed:** Signit already *sells* the post-signature product, at least in its marketing. The CLM page lists all of these:
- a searchable vault
- "AI-powered import and classification of legacy contracts"
- automatic pulling of obligations, milestones and compliance triggers
- expiry alerts
- a "360° dashboard"
- portfolio analytics by value, terms and business unit

The AI Assistant page adds a chat assistant with dedicated **Obligations** and **Renewal** agents that pull "milestones, owners, and dates". That is v0's core thesis ("a commitment with an owner and a clock"), already on their website.

**What Signit most likely wants from this hire.** The CEO's Series A post names three pillars: drafting, review and obligation tracking. AI agents surface risks, but "every recommendation is surfaced, reviewed, and approved" by a person ([CEO post](https://signit.sa/en/blogs/CEO-Fund-Announcement)). The founder's line is "Trust is the product". He calls signing "roughly 2 per cent of the cycle" and wants CLM to be "an operating system, not an archive".

So they are not hiring someone to *think of* obligation tracking. They want someone who can make it real for regulated buyers:
- extraction a ministry or bank will trust
- Arabic handled natively
- a human approves before anything acts
- data kept in the Kingdom

They also need a product that makes the marketing claims hold up in a demo. My search found no public job post for this role, so its exact scope can't be checked.

## 2. The case against: the three arguments that hurt most

### Attack 1: It is Signit's own brochure, so it fails "a copy of an existing product. We will check."

Here is how the v0 features line up with existing products:
- **Commitments with owners and dates:** Signit's own Obligations agent.
- **Renewal decision cards:** renewal reminders with three buttons on them.
- **Verify queue:** standard in every extraction tool, including Docusign's obligation management.
- **Question → Watch:** a chat answer with a "pin" button, and the grid it returns is a table.

The evaluator will open signit.sa/clm next to the demo and see the same nouns. The only feature not on their site is the back-to-back gap detector, and v0 ranks it **fifth of five**. The thesis tells the hiring manager what they already published. That earns a "good fit" mark but no "oh, that's clever".

### Attack 2: Too broad. Five flagship features, three personas, two languages, two calendars, three days.

The brief explicitly punishes "a feature-list product doing everything badly" and rewards a "sharp angle". v0 promises:
- decision cards
- a question-to-grid-to-watch loop
- a verify queue
- signature-time capture
- a cross-contract gap detector
- live PDF extraction
- natural-language queries
- about 40 bilingual contracts with Hijri dates

Each feature gets less than half a day. Prototype polish is 25% of the score, and every half-built flow pulls that score down.

The bilingual corpus is a trap of its own. Machine-translated Arabic legal text is easy to spot for a Riyadh reviewer. The brief says data realism is graded, so 40 mediocre Arabic contracts are worse than 15 good ones.

### Attack 3: The two "Signit-specific" ideas are the weakest parts.

**Signature-time capture**
- It breaks the brief's one stated limit: "deliberately NOT about e-signatures". It reads as a candidate who can't leave the comfort zone.
- It doesn't touch the brief's actual problem, which is the backlog of shared-drive PDFs that are *already signed*.
- It is also bad product. The person signing is usually an authorised signatory (a CEO or GM) who doesn't know the SLA figure. Counterparties won't confirm your internal fields. Adding steps at the moment Signit earns its money is a risk to revenue.

**Back-to-back gaps, as v0 frames them**
- The fictional client is a retail and logistics group. That kind of business rarely has paired upstream and downstream contracts, so the gaps would be rare and the detector would mostly stay empty.
- The hard problem is knowing which vendor contract backs which customer contract. That link exists in no repository, and v0 doesn't address it.
- A wrong "gap" shown to legal is the fastest way to lose the trust v0 says is the whole game.

**Bonus own-goal: the model choice.** The Gemini free tier's terms say Google may use submitted content to "improve and develop" its products, and "human reviewers may read" it. They also say "Do not submit sensitive, confidential, or personal information" ([terms](https://aistudio.google.com/docs/terms)). A demo with a live "upload your contract" box built on that tier contradicts Signit's public "zero-retention AI models" promise.

## 3. Two angles that could beat it

### Alternative A: "What happens if…" (an exposure simulator driven by events)

**Thesis:** contracts matter when something happens, so the system starts from the event, not the document.

**Core interaction:**
1. The user picks or types an event from a short list of event cards, for example:
   - a vendor is acquired or goes bankrupt
   - SLA breaches at the hosting provider
   - a new data-residency rule from the national data regulator (NDMO)
   - we cancel the Jeddah project
   - the SAR price index rises 8%
2. The portfolio "lights up" as a blast-radius view showing:
   - which clauses trigger
   - what we owe, and what is owed to us
   - the notice deadlines that start now
   - the exit rights we hold
3. Every node opens the clause with its source text highlighted and a confidence badge.

**Back-to-back gaps come for free here.** "Hosting vendor misses 99.5%" automatically shows the three customer contracts where we promised 99.9%. The gap is shown at the moment it matters, which beats a list of maybes.

**Why it scores higher:**
- **UX innovation (35%):** it is not a dashboard and not chat, and none of Signit's pages describe anything like it.
- **Multi-persona coherence:** one event, three readings:
  - CFO: SAR exposure
  - legal: clause conflicts
  - procurement: fallback vendors and exit windows
- **AI is used naturally:** classify clauses, then do event-to-clause retrieval. This is feasible today.
- **The "oh, that's clever" moment** is built in.

### Alternative B: The "do-nothing price" renewal desk (narrow and deep)

**Thesis:** the most expensive line in any contract is the one that auto-renews, so make inaction carry a price.

**Core interaction:**
- One spine: renewals due in the next 120 days.
- Each renewal has a cost-of-inaction line. Example: "If nobody acts by 14 Jumada II (the notice day), this renews 3 years at +7% = SAR 1.26M."
- Next to it, a leverage brief:
  - the price compared with peer contracts
  - SLA breaches logged
  - weak clauses legal wants fixed
- Three people sign off on one shared card: legal attaches the clause asks, procurement sets the target, the CFO approves the money. Every figure links to its clause.

**Why it scores higher:**
- The sharpest possible angle, so 3 days is enough to make it polished.
- Highest accuracy: renewal, notice period and price-escalator fields extract reliably.
- The money is quantified, which hooks the CFO.
- It is clearly different from Signit's "reminders" because it says *what not acting costs* and *who decides*.

**Weakness:** lower ceiling on "new paradigm" than A.

## 4. Final call

**The original survives, but only as the data model, not as the pitch.** The "commitment" object is sound and matches the founder's "operating system, not archive" idea. The product built on it has to change.

These changes are needed so the attacks no longer land:
1. **Lead with Alternative A's event simulator as the hero interaction.** Fold the back-to-back detector into it, so gaps appear when an event exposes them. Keep renewal decision cards as flow 2, with B's "do-nothing price", and the verify queue as flow 3. Drop Question → Watch as a separate feature; at most it becomes "save this scenario".
2. **Show you read signit.sa/clm.** One line in the doc: "Signit already promises extraction and reminders; this shows what makes them trusted and acted on." That defuses "copy".
3. **Move signature-time capture to the phase-2 section only:** one paragraph on Signit's unfair data advantage, no prototype flow.
4. **Re-cast the fictional client** as a Saudi IT/facilities integrator with government and bank customers and international SaaS vendors. Upstream and downstream contracts then really exist, and gaps become common, not rare.
5. **Corpus of 20–25 contracts, not 40:**
   - government contracts Arabic-primary
   - SaaS contracts English
   - a few bilingual, with the Arabic text prevailing
   - Arabic checked by a native reader
   - Hijri dates only where government contracts use them
6. **Model honesty:** synthetic data only in the demo. The architecture section names a zero-retention, in-Kingdom model path. Remove the open upload box, or label it "synthetic contracts only".
7. **Add an evidence rule to every flow:** no number appears without its clause, its confidence, and a single click to "mark wrong".

If those seven changes are made, Attacks 1–3 no longer land. Without them, v0 is a well-researched copy of the hiring company's own website.
