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
  if (!arabic) await page.getByTestId("locale-toggle-landing").click(); // the site opens in Arabic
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

// The upload window only uploads: the results are listed where they are handled, starting with the Contracts register.
async function openContracts(page: Page) {
  await page.getByTestId("view-in-contracts-btn").click();
  await expect(page.getByTestId("view-contracts-vault")).toBeVisible();
  return page.getByTestId("view-contracts-vault");
}

test.describe("Upload: files are chosen and confirmed, then analysed and connected in the background", () => {
  test("1. EN: two PDFs, confirm, keep working, then the connection and its details", async ({ page }) => {
    await openUploadTab(page);
    // No sample buttons or download links in the app: the reviewer picks the PDFs from their own disk (they arrive by email).
    await expect(page.getByText("Add this contract")).toHaveCount(0);
    await expect(page.locator('[data-testid^="sample-download-"]')).toHaveCount(0);
    await expect(page.getByText(/Download PDF|No file handy/)).toHaveCount(0);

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
    await expect(card).toContainText("2 contracts added");
    await expect(card).toContainText("Thamd");
    await expect(card).toContainText("Arid");
    await expect(card).toContainText("Connected: 4 gaps found");
    await expect(page.getByTestId("view-details-btn")).toHaveCount(0);
    await page.screenshot({ path: path.join(SHOTS_DIR, "10-upload-status-card.png"), fullPage: false });

    // The terms the AI read are in the register, on the contracts' own rows
    const vault = await openContracts(page);
    for (const fact of ["Thamd", "2,100,000", "2027-11-01", "Arid", "780,000", "2027-01-30", "Mismatch", "Uploaded"]) {
      await expect(vault).toContainText(fact);
    }
    // Reopening the upload window shows an empty upload form, not the last results
    await page.getByTestId("vault-filter-all").click();
    await page.getByRole("button", { name: "Import Contract" }).click();
    await expect(page.getByTestId("import-vault-modal")).not.toContainText("Thamd");
    await page.getByTestId("import-vault-modal").getByRole("button").first().click();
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
    await expect(page.getByTestId("analysis-status")).toContainText("1 contract added");
    await expect(page.getByTestId("analysis-status")).not.toContainText("Connected");
    await expect(page.getByTestId("analysis-status")).toContainText(/It names Arid/);

    await page.getByTestId("open-import-vault-btn").click();
    await page.getByTestId("import-tab-upload").click();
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
    await expect(card).toContainText("تمت إضافة عقدين");
    await expect(card).toContainText("مورّد");
    await expect(card).toContainText("تم الربط: 4 فجوات");
    expect(await overflow(page)).toBeLessThanOrEqual(2);

    const vault = await openContracts(page);
    await expect(vault).toContainText("مرفوع");
    await expect(vault).toContainText("اختلاف لغوي");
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
    await expect(page.getByTestId("view-in-contracts-btn")).toHaveCount(0);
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

  test("6. Archive: a contract leaves the totals, can be restored, and can be deleted for good; anchors are protected", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("locale-toggle-landing").click();
    await page.getByTestId("launch-workspace-cta").click();
    await page.getByTestId("login-as-noura").click();
    await page.getByTestId("nav-tab-contracts").click();
    const vault = page.getByTestId("view-contracts-vault");
    await expect(vault).toContainText("16 signed contracts");
    // WadiGrid carries today's decisions, so it cannot be archived
    await expect(page.getByTestId("archive-CNT-01")).toBeDisabled();

    const id = await page.locator('[data-testid^="archive-CNT-"]:not([disabled])').first().getAttribute("data-testid");
    const cid = id!.replace("archive-", "");
    await page.getByTestId(`archive-${cid}`).click();
    await page.getByTestId(`confirm-archive-${cid}`).click();
    await expect(vault).toContainText("15 signed contracts");
    await expect(page.getByTestId("archived-count-btn")).toContainText("1 archived");

    await page.getByTestId("vault-filter-archived").click();
    await page.getByTestId(`restore-${cid}`).click();
    await expect(vault).toContainText("16 signed contracts");

    await page.getByTestId("vault-filter-all").click();
    await page.getByTestId(`archive-${cid}`).click();
    await page.getByTestId(`confirm-archive-${cid}`).click();
    await page.getByTestId("vault-filter-archived").click();
    await page.getByTestId(`delete-${cid}`).click();
    await page.getByTestId(`confirm-delete-${cid}`).click();
    await expect(page.getByTestId("archived-list")).toContainText("Nothing is archived.");
    await expect(vault).toContainText("15 signed contracts");
    expect(await overflow(page)).toBeLessThanOrEqual(2);
  });
});
