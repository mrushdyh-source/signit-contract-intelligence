import { describe, it, expect } from "vitest";
import { INITIAL_CONTRACTS, INITIAL_LINKS, VAULT_IMPORT_ITEMS } from "@/data/contracts";
import { ContractZodSchema, TODAY_ISO, TODAY_HIJRI } from "@/types/domain";
import answerKey from "../evals/answer-key-16.json";

describe("Phase 0 — Evals-First & 16-Contract Corpus Gate", () => {
  it("locks single real Today anchor (2026-12-10 = 1 Rajab 1448 AH)", () => {
    expect(TODAY_ISO).toBe(answerKey.todayIso);
    expect(TODAY_HIJRI).toBe(answerKey.todayHijri);
  });

  it("contains exactly 16 contracts CNT-01..CNT-16 passing Zod schema", () => {
    expect(INITIAL_CONTRACTS).toHaveLength(16);
    const ids = INITIAL_CONTRACTS.map((c) => c.id);
    for (let i = 1; i <= 16; i++) {
      expect(ids).toContain(`CNT-${String(i).padStart(2, "0")}`);
    }
    for (const c of INITIAL_CONTRACTS) {
      expect(() => ContractZodSchema.parse(c)).not.toThrow();
    }
  });

  it("matches exact portfolio SAR rollups (17.86M gross = 17.44M readable + 420K scan)", () => {
    const readable = INITIAL_CONTRACTS.filter((c) => c.verificationState !== "excluded_scan");
    const excluded = INITIAL_CONTRACTS.filter((c) => c.verificationState === "excluded_scan");
    const readableSar = readable.reduce((s, c) => s + c.annualSar, 0);
    const excludedSar = excluded.reduce((s, c) => s + (c.excludedMaterialitySar ?? 0), 0);
    const verifiedSar = INITIAL_CONTRACTS.filter((c) => c.verificationState === "verified").reduce((s, c) => s + c.annualSar, 0);
    const reviewSar = INITIAL_CONTRACTS.filter((c) => c.verificationState === "needs_review").reduce((s, c) => s + c.annualSar, 0);

    expect(readable).toHaveLength(answerKey.portfolio.readableCount);
    expect(excluded).toHaveLength(answerKey.portfolio.excludedScanCount);
    expect(readableSar).toBe(answerKey.portfolio.readableAnnualSar);
    expect(excludedSar).toBe(answerKey.portfolio.excludedMaterialitySar);
    expect(readableSar + excludedSar).toBe(answerKey.portfolio.grossAnnualSar);
    expect(verifiedSar).toBe(answerKey.portfolio.verifiedAnnualSar);
    expect(reviewSar).toBe(answerKey.portfolio.needsReviewAnnualSar);
  });

  it("contains all 4 planted edge cases and 3 staged vault imports (IMP-01..03)", () => {
    // (a) Unreadable scan CNT-08
    const scan = INITIAL_CONTRACTS.find((c) => c.id === "CNT-08")!;
    expect(scan.verificationState).toBe("excluded_scan");
    expect(scan.annualSar).toBe(0);
    expect(scan.excludedMaterialitySar).toBe(420000);

    // (b) Amendment CNT-06 overriding CNT-05
    const amend = INITIAL_CONTRACTS.find((c) => c.id === "CNT-06")!;
    const base = INITIAL_CONTRACTS.find((c) => c.id === "CNT-05")!;
    expect(amend.amendsContractId).toBe("CNT-05");
    expect(base.annualSar + amend.annualSar).toBe(900000);

    // (c) Hijri-dated clause CNT-07
    const hijri = INITIAL_CONTRACTS.find((c) => c.id === "CNT-07")!;
    expect(hijri.noticeCutoffHijri).toBe("1448-09-01 AH");
    expect(hijri.noticeCutoffDate).toBe("2027-02-08");
    expect(hijri.endDate).toBe("2027-06-05");

    // (d) Folded Ch 03 obligation inside CNT-02
    const bank = INITIAL_CONTRACTS.find((c) => c.id === "CNT-02")!;
    expect(bank.obligations.some((o) => o.id === "OBL-02-NITAQAT")).toBe(true);

    // Pending link CNT-02 <- CNT-01
    expect(INITIAL_LINKS.find((l) => l.downstreamContractId === "CNT-02")?.status).toBe("pending");

    // 3 Vault imports
    expect(VAULT_IMPORT_ITEMS.map((v) => v.id)).toEqual(["IMP-01", "IMP-02", "IMP-03"]);
  });

  it("contains ZERO banned strings or legal-conclusion violations", () => {
    const serialized = JSON.stringify({ INITIAL_CONTRACTS, INITIAL_LINKS, VAULT_IMPORT_ITEMS });
    for (const banned of answerKey.bannedStrings) {
      expect(serialized).not.toContain(banned);
    }
  });
});
