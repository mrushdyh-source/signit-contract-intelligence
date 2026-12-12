import { describe, it, expect } from "vitest";
import { INITIAL_CONTRACTS, INITIAL_LINKS } from "@/data/contracts";
import {
  computeLiabilityGaps,
  detectPortfolioRisks,
  suggestScenarios,
} from "@/engines/riskLenses";
import type { Contract } from "@/types/domain";

describe("Portfolio-driven risk lens discovery", () => {
  it("derives lenses from the live portfolio (Sawari: SLA + residency + renewal + liability)", () => {
    const ids = detectPortfolioRisks(INITIAL_CONTRACTS, INITIAL_LINKS).map((l) => l.id);
    expect(ids).toContain("sla");
    expect(ids).toContain("residency");
    expect(ids).toContain("renewal");
  });

  it("shows only the lenses that exist for a logistics-only portfolio (no SLA, no residency)", () => {
    const base = INITIAL_CONTRACTS[0];
    const logistics: Contract = {
      ...base,
      id: "LOG-01",
      category: "shipping",
      categoryLabel: { en: "Shipping & Logistics", ar: "شحن ولوجستيات" },
      direction: "expense",
      slaTiers: undefined,
      slaUptimePct: null,
      dataResidency: "na",
      autoRenewUpliftPct: 0,
      noticeCutoffDate: null,
      liabilityCapSar: 500_000,
      verificationState: "verified",
    };
    const lenses = detectPortfolioRisks([logistics], []);
    const ids = lenses.map((l) => l.id);
    expect(ids).not.toContain("sla");
    expect(ids).not.toContain("residency");
    expect(ids).not.toContain("renewal");
    expect(ids).toContain("liability");

    const scenarios = suggestScenarios([logistics], []);
    const joined = scenarios.map((s) => `${s.en} ${s.ar}`).join(" ");
    expect(joined).toContain("شحن ولوجستيات");
    expect(joined).not.toContain("24-hour service outage");
  });

  it("computes back-to-back liability gaps only when customer cap exceeds vendor cap", () => {
    const gaps = computeLiabilityGaps(INITIAL_CONTRACTS, INITIAL_LINKS);
    for (const g of gaps) {
      expect(g.customerCapSar).toBeGreaterThan(g.vendorCapSar);
      expect(g.uncoveredSar).toBe(g.customerCapSar - g.vendorCapSar);
    }
  });
});
