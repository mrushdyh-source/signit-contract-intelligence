import { describe, it, expect } from "vitest";
import { INITIAL_AMBIGUOUS_READING, INITIAL_CONTRACTS, INITIAL_LINKS, VAULT_IMPORT_ITEMS } from "@/data/contracts";
import { computeHijriDrift, daysFromToday, formatUmmAlQura } from "@/engines/dateCalendar";
import { computeScrubberSnapshot } from "@/engines/timeScrubber";
import { computeHonestRenewalSavings, computeOutageStressTest, computeUptimePct } from "@/engines/slaCredit";
import { evaluateNoticeReadiness } from "@/engines/noticeReadiness";
import { suggestLinksForContract } from "@/engines/linkMatcher";
import { deterministicQueryToChips, runClauseSearch } from "@/engines/clauseSearch";
import { extractionToContract, noticeCutoff } from "@/engines/uploadMapper";
import { numberInText, quoteInText } from "@/ai/harness";
import type { ExtractOutput } from "@/ai/types";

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

  it("7. clauseSearch: the assignment brief's own two questions resolve to real filters", () => {
    const ids = (q: string) => runClauseSearch(INITIAL_CONTRACTS, deterministicQueryToChips(q)).hits.map((h) => h.contract.id).sort();
    // $1M = SAR 3.75M; vendor = expense direction
    expect(ids("Which of our vendor contracts have a liability cap below $1M?")).toEqual(["CNT-01", "CNT-05"]);
    // Notice cutoff within 90 days of TODAY (2026-12-10); passed cutoffs (CNT-05/06, 15 Nov) are excluded
    expect(ids("What contracts are up for renewal in the next 90 days that we should renegotiate?")).toEqual([
      "CNT-01", "CNT-07", "CNT-09", "CNT-11", "CNT-14", "CNT-16",
    ]);
  });

  it("8. upload chain: two uploaded PDFs link in either order, with deterministic gaps and cutoff", () => {
    const base = { status: "extracted", governingLang: "ar", precedenceClause: "Clause 14.1", commitmentsCount: 6, autoVerifiedCount: 5, flaggedForLegalCount: 1, flaggedReasons: [] as string[] } as const;
    // Values exactly as the live model returned them for the two sample PDFs
    const thamd: ExtractOutput = { ...base, titleEn: "Managed Cloud Agreement", titleAr: "اتفاقية", counterpartyEn: "Thamd Cooperative Insurance Co.", counterpartyAr: "شركة ثمد", category: "customer_managed_it", direction: "revenue", annualSar: 2_100_000, startDate: "2026-01-01", endDate: "2027-12-31", dataResidency: "ksa_only", breachNoticeHours: 4, slaUptimePct: 99.95, noticeDaysGoverning: 60, liabilityCapSar: 4_000_000, relatedParties: ["Arid Cloud Data Centers Co."], clauses: [] };
    const arid: ExtractOutput = { ...base, titleEn: "Colocation Agreement", titleAr: "اتفاقية", counterpartyEn: "Arid Cloud Data Centers Co.", counterpartyAr: "شركة العارض", category: "hosting", direction: "expense", annualSar: 780_000, startDate: "2025-05-01", endDate: "2027-04-30", dataResidency: "outside_ksa", breachNoticeHours: 72, slaUptimePct: 99.5, noticeDaysGoverning: 90, noticeDaysAlternate: 60, liabilityCapSar: 1_000_000, autoRenewYears: 2, autoRenewUpliftPct: 6, deliveryMethod: "registered_mail", relatedParties: ["Thamd Cooperative Insurance Co."], clauses: [{ topic: "notice", clauseNumber: "2.3", quoteEn: "x", quoteAr: "y", quoteVerified: true }] };
    const cust = extractionToContract(thamd, "UPL-001");
    const vend = extractionToContract(arid, "UPL-002");

    // Binding cutoff = end date minus the GOVERNING (Arabic, 90-day) notice period
    expect(vend.noticeCutoffDate).toBe("2027-01-30");
    expect(noticeCutoff("2027-04-30", 60)).toBe("2027-03-01"); // what the English 60 days would wrongly give
    expect(vend.clauses[0].hasArEnMismatch).toBe(true);

    const types = (ls: ReturnType<typeof suggestLinksForContract>) => ls.flatMap((l) => l.gaps.map((g) => g.type)).sort();
    const expected = ["breach_notice_gap", "liability_gap", "residency_mismatch", "sla_gap"];
    // Customer uploaded second, vendor first
    const a = suggestLinksForContract(cust, [vend, ...INITIAL_CONTRACTS], []);
    expect(a).toHaveLength(1);
    expect(a[0].upstreamContractId).toBe("UPL-002");
    expect(types(a)).toEqual(expected);
    // Vendor uploaded second, customer first (worked in one direction only before)
    const b = suggestLinksForContract(vend, [cust, ...INITIAL_CONTRACTS], []);
    expect(b).toHaveLength(1);
    expect(types(b)).toEqual(expected);
    // Uploaded contracts never link to the seeded WadiGrid vendor by category
    expect(suggestLinksForContract(cust, INITIAL_CONTRACTS, [])).toHaveLength(0);
    // Verifier: a figure or quote that is not in the document is rejected
    expect(numberInText(780_000, "annual fee of SAR 780,000 (seven")).toBe(780_000);
    expect(numberInText(900_000, "annual fee of SAR 780,000")).toBeNull();
    expect(quoteInText("The Supplier guarantees monthly availability", "x The Supplier guarantees monthly  availability of 99.5%")).toBe(true);
    expect(quoteInText("The Supplier guarantees 100% uptime forever", "The Supplier guarantees monthly availability of 99.5%")).toBe(false);
  });
});

