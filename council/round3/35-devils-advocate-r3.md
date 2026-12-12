# 35 — Devil's Advocate, Round 3 (`story.html`)

**Verdict: MODIFY (borderline RETHINK on structure) — Projected score: 68/100** (down from v1's ~73).
You had a sharp product in v1 ("simulate, not search") and a strong user insight in v2 ("handover at signing"). Instead of choosing, `story.html` stapled both together, wrapped 15+ features in a 32-month screenplay, and introduced broken financial math that a CFO or VP of Product will spot in 30 seconds.

---

## 1. The Single Weakest Point: The Temporal Paradox (Scripted Movie vs. Real Product)

The brief demands a prototype that *"feels like a real product someone could test"* with at least 3 distinct flows an unguided evaluator can explore. `story.html` is not a product architecture—it is a **6-minute chronological movie** spanning 32+ months on a single contract (Day 0 handover → Day 1 Teams card → Month 2 Saudization expiry → Month 4 outage → Month 32 renewal scrubber → Quarter-end board report).

How does a stateful web app show CloudPeak as *just signed today* (unverified, Bahrain backup unfixed) AND *4 months into operation* (9-hour outage, SAR 95K credits disputed) AND *41 days from its 3-year auto-renewal* at the same time?
- If the prototype steps through Chapters 1–6 linearly, it feels like a **scripted click-through deck**—the exact opposite of a live product.
- If it freezes at one date (say Month 32), Chapters 1–4 collapse into static history logs.
- Worse, CloudPeak is a **cartoon villain contract** carrying five planted traps at once (SLA gap, Bahrain backup, 60 vs. 90 bilingual mismatch, +7% 3-year auto-renew with registered-mail trap, and ambiguous force majeure). An evaluator who clicks any of the other 14–17 contracts will immediately suspect the rest of the portfolio is cardboard scenery around one rigged demo path.

## 2. A Feature-List in Disguise

Look at the merge table in `story.html`: in five of six rows, you kept **both** v1 and v2 (`الاتنين` or `v1 + v2`). Nothing was sacrificed. Counting the capabilities across the 6 chapters yields **15+ distinct features**:
1. Post-signing obligation extraction + 6-min legal verification
2. Back-to-back guarantee gap check + AI-suggested contract links
3. Arabic/English governing-language mismatch detector
4. Teams commitment card for IT owners
5. Instant CFO commitment ledger
6. Saudi vendor compliance document tracker (Saudization/CR/Zakat/GOSI)
7. Outage what-if simulator + two-way SLA credit calculator
8. Ambiguous-clause two-reading resolver with live CFO recalculation
9. Concentration-risk counter
10. Time scrubber ("Locked-in" SAR)
11. Formula-based notice calculator
12. Smart Cancel (dependency lock + registered-mail warning + letter prep)
13. Vendor performance history for negotiation
14. Board schedule with coverage & ERP disclaimer
15. Natural-language query → side-by-side clause lineup with excluded scans

Calling a 15-feature roadmap "6 chapters of one story" does not stop it from being the *"feature-list product doing everything badly"* that the brief explicitly rejects. Worse, it buries your single most memorable UX innovation—the Time Scrubber—until **minute 3:50** of a 6-minute demo.

## 3. A Thesis That Promises Three Products

> *"The moment a contract is signed, it briefs everyone who has to live with it, keeps them right until it ends, and shows the price of doing nothing before you pay it."*

That is three theses joined by commas:
1. **Onboarding/handover tool** ("briefs everyone")
2. **Lifecycle compliance/obligation tracker** ("keeps them right until it ends"—which signit.sa *already* advertises)
3. **Decision simulator** ("shows the price of doing nothing")

Compare that to v1's razor-sharp thesis (*"Contracts are a system you simulate, not a library you search"*). By hedging to satisfy both the UCD study and the hiring panel, the thesis lost its edge and now reads like generic CLM marketing copy.

## 4. The SAR Numbers Will Look Invented

A Riyadh hiring panel—especially anyone who has negotiated enterprise IT or SAMA-regulated bank contracts—will catch two glaring financial errors immediately:

- **Broken SLA credit math (Chapter 4):** Al-Rimal Bank pays SAR 6M/yr (**SAR 500K/month**). CloudPeak costs SAR 1.2M/yr (**SAR 100K/month**). For a single 9-hour outage (98.75% monthly uptime), `story.html` claims we owe the bank **SAR 310K** (62% of a monthly fee) and CloudPeak owes us **SAR 95K** (**95% of an entire month's hosting bill**!). Standard enterprise/cloud SLA credits are calculated on *monthly* recurring fees and typically pay 10%–25% for ~98.5%–99% uptime—never 95% for 9 hours. This looks like someone multiplied an annual fee by a percentage by mistake.
- **Double-counted / misleading renewal savings (Chapter 5):** The impact table claims **"SAR 3.85M lock-in avoided"** alongside **+SAR 252K saved**, even though Smart Cancel *forbids* cancelling because 3 customer contracts depend on CloudPeak. You were never avoiding SAR 3.6M of hosting spend; you avoided the **SAR 252K** (+7%) hike and 3-year term rigidity. Claiming SAR 3.85M avoided will make a CFO roll their eyes.
- **Consulting-deck ROI waterfall (Section C):** `SAR 180M × 9% WorldCC erosion × 15–25% capture = SAR 2.4M–4.0M`. WorldCC's ~9% figure spans *all* contract lifecycle leakage (pre-signature scoping, pricing, delivery), not just post-signature tracking. Labelling it an assumption helps, but it adds zero credibility when the contract-level math above it is wrong.

## 5. Scope Drift Into Excluded & Adjacent Categories

- **Authoring & E-signature (Chapter 5):** Smart Cancel drafts a registered-mail notice or triggers a Signit send. Even labelled "simulated," it pokes both explicitly excluded zones—and ironically, in your own hero story, Cancel is **locked** and email is **invalid**, so the button's main job is telling the user not to use it.
- **Vendor Compliance / VMS (Chapter 3):** Tracking 3-month Saudization/GOSI/Zakat/CR certificate expiries is vendor management tooling, not contract intelligence. Giving it a whole chapter dilutes the core thesis for a 20-second demo cameo.

---

## The 5 Decisions

- **D1 (Smart Cancel button): MODIFY.** Cut the letter-drafting and Signit-send simulation completely—they drift into excluded territory and aren't even usable in the hero scenario. Reframe it as a **"Notice & Exit Readiness" gate**: it surfaces the extracted notice rules (governing Arabic 90-day formula, mandatory registered mail, blocking customer dependencies) and stops cleanly at handoff.
- **D2 (Majed as Teams/email card, not switcher persona): APPROVE.** Keeps the switcher cleanly aligned to the brief's 3 personas while proving non-lawyer accessibility without a 4th dashboard.
- **D3 (AI suggests promise→guarantee links, Legal confirms): APPROVE.** Essential to answer "who builds the graph?" Scope strictly to typed commitment matching (SLA↔SLA, residency↔storage) with one confirm/reject interaction, and document false-positive limits.
- **D4 (Cut list + 15–18 contracts): MODIFY.** Approve all three cuts (live PDF upload, BYOK default, custom what-if) and 15–18 contracts, **but cut harder**: drop Chapter 3 as a standalone flow/screen (keep one Saudization obligation row inside the data) and drop letter generation from D1.
- **D5 (One hero story across all personas + ≥3 unguided flows): MODIFY.** Keep one hero *dependency chain* (Bank ← CloudPeak), **not** a 32-month 6-chapter script. Anchor the app at one real "Today" and spread the planted traps across 2–3 contracts so unguided exploration works in any order.

---

## How to Survive This Attack

1. **Anchor the entire prototype at ONE real date ("Today").** Put the Day-0 Handover + Back-to-Back Gap + AI Link Confirmation on a *newly signed* contract (e.g., a new backup/security vendor signed today), and put CloudPeak at Month 32 (41 days before renewal, with a recent outage credit dispute). Zero time-travel, real state, unguided evaluators can enter any flow in any order.
2. **Return to ONE sharp thesis.** Make the spine **Simulation & Consequence** (or **Live Commitment Dependencies**): Day-0 handover is simply *the first simulation you run the moment a contract is signed*, before gaps become penalties. Drop the three-part comma tagline.
3. **Fix the SAR math.** Base SLA credits on *monthly* fees (e.g., Bank SAR 500K/mo × 20% = SAR 100K; CloudPeak SAR 100K/mo × 25% = SAR 25K), or explicitly frame the bank exposure as a **contractual liquidated-damages / SAMA-breach penalty** distinct from hosting credits. Report Chapter 5's win honestly as **SAR 252K hike avoided + 3-year lock-in prevented**.
4. **Cut Chapter 3 as a flow.** Keep Saudization/CR as one obligation row in the bank contract so Saudi specificity stays without building a mini-VMS.
5. **Put the "oh, that's clever" moment in the first 60 seconds** on an interactive workspace—not gated behind a 6-chapter narrator.
