import { test, expect, Page } from "@playwright/test";
import fs from "fs";
import path from "path";

const SHOTS_DIR = path.resolve(process.cwd(), "../docs/screenshots");
if (!fs.existsSync(SHOTS_DIR)) fs.mkdirSync(SHOTS_DIR, { recursive: true });

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const THAMD = { id: "UPL-THM", file: "Thamd-Insurance-Managed-Cloud-Agreement.pdf" };
const ARID = { id: "UPL-ARD", file: "Arid-DataCenters-Hosting-Agreement.pdf" };

// These tests call the live AI (Gemini reads each PDF), so they get a longer budget.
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

const fileInput = (page: Page) => page.getByTestId("import-vault-modal").locator('input[type="file"]');
const samplePath = (file: string) => path.resolve(process.cwd(), "public/samples", file);
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

// Step 1: real PDFs go through the file input, as a reviewer would pick them from their own disk. Nothing is analysed yet.
async function stage(page: Page, files: string[]) {
  await fileInput(page).setInputFiles(files.map(samplePath));
  for (const f of files) await expect(page.getByTestId("staged-files")).toContainText(f);
}

// Step 2: confirm. The window closes at once and the analysis runs in the background.
async function confirmAndWait(page: Page) {
  await page.getByTestId("start-analysis-btn").click();
  await expect(page.getByTestId("import-vault-modal")).toHaveCount(0);
  await expect(page.getByTestId("analysis-status")).toBeVisible();
  await expect(page.getByTestId("analysis-done")).toBeVisible({ timeout: 90_000 });
}

async function openDetails(page: Page) {
  await page.getByTestId("view-details-btn").click();
  await expect(page.getByTestId("import-findings")).toBeVisible();
}

test.describe("Upload: files are chosen and confirmed, then analysed and connected in the background", () => {
  test("1. EN: two PDFs, confirm, keep working, then the connection and its details", async ({ page }) => {
    await openUploadTab(page);
    // No one-click "add" buttons: the samples are downloaded, then uploaded like any other file.
    await expect(page.getByText("Add this contract")).toHaveCount(0);
    for (const s of [THAMD, ARID]) {
      await expect(page.getByTestId(`sample-download-${s.id}`)).toHaveAttribute("href", `/samples/${s.file}`);
    }
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId(`sample-download-${THAMD.id}`).click(),
    ]);
    expect(download.suggestedFilename()).toBe(THAMD.file);

    await stage(page, [THAMD.file, ARID.file]);
    await expect(page.getByTestId("analysis-status")).toHaveCount(0);
    await expect(page.getByTestId("import-findings")).toHaveCount(0);

    await page.getByTestId("start-analysis-btn").click();
    await expect(page.getByTestId("import-vault-modal")).toHaveCount(0);
    // The reviewer is not held in the dialog: the workspace works while the analysis runs.
    await page.getByTestId("nav-tab-contracts").click();
    await expect(page.getByTestId("view-contracts-vault")).toBeVisible();
    await expect(page.getByTestId("analysis-done")).toBeVisible({ timeout: 90_000 });
    const card = page.getByTestId("analysis-status");
    await expect(card).toContainText("2 contracts analysed");
    await expect(card).toContainText("Connected: 4 gaps found");
    await page.screenshot({ path: path.join(SHOTS_DIR, "10-upload-status-card.png"), fullPage: false });

    await openDetails(page);
    const findings = page.getByTestId("import-findings");
    await expect(findings).toContainText("Thamd");
    await expect(findings).toContainText("customer contract");
    for (const fact of ["SAR 2,100,000", "99.95%", "4h", "SAR 4,000,000", "Inside Saudi Arabia only", "1 Nov 2027"]) {
      await expect(findings).toContainText(fact);
    }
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

    await page.getByTestId("open-dependencies-btn").click();
    await expect(page.getByTestId("import-vault-modal")).toHaveCount(0);
    const matrix = page.getByTestId("dependency-matrix");
    await expect(matrix).toBeVisible();
    await expect(matrix).toContainText("Arid");
    await expect(matrix).toContainText("backs 1 customer contract");
    await expect(matrix).toContainText("It promises more than this vendor backs.");
  });

  test("2. EN: one contract at a time works too; the second is connected to the first", async ({ page }) => {
    await openUploadTab(page);
    await stage(page, [THAMD.file]);
    await confirmAndWait(page);
    await expect(page.getByTestId("analysis-status")).toContainText("1 contract analysed");
    await expect(page.getByTestId("analysis-status")).not.toContainText("Connected");
    await openDetails(page);
    await expect(page.getByTestId("import-findings")).toContainText("No other contract to connect to yet");
    await expect(page.getByTestId("import-findings")).toContainText(/This contract names Arid/);

    await stage(page, [ARID.file]);
    await confirmAndWait(page);
    await expect(page.getByTestId("analysis-status")).toContainText("Connected: 4 gaps found");
    await page.getByTestId("open-dependencies-btn").click();
    await expect(page.getByTestId("dependency-matrix")).toContainText("Arid");
  });

  test("3. AR: RTL, Arabic copy, no overflow; the order of the files does not matter", async ({ page }) => {
    await openUploadTab(page, true);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    await stage(page, [ARID.file, THAMD.file]);
    await confirmAndWait(page);
    const card = page.getByTestId("analysis-status");
    await expect(card).toContainText("تم تحليل 2 عقد");
    await expect(card).toContainText("تم الربط: 4 فجوات");
    expect(await overflow(page)).toBeLessThanOrEqual(2);

    await openDetails(page);
    const findings = page.getByTestId("import-findings");
    await expect(findings).toContainText("عقد مورّد");
    await expect(findings).toContainText("آخر يوم لإرسال الإشعار");
    await expect(findings).toContainText("النص الآخر يقول 60 يوماً");
    await expect(findings).toContainText("ارتبط بعقد آخر: 4 فجوات");
    expect(EMOJI_RE.test(await page.locator("body").innerText())).toBe(false);
    expect(await overflow(page)).toBeLessThanOrEqual(2);
    await page.screenshot({ path: path.join(SHOTS_DIR, "09-upload-linked-findings-ar.png"), fullPage: false });

    await page.getByTestId("open-dependencies-btn").click();
    await expect(page.getByTestId("dependency-matrix")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    expect(await overflow(page)).toBeLessThanOrEqual(2);
  });

  test("4. A failed read adds nothing (no guesses) and says so", async ({ page }) => {
    await page.route("**/api/ai/extract", (route) =>
      route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false, error: "boom" }) })
    );
    await openUploadTab(page);
    await stage(page, [THAMD.file]);
    await confirmAndWait(page);
    await expect(page.getByTestId("analysis-status")).toContainText("Nothing was added");
    await expect(page.getByTestId("upload-note")).toContainText("The file could not be read");
    await expect(page.getByTestId("view-details-btn")).toHaveCount(0);
  });

  test("5. A file of the wrong type, dropped on the box, is refused before anything is sent", async ({ page }) => {
    let sent = 0;
    await page.route("**/api/ai/extract", (route) => {
      sent++;
      return route.abort();
    });
    await openUploadTab(page);
    const dataTransfer = await page.evaluateHandle(() => {
      const dt = new DataTransfer();
      dt.items.add(new File(["not a contract"], "notes.docx"));
      return dt;
    });
    await page.getByTestId("custom-file-upload-btn").dispatchEvent("drop", { dataTransfer });
    await expect(page.getByTestId("upload-note")).toContainText("Please upload a PDF or a text file.");
    await expect(page.getByTestId("staged-files")).toHaveCount(0);
    expect(sent).toBe(0);
  });
});
