import { describe, it, expect } from "vitest";
import { INITIAL_AMBIGUOUS_READING, INITIAL_CONTRACTS, INITIAL_LINKS, VAULT_IMPORT_ITEMS } from "@/data/contracts";
import { computeHijriDrift, daysFromToday, formatUmmAlQura } from "@/engines/dateCalendar";
import { computeScrubberSnapshot } from "@/engines/timeScrubber";
import { computeHonestRenewalSavings, computeOutageStressTest, computeUptimePct } from "@/engines/slaCredit";
import { evaluateNoticeReadiness } from "@/engines/noticeReadiness";
import { suggestLinksForContract } from "@/engines/linkMatcher";
import { deterministicQueryToChips, runClauseSearch } from "@/engines/clauseSearch";

describe("Phase 1 — 6 Deterministic Engines Unit Suite", () => {
  it("1. dateCalendar: exact Hijri Umm al-Qura & 32-day naive Gregorian drift on CNT-07", () => {
    expect(daysFromToday("2027-01-20")).toBe(41); // WadiGrid Arabic cutoff
    expect(daysFromToday("2027-02-19")).toBe(71); // WadiGrid English trap (+30d late)
    expect(daysFromToday("2026-12-22")).toBe(12); // Credit claim cutoff
    expect(daysFromToday("2027-02-08")).toBe(60); // Hijri 1 Ramadan cutoff
    const drift = computeHijriDrift("2024-07-07", "2027-06-05", "2027-02-08", "1448-09-01 AH");
    expect(drift.naiveDriftDays).toBe(32);
    expect(formatUmmAlQura("2026-12-10", "en")).toContain("1448");
  });

  it("2. timeScrubber: computes Uncertainty Band (3.28M) and shrinks live when Legal verifies CNT-01", () => {
    const snap0 = computeScrubberSnapshot(INITIAL_CONTRACTS, 0);
    expect(snap0.grossPortfolioSar).toBe(17_860_000);
    expect(snap0.readablePortfolioSar).toBe(17_440_000);
    expect(snap0.excludedMaterialitySar).toBe(420_000);
    expect(snap0.uncertaintyBandSar).toBe(3_280_000);

    // Scrub forward 45 days (past WadiGrid's 41-day Arabic cutoff)
    const snap45 = computeScrubberSnapshot(INITIAL_CONTRACTS, 45);
    const wadiAt45 = snap45.items.find((i) => i.contractId === "CNT-01")!;
    expect(wadiAt45.statusAtScrubDate).toBe("locked_in");

    // Verify CNT-01 -> Uncertainty Band shrinks by exactly SAR 1.2M
    const verifiedContracts = INITIAL_CONTRACTS.map((c) =>
      c.id === "CNT-01" ? { ...c, verificationState: "verified" as const } : c
    );
    const snapVerified = computeScrubberSnapshot(verifiedContracts, 0);
    expect(snapVerified.uncertaintyBandSar).toBe(3_280_000 - 1_200_000);
  });

  it("3. slaCredit: exact 4h/9h/24h tier math, Reading A vs Contingent Reading B, and honest SAR 252K savings", () => {
    expect(computeUptimePct(4)).toBe(99.44);
    expect(computeUptimePct(9)).toBe(98.75);
    expect(computeUptimePct(24)).toBe(96.67);

    // Before CNT-02 link is confirmed: only CNT-03 (15K) + CNT-04 (15K) = 30K
    const beforeLink = computeOutageStressTest(INITIAL_CONTRACTS, INITIAL_LINKS, INITIAL_AMBIGUOUS_READING, 9);
    expect(beforeLink.confirmedDownstreamSar).toBe(30_000);
    expect(beforeLink.pendingDownstreamSar).toBe(100_000);
    expect(beforeLink.upstreamMaxCreditSar).toBe(25_000);

    // After CNT-02 confirmed + Reading B selected (Contingent!)
    const confirmedLinks = INITIAL_LINKS.map((l) => ({ ...l, status: "confirmed" as const }));
    const readingB = { ...INITIAL_AMBIGUOUS_READING, selectedReading: "B" as const };
    const afterB = computeOutageStressTest(INITIAL_CONTRACTS, confirmedLinks, readingB, 9);
    expect(afterB.confirmedDownstreamSar).toBe(130_000);
    expect(afterB.cfoRecoverySarMax).toBe(25_000);
    expect(afterB.netExposureIfRecoveredSar).toBe(105_000);
    expect(afterB.cfoRecoveryStatusLabel.en).toContain("Contingent");

    // Reading A -> SAR 0 recovery
    const readingA = { ...INITIAL_AMBIGUOUS_READING, selectedReading: "A" as const };
    const afterA = computeOutageStressTest(INITIAL_CONTRACTS, confirmedLinks, readingA, 9);
    expect(afterA.cfoRecoverySarMax).toBe(0);
    expect(afterA.netExposureIfRecoveredSar).toBe(130_000);

    // Honest renewal savings: 252K hike avoided, NEVER 3.85M
    const wadi = INITIAL_CONTRACTS.find((c) => c.id === "CNT-01")!;
    const renewal = computeHonestRenewalSavings(wadi);
    expect(renewal.totalHikeAvoidedSar).toBe(252_000);
    expect(renewal.honestSummaryEn).not.toContain("3.85M");
  });

  it("4. noticeReadiness: D1 dependency warning + protective override (no hard lock, no Signit e-send)", () => {
    const wadi = INITIAL_CONTRACTS.find((c) => c.id === "CNT-01")!;
    const report = evaluateNoticeReadiness(wadi, INITIAL_CONTRACTS, INITIAL_LINKS);
    expect(report.hasDependencyWarning).toBe(true);
    expect(report.dependentCustomers).toHaveLength(3);
    expect(report.dependentRevenueSar).toBe(9_000_000);
    expect(report.canPrepareProtectiveNotice).toBe(true);
    expect(report.spreadsheetDriftDays).toBe(30);
    expect(report.deliveryWarning.en).toContain("risks being challenged");
    expect(report.draftNoticePack.handoffDisclaimerEn).toContain("No e-signature send");
  });

  it("5. linkMatcher: deterministically suggests pending link for IMP-01 exposing 3 gaps vs CNT-01", () => {
    const imp01 = VAULT_IMPORT_ITEMS.find((v) => v.id === "IMP-01")!.contractPayload;
    const links = suggestLinksForContract(imp01, INITIAL_CONTRACTS, INITIAL_LINKS);
    expect(links).toHaveLength(1);
    expect(links[0].upstreamContractId).toBe("CNT-01");
    expect(links[0].status).toBe("pending");
    expect(links[0].gaps.map((g) => g.type).sort()).toEqual(["breach_notice_gap", "residency_mismatch", "sla_gap"]);
  });

  it("6. clauseSearch: executes editable Field/Operator/Value chips & reports excluded scan honestly", () => {
    const resOut = runClauseSearch(INITIAL_CONTRACTS, [
      { id: "c1", field: "dataResidency", operator: "eq", value: "outside_ksa", source: "user" },
    ]);
    expect(resOut.hits.map((h) => h.contract.id).sort()).toEqual(["CNT-01", "CNT-09", "CNT-12"]);
    expect(resOut.excludedScans).toHaveLength(1);
    expect(resOut.excludedMaterialitySar).toBe(420_000);

    const resMis = runClauseSearch(INITIAL_CONTRACTS, [
      { id: "c2", field: "hasArEnMismatch", operator: "eq", value: true, source: "user" },
    ]);
    expect(resMis.hits.map((h) => h.contract.id).sort()).toEqual(["CNT-01", "CNT-13"]);

    // Editable numeric threshold (>= 2,000,000 SAR)
    const resBig = runClauseSearch(INITIAL_CONTRACTS, [
      { id: "c3", field: "annualSar", operator: "gte", value: 2_000_000, source: "user" },
    ]);
    expect(resBig.hits.map((h) => h.contract.id).sort()).toEqual(["CNT-02", "CNT-15"]);

    // Fallback query parser
    const parsed = deterministicQueryToChips("عقود الاستضافة اللي بتخزّن بيانات برّه السعودية");
    expect(parsed.some((c) => c.field === "category" && c.value === "hosting")).toBe(true);
    expect(parsed.some((c) => c.field === "dataResidency" && c.value === "outside_ksa")).toBe(true);
  });
});
