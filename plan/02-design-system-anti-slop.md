# 02 — Editorial Design System & Anti-Slop Screen Blueprints
**Seat:** Editorial Design Director (Anti-Slop) — Build-Plan Council  
**Product:** Signit Post-Signature Contract Intelligence · **Sawari Managed Services (سواري للخدمات المدارة)**  
**Status:** Execution-Ready Design Specification (Plan Only — Zero Application Code)  
**Grounded In:** `SPEC-FINAL.md`, `39-synthesis-r3.md`, Zyada `DESIGN.md`, Numuw editorial anti-slop rules, Stanford CS329Z AI trust discipline.

---

## 1. Visual Direction & Editorial Philosophy

### 1.1 Aesthetic Thesis: "Riyadh Sovereign Instrument" (Architectural Alabaster & Obsidian Ink)
Enterprise post-signature contract intelligence is a **high-precision legal & financial instrument**, not a consumer app, not a warm coffee-shop landing page, and not a generic SaaS dashboard. Its identity must stand **100% on its own**—completely distinct from Numuw (warm Montessori cream + orange + Cairo) and completely distinct from Zyada (warm beige paper + amber + Plus Jakarta Sans).

- **Visual World:** Crisp **cool-neutral architectural alabaster (`#F7F8FA`)** framing **pure legal document sheets (`#FFFFFF`)** with **deep obsidian navy ink (`#0B1220`)**, **1px architectural hairlines**, and **Sovereign Navy (`#1B3A5C`)** as the rationed institutional accent. Every single color, border, font, and spacing value exists for a functional legal/financial reason:
  - **Instrument Frame (`#F7F8FA` / `#EEF1F5`) vs. Binding Legal Sheet (`#FFFFFF`):** Creates immediate figure-ground clarity between the analytical workspace and the verbatim contract text.
  - **Sovereign Navy (`#1B3A5C`):** Boardroom, CFO, and General Counsel authority—calm, decisive, zero hype.
  - **Precision Semantic Ink:** **Crimson Seal (`#B42318`)** exclusively for legal/financial risk & traps; **Emerald Stamp (`#0D6E52`)** exclusively for human-verified confirmations; **Ochre Band (`#B54708`)** exclusively for AI uncertainty & contingent claims (which visibly shrinks as Legal verifies).
