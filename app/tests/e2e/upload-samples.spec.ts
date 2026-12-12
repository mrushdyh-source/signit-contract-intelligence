import { test, expect, Page } from "@playwright/test";
import fs from "fs";
import path from "path";

const SHOTS_DIR = path.resolve(process.cwd(), "../docs/screenshots");
if (!fs.existsSync(SHOTS_DIR)) fs.mkdirSync(SHOTS_DIR, { recursive: true });

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const THAMD = { id: "UPL-THM", file: "Thamd-Insurance-Managed-Cloud-Agreement.pdf" };
const ARID = { id: "UPL-ARD", file: "Arid-DataCenters-Hosting-Agreement.pdf" };

// These tests call the live AI twice each (Gemini reads the PDF), so they get a longer budget.
test.describe.configure({ timeout: 150_000 });

async function openUploadTab(page: Page, arabic = false) {
  await page.goto("/");
  if (arabic) await page.getByTestId("locale-toggle-landing").click();
  await page.getByTestId("launch-workspace-cta").click();
  await page.getByTestId("login-as-noura").click();
  await page.getByTestId("nav-tab-handover").click();
  await page.getByTestId("open-import-vault-btn").click();
  await page.getByTestId("import-tab-upload").click();
}

async function addSample(page: Page, s: { id: string; file: string }) {
  await page.getByTestId(`sample-${s.id}`).click();
  await expect(page.getByTestId("analysis-stages").locator("li")).toHaveCount(3);
  await expect(page.getByTestId("import-findings")).toContainText(s.file, { timeout: 90_000 });
}

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test.describe("Upload: two sample contracts, live extraction, cross-contract link", () => {
  test("1. EN: each PDF is read correctly, the second one connects to the first, and the link opens in Dependencies & Risk", async ({ page }) => {
    await openUploadTab(page);
    await expect(page.getByTestId(`sample-${THAMD.id}`)).toContainText("Add this contract");
    await expect(page.getByTestId(`sample-${ARID.id}`)).toContainText("Add this contract");

    // Customer contract first: facts read from the PDF, nothing to connect to yet, names its vendor.
    await addSample(page, THAMD);
    const findings = page.getByTestId("import-findings");
    await expect(findings).toContainText("Thamd");
    await expect(findings).toContainText("customer contract");
    for (const fact of ["SAR 2,100,000", "99.95%", "4h", "SAR 4,000,000", "Inside Saudi Arabia only", "1 Nov 2027"]) {
      await expect(findings).toContainText(fact);
    }
    await expect(findings).toContainText("No other contract to connect to yet");
    await expect(findings).toContainText(/This contract names Arid/);
    await expect(findings).not.toContainText("The other language says");

    // Vendor contract second: Arabic says 90 days, English says 60, and the four gaps appear.
    await addSample(page, ARID);
    await expect(findings).toContainText("Arid");
    await expect(findings).toContainText("vendor contract");
    for (const fact of ["SAR 780,000", "99.5%", "72h", "SAR 1,000,000", "30 Jan 2027"]) {
      await expect(findings).toContainText(fact);
    }
    await expect(findings).toContainText("from the Arabic text");
    await expect(findings).toContainText("The other language says 60 days. Counting from it would be 30 days late.");
    await expect(findings).toContainText("Connected to another contract: 4 gaps found");
    await expect(findings).toContainText("SLA gap");
    await expect(findings).toContainText("KSA-only");
    await expect(findings).toContainText("68h breach-notice gap");
    await expect(findings).toContainText("SAR 3,000,000 liability gap");
    expect(EMOJI_RE.test(await page.locator("body").innerText())).toBe(false);
    expect(await overflow(page)).toBeLessThanOrEqual(2);
    await page.screenshot({ path: path.join(SHOTS_DIR, "08-upload-linked-findings.png"), fullPage: false });

    // The button closes the modal and lands on the vendor that was just uploaded.
    await page.getByTestId("open-dependencies-btn").click();
    await expect(page.getByTestId("import-vault-modal")).toHaveCount(0);
    const matrix = page.getByTestId("dependency-matrix");
    await expect(matrix).toBeVisible();
    await expect(matrix).toContainText("Arid");
    await expect(matrix).toContainText("backs 1 customer contract");
    await expect(matrix).toContainText("It promises more than this vendor backs.");
  });

  test("2. AR: RTL findings, Arabic copy, no overflow, link opens the matrix", async ({ page }) => {
    await openUploadTab(page, true);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    await addSample(page, THAMD);
    await addSample(page, ARID);
    const findings = page.getByTestId("import-findings");
    await expect(findings).toContainText("عقد مورّد");
    await expect(findings).toContainText("آخر يوم لإرسال الإشعار");
    await expect(findings).toContainText("النص الآخر يقول 60 يوماً");
    await expect(findings).toContainText("ارتبط بعقد آخر: 4 فجوات");
    await expect(page.getByTestId("open-dependencies-btn")).toContainText("شاهدها في ترابط العقود والمخاطر");
    expect(EMOJI_RE.test(await page.locator("body").innerText())).toBe(false);
    expect(await overflow(page)).toBeLessThanOrEqual(2);
    await page.screenshot({ path: path.join(SHOTS_DIR, "09-upload-linked-findings-ar.png"), fullPage: false });

    await page.getByTestId("open-dependencies-btn").click();
    await expect(page.getByTestId("dependency-matrix")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    expect(await overflow(page)).toBeLessThanOrEqual(2);
  });

  test("3. A failed read adds nothing (no guesses) and says so", async ({ page }) => {
    await page.route("**/api/ai/extract", (route) =>
      route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "boom" }) })
    );
    await openUploadTab(page);
    await page.getByTestId(`sample-${THAMD.id}`).click();
    await expect(page.getByTestId("upload-note")).toContainText("The file could not be read");
    await expect(page.getByTestId("import-findings")).toHaveCount(0);
    await expect(page.getByTestId(`sample-${THAMD.id}`)).toContainText("Add this contract");
  });
});