describe("filter-only search hits still highlight words", () => {
  it("the data-outside-KSA filter highlights each contract's foreign location in the shown clause", () => {
    const res = runClauseSearch(INITIAL_CONTRACTS, [
      { id: "r", field: "dataResidency", operator: "eq", value: "outside_ksa", source: "ai" },
    ]);
    expect(res.hits.length).toBe(3);
    for (const h of res.hits) expect(h.matchedTerms.length).toBeGreaterThan(0);
    const terms = res.hits.flatMap((h) => h.matchedTerms);
    expect(terms).toEqual(expect.arrayContaining(["bahrain", "البحرين", "frankfurt", "dubai"]));
    expect(terms).not.toContain("riyadh");
  });

  it("the needs-review filter highlights why each contract was flagged", () => {
    const res = runClauseSearch(INITIAL_CONTRACTS, [
      { id: "v", field: "verificationState", operator: "eq", value: "needs_review", source: "user" },
    ]);
    expect(res.hits.length).toBe(5);
    for (const h of res.hits) expect(h.matchedTerms.length, h.contract.id).toBeGreaterThan(0);
    expect(res.hits.flatMap((h) => h.matchedTerms)).toEqual(expect.arrayContaining(["رمضان", "ramadan", "90", "60"]));
  });
});

describe("duplicates and archiving", () => {
  it("the same contract uploaded under another file name is a duplicate; an amendment or another vendor is not", async () => {
    const { duplicateOf, archiveBlock } = await import("@/store/useAppStore");
    const base = INITIAL_CONTRACTS.find((c) => c.id === "CNT-09")!;
    const copy = { ...base, id: "UPL-X1" };
    expect(duplicateOf(copy, INITIAL_CONTRACTS)?.id).toBe("CNT-09");
    expect(duplicateOf({ ...copy, counterparty: { en: "Another Vendor", ar: "مورد آخر" } }, INITIAL_CONTRACTS)).toBeUndefined();
    expect(duplicateOf(base, INITIAL_CONTRACTS)).toBeUndefined();
    expect(archiveBlock(INITIAL_CONTRACTS.find((c) => c.id === "CNT-01")!, [])).not.toBeNull();
    expect(archiveBlock(base, [])).toBeNull();
  });
});