- **Anti-Reference:** Generic Tailwind SaaS dashboards (4-up equal KPI cards, purple/blue AI sparkle gradients, puffy rounded pill clouds, emoji-decorated headers, drop-shadow card walls, ChatGPT-in-a-box sidebars) AND any visual carryover from Numuw or Zyada.
- **One Authored Motion Moment:** The **Time Scrubber & Uncertainty Band** tightening in real time as Legal verifies commitments (and Faisal's contingent claim updating live on Reading B). Everything else enters quietly (`150–220ms`, `cubic-bezier(0.2, 0, 0, 1)`), with full `prefers-reduced-motion` support.

### 1.2 Daylight-First Rationale
**Daylight is the primary and shipped theme for the prototype.**
1. Legal counsel (Noura) and CFOs (Faisal) audit dense bilingual clauses and SAR ledgers in bright Riyadh offices; obsidian ink on cool alabaster & crisp document white maximizes legibility on Arabic diacritics and dense tabular numerals.
2. Authoring one museum-grade daylight theme ensures flawless contrast and zero dark-mode regressions.
3. Optional `[data-theme="dark"]` tokens are provided in Section 2.4 strictly as a Phase-2 extension.

---

## 2. Exact Color Token System

**Hard Rules:**
- **Figure-ground discipline:** `--ground` (`#F7F8FA`) is the analytical instrument frame; `--sheet` (`#FFFFFF`) is reserved strictly for legal document sheets, drawers, modals, and active editable inputs.
- **Zero CSS gradients** (`linear-gradient`, `radial-gradient`, gradient text).
- **Zero glow shadows** or colored elevation shadows. Separation is achieved via **1px architectural hairline borders** and crisp luminance steps.
- **Rationed Accent:** Sovereign Navy (`--accent: #1B3A5C`) marks only primary actions, active navigation indicators, and keyboard focus. Semantic colors (Crimson, Emerald, Ochre) appear **only** when carrying legal/financial meaning.

### 2.1 Core Surface, Ink & Hairline Tokens (Daylight)

| Token | Hex / Value | Contrast vs `--ground` | Role & Exact Usage |
|---|---|---|---|
| `--ground` | `#F7F8FA` | — | Primary workspace frame (cool architectural alabaster). |
| `--surface` | `#EEF1F5` | — | Secondary structural bands: sidebar rail, table header band, scrubber track bed, filter bar well. |
| `--sheet` | `#FFFFFF` | — | Legal reading & input surfaces ONLY: Bilingual Clause Viewer paper, Notice & Exit drawer, Import modal, editable inputs. |
| `--ink` | `#0B1220` | `17.8:1` | Primary headings, body copy, SAR figures, governing clause text (obsidian navy-black). |
| `--ink-muted` | `#475467` | `7.4:1` | Secondary metadata, table labels, timestamps, English sub-labels (cool slate graphite). |
| `--ink-subtle` | `#667085` | `4.8:1` | Footnotes, inactive tabs, placeholder text, silent contract rows. Clears WCAG AA 4.5:1. |
| `--hairline` | `rgba(11, 18, 32, 0.10)` | — | Default 1px architectural rules (rows, column dividers, top bar, filter tokens). |
| `--hairline-strong` | `rgba(11, 18, 32, 0.22)` | — | Active input borders, drawer edge, focused filter segments, table total double-rule. |
| `--row-hover` | `rgba(11, 18, 32, 0.03)` | — | Subtle hover tint on ledger rows and selectable account rows. |

### 2.2 Rationed Primary & Semantic Status Tokens (Daylight)

| Token | Hex / Value | Contrast vs `--ground` | Role & Exact Usage |
|---|---|---|---|
| `--accent` | `#1B3A5C` | `10.8:1` | **Sovereign Navy.** Primary CTA fill (with `#FFFFFF` text), active tab 2px underline, primary focus ring. |
| `--accent-hover` | `#122943` | `13.9:1` | Primary CTA hover/pressed state. |
| `--accent-tint` | `#EBF1F6` | — | Whisper background for active filter segment focus, active sidebar watch, selected row. |
| `--risk` | `#B42318` | `6.0:1` | **Crimson Seal.** Notice cutoff trap, SLA gap (`99.5% vs 99.9%`), downstream dependency warning, Bahrain residency mismatch. |
| `--risk-tint` | `#FEF3F2` | — | Whisper bed for high-severity warning strip (paired with 3px `border-inline-start: 3px solid var(--risk)`). |
| `--risk-border` | `rgba(180, 35, 24, 0.28)` | — | Hairline border on risk callouts and protective-override notice box. |
| `--verified` | `#0D6E52` | `5.9:1` | **Emerald Stamp.** Legal-verified stamps, confirmed promise→guarantee links, resolved Majed actions, verified math rows. |
| `--verified-tint` | `#ECFDF5` | — | Whisper bed for confirmed state or verified clause band. |
| `--caution` | `#B54708` | `5.1:1` | **Ochre Ledger.** Contingent CFO claims (`Reading B`), pending AI links, 4-of-12 unverified commitments, API rate-limit fallback banner. |
| `--caution-tint` | `#FFFAEB` | — | Whisper bed for contingent values, uncertainty callouts, matched search highlight in Clause Viewer. |
| `--caution-band` | `rgba(181, 71, 8, 0.16)` | — | Fill for the **Uncertainty Band** inside the Time Scrubber (paired with diagonal 45° CSS hairline hatch `rgba(181, 71, 8, 0.24)`). |
| `--excluded-tint` | `#E9EDF2` | — | Diagonal-hatched surface for the 1 unreadable/excluded scan row & silent contracts. |
| `--teams-chrome` | `#464EB8` | — | **Scoped ONLY** to the 3px top accent rule + icon inside Majed's embedded Microsoft Teams card preview so it visually reads as an external Teams surface. Never used elsewhere. |

### 2.3 Elevation & Border Rules (Flat Architectural Discipline)
- **Level 0 (Page & Sections):** Flat on `--ground` or `--surface`, separated strictly by `1px solid var(--hairline)`. Zero shadow.
- **Level 1 (Interactive Controls / Filter Tokens / Buttons):** `1px solid var(--hairline-strong)`, `border-radius: 4px` (or `6px` max for drawers/modals). Zero shadow.
- **Level 2 (Slide-Over Drawers & Modals ONLY):** `--sheet` (`#FFFFFF`), `1px solid var(--hairline-strong)`, subtle structural separation shadow `0 12px 32px rgba(11, 18, 32, 0.08)` + backdrop `rgba(11, 18, 32, 0.28)` (NO `backdrop-filter: blur`).

### 2.4 Optional Phase-2 Dark Tokens (Reference Only — Do Not Ship Toggle in v1)
`--ground: #0B101B` · `--surface: #121927` · `--sheet: #182133` · `--ink: #F2F4F7` · `--ink-muted: #98A2B3` · `--hairline: rgba(242, 244, 247, 0.12)` · `--accent: #5C9CE6` · `--risk: #F97066` · `--verified: #32D583` · `--caution: #FDB022`.

---

## 3. Typography System & Bilingual RTL/LTR Architecture

### 3.1 Font Stack (100% Distinct from Numuw's `Cairo` & Zyada's `Plus Jakarta Sans` / `Inter`)
We use the **IBM Plex Super-Family** (`next/font/google`) — engineered specifically for institutional finance, legal precision, and harmonious Arabic+Latin baseline alignment:
1. **Primary Bilingual UI & Arabic Prose Face:** **`IBM Plex Sans Arabic`** (weights `400`, `500`, `600`, `700`).
   - *Reason:* Clean, authoritative Neo-Grotesque Arabic terminals (completely distinct from Numuw's rounded `Cairo`), matched Latin metrics so mixed Arabic/English legal sentences never jump baselines.
2. **Tabular Data, Financial & Legal Reference Face:** **`IBM Plex Mono`** (weights `400`, `500`, `600`).
   - *Reason:* Mandatory on every SAR amount (`SAR 252,000`), day countdown (`41d`), SLA percentage (`99.9%`, `25%`), clause citation (`CL 18.2`, `Art. 53–55`), Gregorian & Hijri date (`1448-08-14 AH` / `2027-01-22`), and confidence score (`0.94`). Always paired with `font-variant-numeric: tabular-nums` so numbers align vertically and never jitter when state updates live.
3. **Optional Legal Document Accent Face (English contract headers & Login thesis only):** **`IBM Plex Serif`** (weights `500`, `600`).
   - *Reason:* Adds quiet legal-brief gravitas to English document titles and the Login thesis without introducing an unrelated font family.

### 3.2 Type Scale & Line-Height Table

| Role | Family | Size | Weight | Line Height | Tracking | Notes |
|---|---|---|---|---|---|---|
| **Login / Hero Thesis** | IBM Plex Sans Arabic | `clamp(1.75rem, 2.6vw, 2.375rem)` (`28–38px`) | `600` | `1.25` | `-0.02em` (EN) / `0` (AR) | `text-wrap: balance`. Never gradient-filled. |
| **View Title (H1)** | IBM Plex Sans Arabic | `1.375rem` (`22px`) | `600` | `1.3` | `-0.015em` (EN) / `0` (AR) | Sits directly on `--ground` with hairline below. |
| **Section Heading (H2)** | IBM Plex Sans Arabic | `1rem` (`16px`) | `600` | `1.4` | `0` | Plain text; NO eyebrow pill above it. |
| **Dominant Financial Figure** | IBM Plex Mono | `clamp(1.75rem, 2.2vw, 2.125rem)` (`28–34px`) | `600` | `1.1` | `-0.02em` | `tnum`. Currency unit (`SAR`) set at `0.55em` in `--ink-muted`. |
| **Secondary Metric Figure** | IBM Plex Mono | `1.25rem` (`20px`) | `500` | `1.2` | `-0.01em` | `tnum`. |
| **Body & Ledger Cell** | IBM Plex Sans Arabic | `0.875rem` (`14px`) | `400` / `500` | `1.6` | `0` | Ledger rows use `13.5–14px` for high scannability. |
| **Legal Clause Prose** | IBM Plex Sans Arabic | `0.9375rem` (`15px`) | `400` | `1.75` (AR) / `1.65` (EN) | `0` | Measure strictly `58–68ch` in Bilingual Clause Viewer. |
| **Inline Metadata / Table Header** | IBM Plex Sans Arabic | `0.75rem` (`12px`) | `600` | `1.4` | `0.04em` (EN uppercase) / `0` (AR) | Plain text with `·` middle-dot separators. NEVER puffy pills. |
| **Micro Citation / Formula** | IBM Plex Mono | `0.75rem` (`12px`) | `400` / `500` | `1.4` | `0` | Visible math formulas (`100K × 25% = 25K`), clause IDs. |

> **Critical Arabic Typography Rule:** NEVER apply positive or negative `letter-spacing` to Arabic text (`[dir="rtl"]` or `lang="ar"`). Arabic is cursive; non-zero tracking breaks glyph ligatures. Restrict tracking adjustments strictly to Latin uppercase labels and `IBM Plex Mono` numerals.

### 3.3 RTL/LTR Logical Properties & Bilingual Rules
- **Default Posture:** The app supports a clean top-bar `عربي / EN` UI language toggle (defaulting to **English with native Arabic legal clauses & Saudi terms** OR **Arabic RTL** — both must be 100% first-class; recommended default for Signit Riyadh PM evaluators: **EN interface with inline Arabic governing clauses & Saudi terminology** + 1-click full `AR (RTL)` toggle, while the Bilingual Clause Viewer ALWAYS renders Arabic `dir="rtl"` and English `dir="ltr"` side by side).
- **Mandatory CSS Logical Properties (zero physical left/right in layout CSS):**
  - Use `margin-inline-start` / `margin-inline-end`, `padding-inline`, `border-inline-start`, `inset-inline-start`, `inset-inline-end`, `text-align: start`, `scroll-margin-inline`.
  - Never write `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `border-l-`, `text-left` in Tailwind; use Tailwind logical utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s-`, `text-start`).
- **Directional Isolation:**
  - SAR amounts, formulas, and clause numbers wrap in `<span dir="ltr" class="font-mono tabular-nums">` so `-41d`, `SAR 252,000`, and `99.5% vs 99.9%` never reverse in RTL mode.
  - Directional icons (arrows, chevrons, drawer close) mirror automatically in `[dir="rtl"]` via `rtl:scale-x-[-1]`.

---

## 4. Explicit Anti-Slop Ban List (Hard Enforcement Gate)

Every component PR / build pass MUST be audited against this ban list. **Any violation is a build blocker.**

| # | Banned Pattern ("AI Slop") | Mandatory Anti-Slop Replacement |
|---|---|---|
| 1 | **Zero Emojis anywhere in UI** (no `📌`, `🔍`, `⚠️`, `✅`, `📄`, `🤖`, `✨`, `🏢`, `🔒` in headings, chips, buttons, banners, or badges). | Use **Lucide line icons** (`14px` or `16px`, `stroke-width: 1.5`, inherited ink color) or plain typography. *(Note: `SPEC-FINAL.md` prose says `📌 Pin as Watch`; render as `<Pin size={14} strokeWidth={1.5} /> Pin as Watch`.)* |
| 2 | **Zero Puffy Pill / Cloud Chips** (`rounded-full` pastel bubbles for tags, contract types, statuses, or search filters). | Metadata uses **plain inline text with `·` separators** (`Hosting · SAR 1.2M/yr · AR Clause 18.2`). Interactive filter units use **flat `4px`-radius hairline-bordered structured segments** (`Field \| Op ▾ \| Value`). Status tags use a **6px solid dot + plain text** or a sharp `3px`-radius 1px hairline tag. |
| 3 | **Zero 4-Equal-KPI-Card Rows** (no symmetric 4-column grid of identical white cards with icon-in-circle + big number + delta). | Use an **asymmetric editorial ledger strip** directly on `--ground` separated by 1px vertical hairlines (e.g., 42% dominant financial figure + 22% / 18% / 18% secondary figures) or asymmetric 62/38 bento splits. |
| 4 | **Zero Numbered Circles / Letter-in-Circle Badges** (no colored circles around `1`, `2`, `3` or avatar initials in loud pastel blobs). | Use bare `IBM Plex Mono` numerals (`01`, `02`, `03`) in `--ink-subtle` or `--accent`, separated by hairlines. User identity uses a crisp `28px` square (`4px` radius) monogram in `--surface` with `1px solid var(--hairline-strong)` and `--ink` text. |
| 5 | **Zero Decorative Glass, Gradients, or Glow Shadows** (no `backdrop-filter: blur`, no `bg-gradient-to-*`, no glowing primary buttons, no "AI sparkle" animations). | Flat `--accent` fill (`#0E5A58`) with `--sheet` text, `4px` radius, `1px` crisp borders, zero box-shadow on resting controls. |
| 6 | **Zero Eyebrow Pill Labels & Boxed Option Grids** (no tiny uppercase pill above every H2; no 3 identical floating cards for login or scenario presets). | Headings carry themselves. Option lists (Login accounts, Two-Readings, What-if presets, Confidence Triage) use **editorial radio/action rows** separated by 1px hairlines with a `3px` `border-inline-start` active indicator. |
| 7 | **Zero ChatGPT-in-a-Box** (no chat bubbles, no bot avatars, no conversational fluff). | AI operates as an **instrument**: editable structured filter bar, confidence triage rows with source-clause citations, deterministic+LLM stress-test matrix. |
| 8 | **Zero Legal Conclusions in UI Copy** (no `"Violates SAMA"`, `"Email is invalid"`, `"SAR 3.85M saved"`). | Always cite the exact clause & route to Legal/DPO (e.g., `"Contractual mismatch · Flag for Legal/DPO review"`, `"SAR 252K price-hike avoided + 3-year lock-in prevented"`, `"Claimable (Contingent)"`). |

---

## 5. Global Shell & Persistent Chrome

All 3 views share one calm, fixed-height editorial shell. **No fake demo persona-switcher bar.**

```text
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ [Sawari · Signit]  |  Portfolio & Time   Handover & Stress Test   Clause Line-Up        │
│                       ────────────────                                                   │
│                                     [AR/EN]  [Story Tour (4)]  [Reset]  [NK Noura ▾]    │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│                           ACTIVE WORKSPACE VIEW (max-w: 1360px)                          │
│                                                                                          │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ In-Kingdom AI Residency Posture: Production targets Riyadh sovereign inference (zero     │
│ training retention); prototype uses sandboxed APIs on fictional Sawari data.  TODAY: ... │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

### 5.1 Top Navigation Bar (`56px` height, `--ground`, `border-bottom: 1px solid var(--hairline)`)
- **Start Zone:** Compact wordmark `SAWARI` (weight 600, `13px`, tracking `0.06em`) · hairline vertical divider · `Signit Intelligence` (`13px`, `--ink-muted`). Clicking returns to the logged-in persona's default view.
- **Center-Start Zone (3 Workspace Views):**
  1. `Portfolio & Time` (Default landing for **Faisal** & **Khalid**)
  2. `Handover & Stress Test` (Default landing for **Noura**)
  3. `Clause Line-Up` (Accessible to all 3 personas; primary search/comparison desk for **Noura** & **Faisal**)
  - Active state: `--ink` weight `600` + `2px solid var(--accent)` bottom bar flush with the header hairline. Inactive: `--ink-muted`. No pill background.
  - Badge counts (when actionable items exist): plain `IBM Plex Mono` numeral in parentheses or subtle terracotta dot (`Handover & Stress Test · 1`), never a red notification bubble.
- **End Zone (Utility & Real Profile Menu):**
  - `AR / EN` plain text toggle (`12px`, `font-mono`, hairline divider between modes).
  - `Guided Story Tour` quiet hairline button (`Compass` 14px icon + text) — toggles the optional collapsible Story Tour rail (collapsed by default).
  - `Reset Demo Data` quiet text button (`RotateCcw` 14px icon) — opens a small inline confirmation popover (`Reset all confirmations, Majed actions & imports to Today? [Cancel] [Reset]`).
  - **Profile Menu** (standard enterprise account menu): `28px` square monogram (`NL` / `KP` / `FC`) + Name (`Noura Al-Qahtani`) + Role (`Legal`) + `ChevronDown`. Clicking opens a clean flat dropdown:
    - Signed-in identity & persona lens summary
    - Hairline divider
    - `Switch Account` (returns to Login screen OR offers direct 1-click sign-in to the other 2 accounts cleanly inside the standard profile menu)
    - `Sign Out` (clears session and returns to Screen 0 Login).

### 5.2 Collapsible "Guided Story Tour" Rail (Optional, Never Forced)
- **Default state:** Collapsed (`0px` width) so evaluators immediately experience an unguided, open workspace.
- **Expanded state:** `296px` end-docked push/overlay rail on `--surface` with `border-inline-start: 1px solid var(--hairline-strong)`.
- **Structure:** 4 hairline-separated editorial beats (bare `IBM Plex Mono` `01`–`04`, zero circles) walking the single-"Today" **Masraf Al-Rimal ← WadiGrid** chain:
  - `01` **The 30-Day Arabic Cutoff Trap** (View 1 · Khalid/Faisal — scrub to Day +41 vs Day +71; inspect Notice & Exit Readiness).
  - `02` **Day-0 Bank Addendum Handover** (View 2 · Noura — import *Masraf Al-Rimal Addendum*, confirm the Pending AI link to WadiGrid).
  - `03` **Two Readings & Majed's Claim** (View 2 · Noura → Faisal — flip Reading B on the recent 9h outage, watch CFO's contingent claim move `0 → 25K`, click Majed's Teams card).
  - `04` **Portfolio Residency Sweep** (View 3 · Noura/Faisal — edit structured filter segments for PDPL/SAMA KSA residency, inspect bilingual clause viewer & excluded scan materiality).
- Each beat shows live completion state (quiet Forest check when the user actually performed that action in the shared state store) and a `Go to view →` link.

### 5.3 Persistent Footer (`36px` height, `--ground`, `border-top: 1px solid var(--hairline)`)
- **Start:** `In-Kingdom AI Residency:` (weight 600) `Production architecture targets Riyadh sovereign inference with zero training retention; this working prototype runs sandboxed server-side APIs on fictional Sawari Managed Services contracts.`
- **End:** `Anchor Date: 10 Dec 2026 (29 Jumada II 1448 AH)` in `IBM Plex Mono` (`11.5px`, `--ink-subtle`).

---

## 6. Wire-Level Screen Blueprints

---

### Screen 0: Real 1-Click Login Screen
**Goal:** Replace the fake demo switcher with an authentic, fast Riyadh enterprise sign-in that lets evaluators enter as any of the 3 core personas in 1 click (zero password typing friction) while establishing the product's single-spine thesis.

#### Layout Grid (Desktop `≥1024px`, centered `max-w: 1120px`, full-height on `--ground`)
**Asymmetric 56% / 44% Editorial Split** separated by a single 1px vertical hairline (`--hairline`).

```text
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ SAWARI MANAGED SERVICES · SIGNIT INTELLIGENCE                                  [AR / EN] │
├──────────────────────────────────────────────┬───────────────────────────────────────────┤
│                                              │                                           │
│  From signature to renewal, signed           │  SIGN IN TO WORKSPACE                     │
│  contracts become a live commitment          │  Select an account to open today's        │
│  graph you can verify, stress-test,          │  shared contract ledger.                  │
│  and act on—before silence costs you.        │                                           │
│                                              │  ───────────────────────────────────────  │
│  ──────────────────────────────────────      │  NL  Noura Al-Qahtani · General Counsel   │
│                                              │      4 flagged clauses · 1 pending link   │
│  16   Bilingual contracts (AR/EN)            │      Opens: Handover & Stress Test     →  │
│  15   Parsed & indexed · 1 scan excluded     │  ───────────────────────────────────────  │
│  41d  Nearest renewal notice cutoff          │  KP  Khalid Al-Harbi · Procurement Lead   │
│                                              │      WadiGrid cutoff in 41d · 3 deps      │
│                                              │      Opens: Portfolio & Time           →  │
│                                              │  ───────────────────────────────────────  │
│                                              │  FC  Faisal Al-Otaibi · Chief Financial   │
│                                              │      SAR 14.8M tracked · 1 contingent     │
│                                              │      Opens: Portfolio & Time           →  │
│                                              │  ───────────────────────────────────────  │
│                                              │                                           │
│  Anchor Date: 10 Dec 2026 / 29 Jum II 1448   │  Note: Majed (IT Ops) acts via Teams     │
│                                              │  card without a separate login.           │
└──────────────────────────────────────────────┴───────────────────────────────────────────┘
```

#### Component Specifications
- **Start Column (56%):**
  - Thesis H1 in `IBM Plex Sans Arabic` (`34px`, weight `600`, `text-wrap: balance`).
  - Thin `1px` horizontal rule (`--hairline-strong`), followed by a compact 3-row **Portfolio Pulse Table** (no boxes — bare `IBM Plex Mono` figures on the start, plain `--ink-muted` descriptions on the end).
- **End Column (44%):**
  - Plain heading `Sign in to workspace` + 1-line subtitle.
  - **3 Editorial Account Rows** (NOT 3 floating boxed cards): stacked with `border-top` / `border-bottom: 1px solid var(--hairline)`, `padding: 18px 16px`, `border-inline-start: 3px solid transparent`.
  - Hover state: `--row-hover` background + `border-inline-start-color: var(--accent)` + arrow nudges `4px` in inline-end direction.
  - Clicking any row immediately authenticates that persona into the shared reactive store and routes to their default view (`Noura → View 2`, `Khalid → View 1`, `Faisal → View 1`).
  - Subtle 1-line footnote below the 3 rows explaining that **Majed (IT Service Manager)** receives verified obligations via interactive Teams card rather than a 4th login.

---

### View 1: Portfolio & Time (Primary for Faisal · CFO & Khalid · Procurement)
**Goal:** Give the CFO and Procurement Lead an honest, time-indexed financial and renewal posture across all 16 contracts—featuring the **Time Scrubber with Uncertainty Band** and the **Notice & Exit Readiness Drawer**.

#### Layout Architecture (Asymmetric Editorial Ledger + Right Drawer)
```text
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ PORTFOLIO & TIME   ·   10 Dec 2026 (29 Jumada II 1448 AH)            [Export Board Pack] │
├───────────────────────────────────────┬────────────────────┬─────────────────────────────┤
│ ANNUAL COMMITTED PORTFOLIO            │ PORTFOLIO COVERAGE │ NEAREST NOTICE CUTOFF       │
│ SAR 14,820,000  /yr                   │ 15 / 16 parsed     │ 41 days  (WadiGrid Hosting) │
│ Verified: SAR 12.64M · Unverified:    │ 1 scan excluded    │ AR Clause 18.2 (90d) vs     │
│ SAR 2.18M · Claimable (Contingent):   │ (SAR 480K flagged) │ EN 60d spreadsheet trap     │
│ SAR 0–25,000  [Live from Legal]       │                    │ [Open Notice Readiness →]   │
├───────────────────────────────────────┴────────────────────┴─────────────────────────────┤
│                                                                                          │
│  TIME SCRUBBER — 12-MONTH COMMITMENT & UNCERTAINTY HORIZON          [Verify impact: 4/12]│
│  ┌────────────────────────────────────────────────────────────────────────────────────┐  │
│  │  SAR ▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░  ← Amber diagonal-hatched Uncertainty Band (narrows as │  │
│  │  ───●─────────▲──────────△──────────────●─────────────────────●──────────────────  │  │
│  │   TODAY     +41d       +71d           +112d                 +240d                  │  │
│  │           WadiGrid   EN Decoy      Bank Annual CR        Hijri Clause              │  │
│  │          AR Cutoff  (30d late)     Confirmation          (1448-11-15 AH)           │  │
│  └────────────────────────────────────────────────────────────────────────────────────┘  │
│  Scrubbed Date Readout: +41 days (20 Jan 2027) · Active traps at this date: 1 critical   │
├──────────────────────────────────────────────────────────┬───────────────────────────────┤
│ PORTFOLIO LEDGER (16 Contracts)  [All · Risks · Pending] │ NOTICE & EXIT READINESS       │
│ ──────────────────────────────────────────────────────── │ WadiGrid Hosting · MSA-2024   │
│ Contract / Counterparty    Value/yr  Next Cutoff  Status │ ───────────────────────────── │
│ ──────────────────────────────────────────────────────── │ ▌DEPENDENCY WARNING (Terrac.) │
│ ▌WadiGrid Hosting          1,200,000  41d (AR)   ● Trap  │ 3 customer contracts depend   │
│  Masraf Al-Rimal Bank      6,000,000  Day 0      ● Gap   │ on WadiGrid — negotiate,      │
│   └ Subcontractor Nitaqat + Annual CR confirm (due 68d)  │ don't cut service.            │
│  Al-Safa Telecom (Amend.)    840,000  118d       ○ Amend │                               │
│  Najd Security Systems       480,000  —          ⊘ Scan  │ Governing Clause: CL 14.1     │
│    Unreadable scan · SAR 480K · [Flagged: Manual Review] │ Precedence: Arabic (CL 18.2)  │
│  ... (12 more bilingual rows, sortable, clickable)       │ Formula: 90d prior to expiry  │
│                                                          │                               │
│                                                          │ Delivery Risk (Law of Evid.): │
│                                                          │ CL 14.3 requires registered   │
│                                                          │ mail/courier; email notice    │
│                                                          │ risks being challenged        │
│                                                          │ (Arts. 53–55 / ETL)...        │
│                                                          │                               │
│                                                          │ Honest Impact:                │
│                                                          │ SAR 252K price-hike avoided   │
│                                                          │ + 3-year lock-in prevented    │
│                                                          │                               │
│                                                          │ [Prepare protective non-      │
│                                                          │  renewal notice (negotiating)]│
│                                                          │ (Outputs Legal draft pack.    │
│                                                          │  No e-send button.)           │
└──────────────────────────────────────────────────────────┴───────────────────────────────┘
```

#### Exact Component Specifications
1. **Top Asymmetric Ledger Strip (Replaces 4-Card KPI Grid):**
   - 3 unequal columns (`44% / 26% / 30%`) directly on `--ground`, divided by `1px solid var(--hairline)` vertical rules, `padding-block: 20px`.
   - **Column 1 (Dominant Financial Anchor):** `SAR 14,820,000` (`32px`, `IBM Plex Mono`, `tnum`), with a hairline-separated inline breakdown below: `Verified` (Forest dot), `Unverified materiality` (Amber dot), and **`Claimable (Contingent)`** — starts as `SAR 0–25,000 (Disputed)` in Amber; the instant Noura selects Reading B in View 2, this figure transitions live (subtle 400ms amber→teal hairline flash, zero confetti) to `SAR 25,000 · Claimable (Contingent — Legal position: Reading B, pending vendor agreement)`. Never labeled "Booked Cash".
   - **Column 2 (Honest Coverage Meter):** `15 / 16` parsed contracts with a 4px flat segmented bar (`--accent` parsed + `--caution` unverified + `--excluded-tint` hatched 1 scan) and explicit SAR materiality (`SAR 480K excluded scan`).
   - **Column 3 (Nearest Cutoff):** `41 days` in `--risk` `IBM Plex Mono`, citing `WadiGrid Hosting · Arabic Clause 18.2 (90d)`.
2. **Hero Interactive Instrument — The Time Scrubber with Uncertainty Band:**
   - Full-width band on `--surface` (`border-block: 1px solid var(--hairline)`, `padding: 20px 24px`).
   - **SVG / Canvas Commitment Curve + Uncertainty Band:**
     - Horizontal axis: `TODAY` to `+365 days`.
     - Solid `--ink` line: **Verified committed run-rate**.
     - Shaded/hatched `--caution-band` envelope above and below the line: **Uncertainty Band** representing the SAR materiality of unverified AI extractions + disputed SLA credits + excluded scan. As Legal confirms the 4 flagged commitments or Pending Link in View 2, the band visibly narrows (`transition: d 350ms ease-out`).
   - **Interactive Scrubber Thumb:** Drag or click any milestone tick (`+41d WadiGrid AR Cutoff`, `+71d EN 60d Decoy — 30d too late`, `+68d Bank Annual CR Electronic Confirmation`, `+240d Hijri-Dated Clause 1448-11-15 AH`).
   - Scrubbing dynamically updates the inline **Scrubbed Date Readout** below the track and highlights affected rows in the Portfolio Ledger beneath.
3. **Lower Asymmetric Split (62% Portfolio Ledger / 38% Notice & Exit Readiness Panel):**
   - **Portfolio Ledger (62%):**
     - Dense editorial table with `1px solid var(--hairline)` row dividers, `48px` row height, `tnum` values, plain-text metadata with `·` separators.
     - **Folded Ch 03 Row:** Directly nested under `Masraf Al-Rimal Bank` as a subtle indented sub-row (`border-inline-start: 2px solid var(--hairline-strong)`): `Contractual Obligation · Subcontractor Nitaqat (3-mo cert) + Annual CR Electronic Confirmation due (2025 CR Law) · Source: Onboarding compliance pack`.
     - **Excluded Scan Row (`Najd Security Systems`):** Rendered with subtle diagonal-hatch left edge (`--excluded-tint`), `SAR 480,000` materiality shown in strikethrough/muted mono, status `Flagged for manual review / re-scan` (interactive toggle to view scan quality report).
     - **Linked Amendment Row:** Shows `Overridden by Amend. #1` inline indicator; clicking opens the Bilingual Clause Viewer showing the override diff.
   - **Notice & Exit Readiness Panel (38%, anchored on desktop, slide-over drawer `<1100px`):**
     - Populates for the selected vendor (defaults to `WadiGrid Hosting` on load so the hero trap is immediately inspectable).
     - **Loud Dependency Warning Strip:** `--risk-tint` fill, `border-inline-start: 3px solid var(--risk)`, crisp `AlertTriangle` (16px) icon: *"3 customer contracts depend on WadiGrid (incl. Masraf Al-Rimal SAR 6.0M/yr) — negotiate, don't cut service."* Lists the 3 linked customer contracts as clickable links.
     - **Governing Notice Breakdown (2-column hairline key-value table):** Formula (`90 days prior to expiry`), Precedence (`Arabic governs · Clause 18.2`), Spreadsheet Discrepancy (`English text states 60 days — 30 days too late`).
     - **Softened Legal Delivery Note:** *"Clause 14.3 requires registered mail/courier; email notice risks being challenged as non-compliant (Saudi Law of Evidence Arts. 53–55 / ETL) — prepare physical notice and confirm with Legal."*
     - **Honest Renewal Impact Box:** `SAR 252,000 price-hike avoided (+7% uplift) + 3-year auto-renewal lock-in prevented.` (Zero inflated SAR 3.85M claim).
     - **Primary Override CTA (Never Hard-Locked):** Solid `--accent` button: **`Prepare protective non-renewal notice (negotiating)`**. Clicking opens a clean **Legal-Review Draft Pack Modal** (pre-filled Arabic+English registered-mail notice template citing Clause 14.1 & 18.2, with `Copy Draft for Legal` and `Download .txt/.pdf` — **explicitly NO Signit e-send button**).

---

### View 2: Handover & Stress Test (Primary for Noura · Legal; Interactive for Faisal & Khalid)
**Goal:** Deliver the highest-leverage AI-native UX moments on one coherent "Today" screen: live Signit/Drive contract import → Day-0 Handover with confidence triage → Pending AI Link confirmation → Deterministic + Custom LLM What-if Stress Test → Two-Readings toggle updating CFO live → Majed's interactive Teams card.

#### Layout Architecture (Top Action Band + Asymmetric 58% / 42% Split)
```text
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ HANDOVER & STRESS TEST  ·  Live Commitment Graph        [+ Import / Upload Contract]     │
├─────────────────────────────────────────────────────────┬────────────────────────────────┤
│ 1. DAY-0 HANDOVER & LINK GRAPH                          │ 3. EXECUTION HANDOFF           │
│                                                         │    (No 4th Login Needed)       │
│  Active Import: Masraf Al-Rimal SAMA Addendum (Today)   │ ┌────────────────────────────┐ │
│  Confidence Triage: 8 high-confidence auto-extracted ·  │ │ ▓▓▓ Microsoft Teams Card   │ │
│  4 low-confidence / conflicting flagged for Legal       │ │ To: Majed Al-Saeed (IT Ops)│ │
│  [Inspect 4 Flagged Clauses ▾]                          │ │ Status: [Verified by Legal]│ │
│                                                         │ │ ────────────────────────── │ │
│  AI-SUGGESTED PROMISE → GUARANTEE LINK                  │ │ TYPE: EVENT-TRIGGERED      │ │
│  ┌───────────────────────────────────────────────────┐  │ │ SLA Credit Claim · WadiGrid│ │
│  │ Pending Legal Confirmation (Regulated Bank Link)  │  │ │ 9h outage (28 Nov 2026)    │ │
│  │ Promise: Masraf Al-Rimal (99.9% SLA · KSA-only)   │  │ │ Claim window: 18 days left │ │
│  │   ← Matched by metadata + typed commitments       │  │ │ Est. credit: SAR 25,000    │ │
│  │ Guarantee: WadiGrid Hosting (99.5% · Bahrain B/U) │  │ │ [View Clause 7.4 →]        │ │
│  │                                                   │  │ │                            │ │
│  │ [Confirm Link]   [Reject]   [Compare Clauses →]   │  │ │ [On it]  [Done]            │ │
│  └───────────────────────────────────────────────────┘  │ │ Not mine / Reassign ·      │ │
│                                                         │ │ Escalate to Legal          │ │
│ ─────────────────────────────────────────────────────── │ └────────────────────────────┘ │
│ 2. STRESS TEST & TWO READINGS                           │                                │
│                                                         │ ┌────────────────────────────┐ │
│  [WadiGrid Outage]  [PDPL/SAMA Residency]  [Custom LLM] │ │ TYPE: DAY-1 SETUP TASK     │ │
│  Duration: [ 4h ]  [ 9h (Recent) ]  [ 24h ]             │ │ Verify SAMA 4–12h incident │ │
│                                                         │ │ escalation runbook         │ │
│  Deterministic Math Breakdown (9h Outage):              │ │ Masraf Al-Rimal · CL 9.2   │ │
│  • WadiGrid Credit: 100K/mo × 25% = SAR 25,000          │ │ [On it]  [Done]            │ │
│  • Bank Exposure:   500K/mo × 20% = SAR 100,000         │ └────────────────────────────┘ │
│  • Net Uncovered Gap:               SAR 75,000          │                                │
│                                                         │ LIVE SHARED STATE LOG          │
│  Plain-Language SLA Credit Note (AR):                   │ • 14:02 Link pending Noura   │
│  خصم تعويض التوقف (Service Credit): خصم 25% من فاتورة   │ • 14:00 Addendum imported    │
│  الشهر القادم عند التوقف — يضيع إذا لم نطالب به خلال    │                                │
│  30 يومًا.                                              │                                │
│                                                         │                                │
│  TWO READINGS — CLAUSE 7.4 (AMBIGUOUS EXCLUSION)        │                                │
│  ( ) Reading A (Vendor narrow): SAR 0                   │                                │
│  (●) Reading B (Sawari claim):  SAR 25,000 Contingent   │                                │
│      → Propagates live to Faisal (CFO) as Claimable     │                                │
│        (Contingent — pending vendor agreement)          │                                │
└─────────────────────────────────────────────────────────┴────────────────────────────────┘
```

#### Exact Component Specifications
1. **Top Action Band — Real Contract Import (`+ Import / Upload Contract`):**
   - Opens the **Signit Signed Vault / Drive Picker Modal** (`--sheet`, `max-w: 640px`, 1px hairline border):
     - **Tab A: Signit Signed Vault & Drive (Pre-staged)** — Hairline list of realistic signed documents ready to ingest live through the server-side LLM extraction pipeline:
       1. `Masraf-Al-Rimal-SAMA-Addendum-2026.pdf` *(Signed Today · Bilingual AR/EN · Triggers Day-0 Handover)*
       2. `Al-Ula-Logistics-Scanned-MSA.pdf` *(Low-quality 150dpi scan · Demonstrates honest exclusion & materiality flagging)*
       3. `Riyadh-Cloud-DR-Amendment.pdf` *(Bilingual amendment · Demonstrates base-clause override)*
     - **Tab B: Upload Local File** — Clean dashed hairline dropzone accepting `.txt`, `.md`, or `.pdf` text extraction, running live through the same server-side LLM pipeline.
   - **Live Extraction Progress State (Zero Fake Spinners):** Compact 3-step hairline status strip (`1. Extracting typed commitments → 2. Checking precedence & Hijri dates → 3. Matching promise→guarantee links`) showing real latency and model provenance (e.g., `Gemini 2.5 Flash · 1.4s`).
2. **Confidence Triage Bar (Explicit 4-of-12 Rule):**
   - Plain-text summary line with inline segmented bar: `8 high-confidence auto-extracted (≥0.85) · 4 low-confidence / conflicting flagged for Legal sign-off`.
   - Clicking `Inspect 4 Flagged Clauses` expands an inline hairline table where Noura can `Verify` each item — immediately narrowing the **Uncertainty Band** in View 1.
3. **AI-Suggested Promise→Guarantee Link Card (D3):**
   - Sits on `--sheet` with `border: 1px solid var(--hairline-strong)` and `border-inline-start: 3px solid var(--caution)` while `Pending` (flips to `--verified` once confirmed).
   - Explicitly displays **deterministic provenance**: `Proposed via deterministic matching on typed SLA/residency commitments + service mapping (WadiGrid → Masraf Al-Rimal)`.
   - Tiered governance caption: `Regulated Bank link requires Legal confirmation (routine ops links route to Procurement).`
   - Clicking **`Confirm Link`** immediately activates the SLA gap (`99.5% vs 99.9%`) and Bahrain backup mismatch across Views 1, 2, and 3 (and updates Faisal's risk count live).
4. **Stress Test (What-if) Instrument (3 Modes via Hairline Underline Tabs):**
   - **Tab 1: `WadiGrid Outage` (Deterministic Exact Math):**
     - Segmented duration control (`4h` | `9h · Recent Incident` | `24h`) in `IBM Plex Mono`.
     - Displays the **visible formula ledger** (never hidden math):
       - `WadiGrid SLA Credit: SAR 100,000/mo × 25% = SAR 25,000` *(for 9h)*
       - `Masraf Al-Rimal Exposure: SAR 500,000/mo × 20% = SAR 100,000`
       - `Net Uncovered Gap: SAR 75,000`
     - **Always-Visible Plain-Language Arabic SLA Credit Box** (per `SPEC-FINAL.md` D2): subtle `--surface` callout with `border-inline-start: 2px solid var(--accent)`, `dir="rtl"`:
       > *خصم تعويض التوقف (Service Credit): خصم 25% من فاتورة الشهر القادم عند التوقف — يضيع إذا لم نطالب به خلال 30 يومًا.*
   - **Tab 2: `PDPL / SAMA Data Residency Sweep` (Deterministic Exact Math):**
     - Lists every contract with non-KSA backup/processing clauses, explicitly separating **SAMA CSF cyber-incident breach notice (`4–12 hours`)** for Masraf Al-Rimal from **PDPL/SDAIA breach notice (`72 hours`)** for general commercial contracts.
     - Framed strictly as contractual mismatch routed to Legal/DPO (never *"Violates SAMA"*).
   - **Tab 3: `Custom What-if` (Live Server-Side LLM):**
     - Single-line editorial input (e.g., *"What if a subcontractor's annual CR confirmation lapses during Q1?"*) + `Run Sweep` button.
     - Renders a 3-section structured ledger: **Affected Contracts** (with exact quoted clauses), **Silent Contracts** (explicitly listed so the LLM never fabricates terms), and **No Invented SAR Notice** (strictly quotes contractual formulas only).
     - Includes the honest API rate-limit fallback banner if under load.
5. **Two-Readings Legal Disambiguation (Radio Rows, Not Boxed Cards):**
   - Two hairline-separated editorial option rows for WadiGrid Clause 7.4 (recent 9h outage):
     - `( )` **Reading A — Vendor Narrow Exclusion:** Scheduled maintenance window overlap argued → `SAR 0` claimable.
     - `(●)` **Reading B — Sawari Commercial Position:** Unannounced failover outside maintenance window → `SAR 25,000` **Claimable (Contingent)**.
   - Selecting Reading B shows an immediate inline confirmation line: `Updated Faisal (CFO) portfolio: Claimable (Contingent — Legal position: Reading B, pending vendor agreement) = SAR 25,000.`
6. **End Column (42%) — Majed's Interactive Teams/Email Card Preview (D2):**
   - Visually distinguished as an external Teams Adaptive Card sitting on `--sheet` with a `3px` top `--teams-chrome` (`#464EB8`) bar and crisp `MessageSquare` header (`Microsoft Teams · Actionable Card · Sent to Majed Al-Saeed, IT Service Manager`).
   - Renders **two distinct cards** to demonstrate task taxonomy:
     - **Card 1 (`EVENT-TRIGGERED CREDIT CLAIM`):** WadiGrid 9h outage credit claim (`18 days left in 30-day window`, `SAR 25,000`), stamped `Verified by Legal` (Forest tag), 1-click `[View Clause 7.4 →]` opening the Bilingual Clause Viewer.
     - **Card 2 (`DAY-1 SETUP TASK`):** Configure SAMA `4–12h` critical incident alert routing for Masraf Al-Rimal (`Clause 9.2`).
   - **Interactive State Buttons on each card:** `On it` | `Done` (flat hairline buttons; active fills `--verified-tint` with `--verified` ink), plus secondary text links `Not mine / Reassign` (opens inline assignee selector) and `Escalate to Legal` (flags back to Noura's queue). Every click mutates the live shared store and appends to the **Live Shared State Log** beneath.

---

### View 3: Clause Line-Up / "Show Me" (Primary for Noura · Legal & Faisal · CFO)
**Goal:** Replace generic dashboard filters and ChatGPT boxes with an **Editorial Structured Filter Bar** powered by live server-side LLM parsing + deterministic local filtering, side-by-side clause comparison, and a **Deep-Linked Bilingual Clause Viewer**.

#### Layout Architecture (240px Slim Rail + Main Editorial Search & Line-Up Desk + 52% Slide-Over Viewer)
```text
┌─────────────────────────┬────────────────────────────────────────────────────────────────┐
│ PINNED WATCHES          │ CLAUSE LINE-UP · "SHOW ME"                  [Board Coverage ↓] │
│ ─────────────────────── │ ────────────────────────────────────────────────────────────── │
│ ▌KSA Residency / SAMA   │ [ Ask across 16 contracts in Arabic or English...    ] [Run]   │
│   3 matches · Alert     │                                                                │
│  AR/EN Notice Mismatch  │ STRUCTURED FILTERS (click any value to edit)    [Pin as Watch] │
│   2 matches             │ ┌─────────────────────────┐ ┌───────────────────────────────┐  │
│  Hijri-Dated Clauses    │ │ مكان البيانات │ = ▾ │ خارج المملكة ▾ │×│ │ النوع │ = ▾ │ استضافة ▾ │×│ │
│   1 match               │ └─────────────────────────┘ └───────────────────────────────┘  │
│                         │ ┌─────────────────────────┐ ┌───────────────────────────────┐  │
│ RECENT QUERIES          │ │ القيمة │ ≥ ▾ │ 1,000,000 │×│ │ مهلة الإخطار │ ≥ ▾ │ 60 يوم │×│ │
│ ─────────────────────── │ └─────────────────────────┘ └───────────────────────────────┘  │
│ • عقود تخزن خارج المملكة │ ┌─────────────────────────┐                                    │
│ • AR/EN notice gap >30d │ │ النص الحاكم │ = ▾ │ عربي ▾ │×│  [ + إضافة فلتر ]              │
│ • SAMA 4-12h breach     │ └─────────────────────────┘                                    │
│                         │                                                                │
│ SAUDI QUICK SWEEPS      │ [If API busy: Amber hairline notice —                          │
│ ─────────────────────── │  فيه ضغط مؤقت على الـ API لأنها نسخة تجريبية — معروض حاليًا     │
│ → PDPL/SAMA Residency   │  البحث المباشر في العقود · [إعادة المحاولة] ]                  │
│ → AR vs EN Notice Trap  │                                                                │
│ → Annual CR / Nitaqat   │ COVERAGE: Matched 3 of 15 parsed · 1 excluded scan (SAR 480K)  │
│                         │ ────────────────────────────────────────────────────────────── │
│                         │ Contract          Governing  Matched Clause Excerpt    Action  │
│                         │ ────────────────────────────────────────────────────────────── │
│                         │ WadiGrid Hosting  AR CL 18.2 "النسخ الاحتياطي في البحرين" View → │
│                         │ Masraf Al-Rimal   AR CL 21.1 "حفظ البيانات داخل المملكة"  View → │
│                         │ Al-Safa (Amend.)  Override   "تُعدّل المادة 11 لتلزم..."  View → │
└─────────────────────────┴────────────────────────────────────────────────────────────────┘
```

#### Exact Component Specifications
1. **Start Slim Rail (`240px`, `--surface`, `border-inline-end: 1px solid var(--hairline)`):**
   - **Pinned Watches:** Persisted saved filter sets (`Pin` 14px icon, zero emoji). Clicking loads its structured filter segments immediately. Shows live match count in `IBM Plex Mono`.
   - **Recent Queries (`آخر أسئلتك`):** Clickable history of the user's actual typed queries in the current session.
   - **Saudi-Native Quick Sweeps (NOT the brief's `$1M` liability-cap example):**
     1. `PDPL / SAMA Data Residency (Outside KSA)`
     2. `AR vs EN Notice Cutoff Mismatches`
     3. `SAMA 4–12h vs PDPL 72h Breach Notice`
     4. `Hijri-Dated & Overridden Clauses`
2. **Editorial Command Input + Structured Editable Filter Bar (D4.2):**
   - **Command Input:** Flat `--sheet` input (`44px` height, `1px solid var(--hairline-strong)`, `4px` radius, `Search` 16px icon). Submitting sends the query to the server-side LLM to parse into structured filter JSON.
   - **Honest API Fallback Notice:** If rate-limited or under demo load, renders a compact `--caution-tint` hairline strip (`border-inline-start: 3px solid var(--caution)`):
     > *فيه ضغط مؤقت على الـ API لأنها نسخة تجريبية — معروض حاليًا البحث المباشر في العقود · `[إعادة المحاولة]`*
     and executes deterministic local filter/MiniSearch matching seamlessly.
   - **Structured Editable Filter Tokens (Anti-Puffy-Pill Spec):**
     - **Geometry:** Rectangular `4px` radius, `32px` height, `1px solid var(--hairline-strong)`, `--sheet` background, divided internally by `1px solid var(--hairline)` vertical seams into 3 interactive cells:
       `[ Field Label (--surface, --ink-muted) | Operator Select (≥ / ≤ / = / ≠) | Editable Input or Select Value (--ink, font-mono for numbers) | × Remove ]`
     - **Example Arabic/Bilingual Tokens:**
       - `النوع` `|` `=` `|` `[استضافة ▾]`
       - `القيمة` `|` `[≥ ▾]` `|` `[1,000,000]` *(live editable numeric input)*
       - `مكان البيانات` `|` `=` `|` `[خارج المملكة ▾]`
       - `مهلة الإخطار` `|` `[≥ ▾]` `|` `[60]` `يوم`
       - `النص الحاكم` `|` `=` `|` `[عربي ▾]`
     - **`+ إضافة فلتر` button:** Opens a compact hairline menu to append any contract field.
     - **`Pin as Watch` button:** Lucide `Pin` (14px) + text; saves the current filter set into the start rail with a custom title.
     - **Immediate Reactivity:** Editing any operator or value re-filters the 16 contracts synchronously in `<10ms` without re-calling the LLM.
3. **Honest Coverage Bar & Board Coverage Export:**
   - Plain-text hairline bar directly above the results table:
     `Matched 3 of 15 parsed contracts · 1 unreadable scan excluded (Najd Security · SAR 480,000 materiality — Flagged for manual review)`
   - **`Board Coverage Export`** button (`Download` 14px icon): exports a clean, formatted Board-ready Markdown/Print summary (coverage %, verified vs unverified SAR materiality, excluded scan disclosure, active mismatches, and governing clause citations).
4. **Deep-Linked Bilingual Clause Viewer (52% Width Slide-Over Drawer):**
   - Triggered by clicking any contract row in View 1, any clause link in View 2 (including Majed's Teams card), or any search match in View 3.
   - **Auto-Scroll & Highlight:** Opens scrolled directly to the matched clause (`scrollIntoView({ block: 'center' })`), wrapping the matched clause block in `--caution-tint` with `border-inline-start: 3px solid var(--caution)`.
   - **Parallel Bilingual Layout:** 50/50 split separated by a `1px solid var(--hairline)` center rule:
     - **Arabic Column (`dir="rtl"`, `lang="ar"`):** Exact Arabic legal text. If the contract's Precedence Clause specifies Arabic governs, the Arabic header carries a crisp hairline tag: `Governing Text · Clause 18.2`.
     - **English Column (`dir="ltr"`, `lang="en"`):** Parallel English clause text. Discrepancies (e.g., `60 days` vs Arabic `90 days`) are underlined with a `2px solid var(--risk)` wavy/solid bottom rule and an inline mismatch note.
   - **Special Clause Annotations (Inline Hairline Strips):**
     - **Overriding Amendment Strip:** On the linked amendment contract, displays the superseded base clause in muted strikethrough directly above the overriding amendment clause (`Amended by Addendum #1 · Effective 15 Mar 2026`).
     - **Hijri Date Annotation:** On the Hijri-dated clause, displays deterministic `umalqura` conversion inline in `IBM Plex Mono`: `15 Dhul-Qadah 1448 AH → 22 Apr 2027 (Deterministic umalqura)`.
   - **Footer Actions inside Viewer:** `Verify Clause (Legal)` (if unverified — narrows View 1 Uncertainty Band live) + `Close (Esc)`.

---

## 7. AI Provenance & CS329Z Trust Signifiers

To satisfy Stanford CS329Z transparency and the assignment's **AI-native UX (35% weight)** rubric without AI slop, every AI-touched datum carries one of **5 deterministic provenance states** rendered consistently across all views:

| Provenance State | Visual Signifier (No Emojis, No Pills) | Color Token | Meaning to User |
|---|---|---|---|
| **Deterministic Code** | `Code2` (12px) + `Exact Math` / `umalqura` | `--ink-muted` | Computed in code (SLA formulas, day cutoffs, Hijri math, filter execution). Zero LLM hallucination risk. |
| **LLM Auto-Extracted (High Conf.)** | Solid 6px dot + `AI · 0.92` (`font-mono`) | `--accent` | Server-side LLM extraction ≥ 0.85 confidence with exact character-offset clause citation. |
| **LLM Flagged (Needs Review)** | Hollow 6px ring + `Verify · 0.64` (`font-mono`) | `--caution` | Low confidence or AR/EN conflict (e.g., 4-of-12 triage). Contributes to Time Scrubber **Uncertainty Band** until Legal verifies. |
| **Legal-Verified** | `Check` (12px) + `Verified by Legal` | `--verified` | Human-confirmed (Noura) commitment, link, or Majed card. Shrinks Uncertainty Band. |
| **Excluded / Unreadable** | `Slash` (12px) + `Excluded · SAR 480K` | `--ink-subtle` + `--excluded-tint` | Scan below OCR threshold; excluded from totals with visible SAR materiality and `Flagged for manual review / re-scan`. |

---

## 8. Responsive, Accessibility & Implementation Token Contract

### 8.1 Breakpoints & Adaptation
- **`≥1280px` (Primary Desktop Evaluator Viewport):** Full asymmetric splits (`62/38` View 1, `58/42` View 2, `240px + flex` View 3), `max-w: 1360px` centered container, `padding-inline: 32px`.
- **`1024px–1279px` (Laptop):** Notice & Exit Readiness panel converts to a `460px` slide-over drawer; Story Tour rail overlays cleanly.
- **`<1024px` (Tablet/Narrow):** All asymmetric splits stack vertically with `1px solid var(--hairline)` section dividers; Bilingual Clause Viewer switches to `[Arabic | English]` tab toggle while preserving `dir="rtl"` / `dir="ltr"`.

### 8.2 Accessibility & Keyboard Contract
- **Focus Ring:** Global `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 3px; }`.
- **Keyboard Shortcuts:** `Cmd/Ctrl + K` jumps to View 3 Command Input; `Esc` closes active drawer/modal; `← / →` steps the Time Scrubber when focused.
- **Browser Surfaces (Zyada craft signal):** Theme `::selection` (`background: var(--accent-tint); color: var(--ink);`), `caret-color: var(--accent)`, and subtle `8px` warm-paper scrollbars.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables band morph transitions and hover nudges immediately.

### 8.3 Ready-to-Paste CSS Custom Property Contract (For Frontend Implementation)
```css
:root {
  /* Surfaces */
  --ground: #F9F7F3;
  --surface: #F2EFE9;
  --sheet: #FDFCFA;
  --row-hover: rgba(20, 24, 30, 0.035);

  /* Ink */
  --ink: #14181E;
  --ink-muted: #4E5562;
  --ink-subtle: #69707D;

  /* Hairlines */
  --hairline: rgba(20, 24, 30, 0.12);
  --hairline-strong: rgba(20, 24, 30, 0.24);

  /* Rationed Accent & Semantic Status */
  --accent: #0E5A58;
  --accent-hover: #094341;
  --accent-tint: #E7F1F0;

  --risk: #A63429;
  --risk-tint: #F8EBE9;
  --risk-border: rgba(166, 52, 41, 0.28);

  --verified: #1E6044;
  --verified-tint: #E9F3EE;

  --caution: #8F5308;
  --caution-tint: #FBF3E4;
  --caution-band: rgba(196, 125, 24, 0.22);

  --excluded-tint: #ECE9E2;
  --teams-chrome: #464EB8;

  /* Radius (strictly restrained) */
  --radius-xs: 3px;
  --radius-sm: 4px;
  --radius-md: 6px;
}
```

---

## 9. Interfaces & Handoffs with Other Council Seats

1. **System Architecture & State Store Seat:** Must expose reactive selectors for `uncertaintyBandDelta` (driven by 4-of-12 verification + Pending Link state), `cfoContingentClaim` (`Disputed 0–25K` vs `Claimable Contingent 25K`), `majedCards[]` status mutations, `pinnedWatches[]`, `recentQueries[]`, and `resetDemoData()`.
2. **AI / CS329Z Pipeline Seat:** Must return structured filter objects matching the exact `Field + Operator + Editable Value` schema in View 3, confidence scores + character offsets for the 4-of-12 triage and Bilingual Clause Viewer auto-scroll, and a deterministic `fallbackMode: boolean` flag to trigger the honest Arabic API-load banner.
3. **Dataset & Domain Math Seat:** Must supply all 16 bilingual contracts with exact `umalqura` Hijri→Gregorian conversions, 1 base+amendment override pair, 1 unreadable scan (`SAR 480K` materiality), exact SLA formulas (`100K × 25% = 25K`, `500K × 20% = 100K`), honest renewal math (`SAR 252K` hike avoided), and the folded Bank Nitaqat + Annual CR confirmation obligation row.
4. **QA / Visual Verification Seat:** Must run a Playwright visual audit across Screen 0 and Views 1–3 verifying zero emojis in DOM text, zero `rounded-full` pill clouds, zero 4-equal-card grids, intact RTL logical layout (`dir="rtl"`), and WCAG AA contrast (`≥4.5:1`) on all ink/paper pairs.
