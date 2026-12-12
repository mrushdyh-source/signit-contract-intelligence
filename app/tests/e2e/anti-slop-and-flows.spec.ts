import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";

const SHOTS_DIR = path.resolve(process.cwd(), "../docs/screenshots");
const AR_SCRATCH_DIR = "C:/Users/Dell/.gemini/antigravity/brain/36f7f7b9-1f84-4c16-ab6b-553acf26d831/scratch";
if (!fs.existsSync(SHOTS_DIR)) fs.mkdirSync(SHOTS_DIR, { recursive: true });
if (!fs.existsSync(AR_SCRATCH_DIR)) fs.mkdirSync(AR_SCRATCH_DIR, { recursive: true });

// Regex matching common Unicode emojis (must be 0 in DOM per Anti-Slop Rule #1)
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

test.describe("Phase 4 — Anti-Slop Visual Audit, Cross-Persona E2E & Screenshot Capture", () => {
  test("1. Landing page & Login screen render cleanly (LTR + RTL), 0 emojis, 0 overflow, capture shots 00 & 01", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("locale-toggle-landing").click(); // the site opens in Arabic; these steps start in English
    await expect(page.getByTestId("landing-page")).toBeVisible();

    const landingText = await page.locator("body").innerText();
    expect(EMOJI_RE.test(landingText)).toBe(false);
    const landingOverflowLtr = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(landingOverflowLtr).toBeLessThanOrEqual(2);
    await page.screenshot({ path: path.join(SHOTS_DIR, "00-landing-page.png"), fullPage: false });

    // Flip Landing Page to Arabic RTL and verify zero overflow + SAMA Riyal SVG
    await page.getByTestId("locale-toggle-landing").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator('svg[data-symbol="sar"]').first()).toBeVisible();
    const landingOverflowRtl = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(landingOverflowRtl).toBeLessThanOrEqual(2);
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-landing-page.png"), fullPage: false });

    // Flip back to EN and enter Role Sign-In screen via 1-click CTA
    await page.getByTestId("locale-toggle-landing").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page.getByTestId("launch-workspace-cta").click();
    await expect(page.getByTestId("login-screen")).toBeVisible();

    const bodyText = await page.locator("body").innerText();
    expect(EMOJI_RE.test(bodyText)).toBe(false);

    const overflowLtr = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflowLtr).toBeLessThanOrEqual(2);

    await page.screenshot({ path: path.join(SHOTS_DIR, "01-login-screen.png"), fullPage: false });

    // Flip to Arabic RTL and verify zero overflow + dir="rtl"
    await page.getByTestId("locale-toggle-login").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    const overflowRtl = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflowRtl).toBeLessThanOrEqual(2);

    // Flip back to EN for English screenshots
    await page.getByTestId("locale-toggle-login").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });

  test("2. Cross-persona live state mutation & 3 distinct role dashboards", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("locale-toggle-landing").click(); // the site opens in Arabic; these steps start in English
    await page.getByTestId("launch-workspace-cta").click();
    await page.getByTestId("login-as-noura").click();
    await expect(page.getByTestId("view-overview")).toBeVisible();
    await expect(page.getByTestId("dashboard-noura")).toBeVisible();
    await expect(page.getByTestId("workspace-tenant-badge")).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, "07-executive-overview.png"), fullPage: false });

    // 1. Navigate to Dependencies & Risk -> Confirm Pending Bank Link (LNK-01)
    await page.getByTestId("nav-tab-handover").click();
    await expect(page.getByTestId("dependency-matrix")).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, "02b-dependency-matrix.png"), fullPage: false });
    await page.getByTestId("confirm-link-LNK-01").click();

    // 2. Switch to Risk & Scenarios sub-tab -> verify SAR 130,000 + Reading B + Full-width layout
    await page.getByTestId("risk-subtab-outage").click();
    await expect(page.getByTestId("cfo-downstream-sar")).toContainText("SAR 130,000");

    await page.getByTestId("select-reading-B").click();
    await expect(page.getByTestId("cfo-recovery-sar")).toContainText("SAR 25,000");
    await expect(page.getByTestId("cfo-recovery-label")).toContainText("Contingent");
    await page.screenshot({ path: path.join(SHOTS_DIR, "02-handover-stress-two-readings.png"), fullPage: false });

    // 3. Import IMP-01 from Signit Vault
    await page.getByTestId("open-import-vault-btn").click();
    await expect(page.getByTestId("import-vault-modal")).toBeVisible();
    await page.getByTestId("import-vault-IMP-01").click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SHOTS_DIR, "03-signit-vault-import.png"), fullPage: false });
    await page.getByTestId("import-vault-modal").locator("button").first().click();

    // 4. Verify dedicated Actions & Follow-ups tab
    await page.getByTestId("nav-tab-actions").click();
    await expect(page.getByTestId("view-actions-queue")).toBeVisible();
    await page.getByTestId("majed-status-select-MJD-01").selectOption("on_it");
    await expect(page.getByTestId("majed-status-MJD-01")).toContainText("In Progress");

    // 5. Verify Contracts Vault tab
    await page.getByTestId("nav-tab-contracts").click();
    await expect(page.getByTestId("view-contracts-vault")).toBeVisible();

    // 5. Switch Account to Khalid -> verify Procurement Dashboard
    await page.getByTestId("profile-menu-btn").click();
    await page.getByTestId("switch-account-khalid").click();
    await expect(page.getByTestId("dashboard-khalid")).toBeVisible();

    // 6. Switch Account to Faisal (CFO) -> verify CFO Dashboard & Board export -> navigate to Timeline
    await page.getByTestId("profile-menu-btn").click();
    await page.getByTestId("switch-account-faisal").click();
    await expect(page.getByTestId("dashboard-faisal")).toBeVisible();
    await expect(page.getByTestId("cfo-dashboard-export-btn")).toBeVisible();

    await page.getByTestId("nav-tab-portfolio").click();
    await expect(page.getByTestId("view-portfolio-time")).toBeVisible();

    // Scrub forward +45d past WadiGrid's 41d Arabic cutoff
    await page.getByTestId("scrub-preset-45").click();
    await expect(page.getByTestId("scrubber-locked-sar")).toContainText("SAR");
    await page.screenshot({ path: path.join(SHOTS_DIR, "04-portfolio-time-scrubber.png"), fullPage: false });

    // Open Notice & Exit Readiness for CNT-01 & prepare protective override
    await page.getByTestId("notice-gate-CNT-01").click();
    await expect(page.getByTestId("notice-readiness-drawer")).toBeVisible();
    await page.getByTestId("prepare-protective-notice-btn").click();
    await page.screenshot({ path: path.join(SHOTS_DIR, "05-notice-readiness-drawer.png"), fullPage: false });
    await page.getByTestId("notice-readiness-drawer").getByLabel("Close notice drawer").click();

    // 7. Top-Bar Global Search -> Clause Search: Editable 3-cell Filter Chips + Direct Clause Deep-Link
    await page.getByTestId("global-search-input").click();
    await expect(page.getByTestId("global-search-dropdown")).toBeVisible();
    await page.getByTestId("nav-tab-clauses").click();
    await expect(page.getByTestId("view-clause-lineup")).toBeVisible();
    await expect(page.getByTestId("filter-chip-dataResidency")).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, "06-clause-lineup-chips.png"), fullPage: false });

    // Click CNT-01 hit -> opens 50/50 Bilingual Clause Viewer directly on highlighted Clause 9.3
    await page.getByTestId("clause-hit-CNT-01").click();
    await expect(page.getByTestId("clause-viewer-drawer")).toBeVisible();
    await expect(page.locator('[data-highlighted="true"]').first()).toBeVisible();

    // Verify 0 emojis across workspace
    const wsText = await page.locator("body").innerText();
    expect(EMOJI_RE.test(wsText)).toBe(false);
  });

  test("3. Arabic RTL mode: 3 tailored role dashboards + 0 overflow + SAMA Riyal SVG", async ({ page }) => {
    const bannedArabicLeaks = [
      "MAJED_TASK",
      "cloud_saas",
      "on_it",
      "needs_review",
      "شغال عليه",
      "مش تبعي",
      "اتوقّع اليوم",
      "ر.س",
    ];

    const assertCleanRtl = async () => {
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(2);
      const txt = await page.locator("body").innerText();
      expect(EMOJI_RE.test(txt)).toBe(false);
      await expect(page.locator('svg[data-symbol="sar"]').first()).toBeVisible();
      for (const bad of bannedArabicLeaks) {
        expect(txt).not.toContain(bad);
      }
    };

    // 1. Noura Arabic Legal Dashboard
    await page.goto("/");
    // The site opens in Arabic by default.
    await page.getByTestId("launch-workspace-cta").click();
    await page.getByTestId("login-as-noura").click();
    await expect(page.getByTestId("dashboard-noura")).toBeVisible();
    await assertCleanRtl();
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-dashboard-noura.png"), fullPage: false });
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-overview.png"), fullPage: false });

    // 2. Khalid Arabic Procurement Dashboard
    await page.getByTestId("profile-menu-btn").click();
    await page.getByTestId("switch-account-khalid").click();
    await expect(page.getByTestId("dashboard-khalid")).toBeVisible();
    await assertCleanRtl();
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-dashboard-khalid.png"), fullPage: false });

    // 3. Faisal Arabic CFO Dashboard
    await page.getByTestId("profile-menu-btn").click();
    await page.getByTestId("switch-account-faisal").click();
    await expect(page.getByTestId("dashboard-faisal")).toBeVisible();
    await assertCleanRtl();
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-dashboard-faisal.png"), fullPage: false });

    // 4. Shared 5 views cleanly work in RTL
    await page.getByTestId("nav-tab-handover").click();
    await expect(page.getByTestId("dependency-matrix")).toBeVisible();
    await assertCleanRtl();
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-dependencies.png"), fullPage: false });

    await page.getByTestId("risk-subtab-outage").click();
    await page.getByTestId("select-reading-B").click();
    await assertCleanRtl();
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-outage.png"), fullPage: false });

    await page.getByTestId("nav-tab-actions").click();
    await expect(page.getByTestId("view-actions-queue")).toBeVisible();
    await page.getByTestId("majed-status-select-MJD-01").selectOption("on_it");
    await expect(page.getByTestId("majed-status-MJD-01")).toContainText("قيد التنفيذ");
    await assertCleanRtl();

    await page.getByTestId("nav-tab-handover").click();
    await page.getByTestId("risk-subtab-triage").click();
    await expect(page.getByTestId("day0-triage-strip")).toBeVisible();
    await assertCleanRtl();
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-triage.png"), fullPage: false });

    await page.getByTestId("nav-tab-portfolio").click();
    await page.getByTestId("scrub-preset-45").click();
    await expect(page.getByTestId("dual-calendar-readout")).toBeVisible();
    await assertCleanRtl();
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-timeline.png"), fullPage: false });
    await page.getByTestId("renewal-filter-all").scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-renewals-table.png"), fullPage: false });

    await page.getByTestId("global-search-input").click();
    await expect(page.getByTestId("global-search-dropdown")).toBeVisible();
    await page.getByTestId("nav-tab-clauses").click();
    await expect(page.getByTestId("view-clause-lineup")).toBeVisible();
    await assertCleanRtl();
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-search.png"), fullPage: false });
  });

  test("4. Interactive Email Dispatch form (RTL), API security gate & Vercel ?dispatchSync handoff", async ({ page, request }) => {
    // 1. Open custom assignee email form in Actions Queue (Arabic RTL) & verify zero overflow
    await page.goto("/");
    // The site opens in Arabic by default.
    await page.getByTestId("launch-workspace-cta").click();
    await page.getByTestId("login-as-noura").click();
    await page.getByTestId("nav-tab-actions").click();
    await expect(page.getByTestId("view-actions-queue")).toBeVisible();
    await page.getByTestId("toggle-assign-email").click();

    await expect(page.getByTestId("assign-email-form")).toBeVisible();
    await expect(page.getByTestId("dispatch-name-input")).toBeVisible();
    await expect(page.getByTestId("dispatch-role-input")).toBeVisible();
    await expect(page.getByTestId("dispatch-email-input")).toBeVisible();
    await expect(page.getByTestId("dispatch-send-btn")).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(2);
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-dispatch-form.png"), fullPage: false });

    // 1b. Verify in-context Create Action modal from Risk Analysis (Liability Gap)
    await page.getByTestId("nav-tab-handover").click();
    await page.getByTestId("risk-subtab-outage").click();
    await page.getByTestId("assign-action-sla").click();
    await expect(page.getByTestId("create-action-modal")).toBeVisible();
    await page.getByTestId("create-action-submit").click();
    await expect(page.getByTestId("create-action-success")).toBeVisible();
    await page.getByTestId("create-action-modal").getByLabel("Close action modal").click();

    // 2. Verify live API security gates (valid status query + tampered HMAC rejected with 403)
    const statusRes = await request.get("/api/dispatch/status?dispatchId=test-id");
    expect(statusRes.status()).toBe(200);
    const badRespondRes = await request.get("/api/dispatch/respond?token=tampered.token&action=done");
    expect([400, 403]).toContain(badRespondRes.status());

    // 3. Verify ?dispatchSync= cold-start return URL lands on Actions Queue and updates live status
    const syncPayload = Buffer.from(
      JSON.stringify({
        taskId: "MJD-01",
        status: "done",
        assigneeName: "سارة المطيري",
        assigneeRole: "أمن المعلومات",
        assigneeEmail: "sarah@sawari.sa",
      })
    ).toString("base64url");

    await page.goto(`/?dispatchSync=${syncPayload}`);
    await expect(page.getByTestId("view-actions-queue")).toBeVisible();
    await expect(page.getByTestId("majed-card-MJD-01")).toContainText("سارة المطيري");
    await expect(page.getByTestId("majed-status-MJD-01")).toContainText("تم الإنجاز");
    await expect(page.getByTestId("majed-card-MJD-01")).toContainText("بالبريد الإلكتروني");
    await expect(page.getByTestId("request-update-MJD-01")).toHaveCount(0);

    // 4. Verify Deep-Link KPI card (Noura AR/EN mismatch -> Clause Search pre-filtered)
    await page.getByTestId("nav-tab-overview").click();
    await page.getByTestId("kpi-noura-mismatch").click();
    await expect(page.getByTestId("view-clause-lineup")).toBeVisible();
    await expect(page.getByTestId("filter-chip-hasArEnMismatch")).toBeVisible();

    // 5. Verify excluded-scan original raw preview inside drawer + direct Rescan CTA -> Signit Vault replace
    await page.getByTestId("nav-tab-contracts").click();
    await page.getByText("اليمامة للمرافق").first().click();
    await expect(page.getByTestId("clause-viewer-drawer")).toBeVisible();
    await expect(page.getByTestId("unreadable-scan-preview")).toBeVisible();
    await page.screenshot({ path: path.join(AR_SCRATCH_DIR, "ar-excluded-scan-preview.png"), fullPage: false });
    await page.getByTestId("drawer-rescan-btn").click();
    await expect(page.getByTestId("rescan-request-modal")).toBeVisible();
    await expect(page.getByTestId("rescan-email-input")).toBeVisible();
    await page.getByTestId("rescan-tab-replace").click();
    await page.getByTestId("rescan-replace-confirm-btn").click();
    await expect(page.getByTestId("clause-viewer-drawer")).toBeVisible();
    await page.getByTestId("drawer-tab-full-contract").click();
    await expect(page.getByTestId("full-contract-document")).toBeVisible();
    await page.getByTestId("clause-viewer-drawer").getByLabel("Close clause viewer").click();
    await page.getByTestId("nav-tab-portfolio").click();
    await expect(page.getByTestId("view-portfolio-time")).toContainText("17,860,000");
  });

  test("5. Today: a decision made by Legal reaches Procurement's Today screen", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("launch-workspace-cta").click(); // Arabic by default
    await page.getByTestId("login-as-noura").click();
    await expect(page.getByTestId("today-mismatch")).toBeVisible();
    await page.getByTestId("today-mismatch").getByRole("button", { name: "اعتماد الموعد العربي" }).click();
    await expect(page.getByTestId("today-progress")).toContainText("تم 1 من 4");

    await page.getByTestId("profile-menu-btn").click();
    await page.getByTestId("switch-account-khalid").click();
    await expect(page.getByTestId("handoff-notice")).toContainText("من نورة");
    await expect(page.getByTestId("handoff-notice")).toContainText("20 يناير 2027");
  });
});
