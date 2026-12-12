# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary (landing page):** an enterprise buyer at a Saudi company: a CFO/COO, General Counsel, or Head of Procurement who owns contract risk and renewals across hundreds of signed contracts. Confirmed by the owner (2026-12-12).
- **Inside the workspace:** Legal Counsel (Noura), Procurement (Khalid), CFO (Faisal), plus execution owners (IT, Finance, vendor owners) who never log in and act from email.
- **Context:** this is a working prototype submitted for the Signit AI Product Manager assignment; Signit evaluators will open it from the product PDF.

## Product Purpose

Post-signature contract intelligence on top of Signit e-signature: turns signed contracts into one live graph of commitments that Legal, Procurement and Finance all read, and turns every risk into an action with an owner, reachable without a login. Success: value with an upcoming deadline is acted on before the deadline.

## Positioning

Risk lives between contracts, not inside them. The product links each customer contract to the vendor contract behind it, counts deadlines to the binding (often Arabic / Hijri) clause rather than the spreadsheet date, and sends owners one-click email actions. Money and dates come from tested deterministic rules; AI only finds, extracts and scans.

## Operating Context

Saudi enterprises; bilingual Arabic/English contracts where Arabic often governs; Hijri (Umm al-Qura) and Gregorian calendars; SAMA, PDPL and NCA regulation; notices that may require registered mail.

## Capabilities and Constraints

- Live AI clause search (English/Arabic to editable filter chips), live What-If scan, live extraction; back-to-back matrix; dual-calendar time scrubber; notice readiness; one-click email actions (Brevo, HMAC links); honest coverage for unreadable scans.
- Role sign-in without real accounts; state lives in the browser; Signit Vault is simulated (3 pre-staged imports).
- Next.js 15, React 19, Tailwind v4, Lucide icons. Arabic/English with full RTL is required. Landing test ids (`landing-page`, `locale-toggle-landing`, `launch-workspace-cta`, `hero-launch-cta`, `landing-enter-<persona>`) are used by E2E tests.

## Brand Commitments

- Product sits under the Signit name as a prototype; no Signit logo is used.
- No emojis; Lucide icons only.
- Owner rejects "AI slop" looks: generic card grids, coloured top/left borders on cards, dark stat boxes, numbered circles.

## Evidence on Hand

- Test portfolio (invented, labelled as such): 16 bilingual contracts for Sawari Managed Services, Riyadh; SAR 17.86M gross / 17.44M readable; SAR 3.6M liability gap (bank promised 6M, vendor covers 2.4M); 90-day Arabic vs 60-day English notice (30 days); SAR 252,000 renewal hike avoided; 1 unreadable scan worth SAR 420K excluded and disclosed.
- Only sourced external figure: WorldCC research, 8.6–11% of contract value lost to weak contract management.
- No customers, testimonials, logos, pricing, certifications or deployment claims exist. Never invent them.
- Images: `public/images/riyadh-kafd-hero.jpg` (existing). Owner wants real free-licence photos (Riyadh, people) and real product screenshots.

## Product Principles

1. Show the consequence first (money, a date, an owner); the clause sits one click below.
2. Never invent a number: AI finds, code computes.
3. Honest about blind spots: what cannot be read is disclosed, not hidden.
4. Reach the person who must act where they already are (email), not in another login.
