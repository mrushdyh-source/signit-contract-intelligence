import { AmbiguousReading, Contract, ContractLink } from "@/types/domain";

export interface OutageBreakdownRow {
  contractId: string;
  counterpartyAr: string;
  counterpartyEn: string;
  monthlySar: number;
  creditPct: number;
  creditSar: number;
  formula: string;
  formulaAr: string;
  linkStatus: "confirmed" | "pending";
}

export interface OutageStressResult {
  outageHours: 4 | 9 | 24;
  uptimePct: number;
  upstreamContractId: string;
  upstreamCreditPct: number;
  upstreamMaxCreditSar: number;
  upstreamFormula: string;
  upstreamFormulaAr: string;
  readingState: AmbiguousReading["selectedReading"];
  cfoRecoveryStatusLabel: { ar: string; en: string };
  cfoRecoverySarMin: number;
  cfoRecoverySarMax: number;
  downstreamRows: OutageBreakdownRow[];
  confirmedDownstreamSar: number;
  pendingDownstreamSar: number;
  netExposureIfRecoveredSar: number;
  netExposureWithoutRecoverySar: number;
  dependentRevenueSar: number;
  dependentCustomerCount: number;
}

export function computeUptimePct(outageHours: number): number {
  return Number((((720 - outageHours) / 720) * 100).toFixed(2));
}

export function computeOutageStressTest(
  contracts: Contract[],
  links: ContractLink[],
  reading: AmbiguousReading,
  outageHours: 4 | 9 | 24 = 9,
  upstreamContractId: string = "CNT-01"
): OutageStressResult {
  const uptimePct = computeUptimePct(outageHours);
  const upstream = contracts.find((c) => c.id === upstreamContractId);
  const upTier = upstream?.slaTiers?.find((t) => t.outageHours === outageHours);
  const upstreamCreditPct = upTier?.creditPct ?? 0;
  const upstreamMonthly = upstream?.monthlySar ?? 0;
  const upstreamMaxCreditSar = Math.round(upstreamMonthly * (upstreamCreditPct / 100));
  const upstreamFormula = `SAR ${upstreamMonthly.toLocaleString("en-US")}/mo × ${upstreamCreditPct}% = SAR ${upstreamMaxCreditSar.toLocaleString("en-US")}`;
  const upstreamFormulaAr = `${upstreamMonthly.toLocaleString("en-US")} ر.س/شهر × ${upstreamCreditPct}% = ${upstreamMaxCreditSar.toLocaleString("en-US")} ر.س`;

  const relevantLinks = links.filter(
    (l) => l.upstreamContractId === upstreamContractId && l.status !== "rejected"
  );

  const downstreamRows: OutageBreakdownRow[] = [];
  let confirmedDownstreamSar = 0;
  let pendingDownstreamSar = 0;
  let dependentRevenueSar = 0;

  for (const link of relevantLinks) {
    const cust = contracts.find((c) => c.id === link.downstreamContractId);
    if (!cust) continue;
    const tier = cust.slaTiers?.find((t) => t.outageHours === outageHours);
    const pct = tier?.creditPct ?? 0;
    const creditSar = Math.round(cust.monthlySar * (pct / 100));
    const formula = `SAR ${cust.monthlySar.toLocaleString("en-US")}/mo × ${pct}% = SAR ${creditSar.toLocaleString("en-US")}`;
    const formulaAr = `${cust.monthlySar.toLocaleString("en-US")} ر.س/شهر × ${pct}% = ${creditSar.toLocaleString("en-US")} ر.س`;
    downstreamRows.push({
      contractId: cust.id,
      counterpartyAr: cust.counterparty.ar,
      counterpartyEn: cust.counterparty.en,
      monthlySar: cust.monthlySar,
      creditPct: pct,
      creditSar,
      formula,
      formulaAr,
      linkStatus: link.status === "confirmed" ? "confirmed" : "pending",
    });
    if (link.status === "confirmed") {
      confirmedDownstreamSar += creditSar;
      dependentRevenueSar += cust.annualSar;
    } else {
      pendingDownstreamSar += creditSar;
    }
  }

  let cfoRecoverySarMin = 0;
  let cfoRecoverySarMax = upstreamMaxCreditSar;
  let cfoRecoveryStatusLabel = {
    ar: `مبلغ متنازع عليه (بانتظار التفسير القانوني): 0 – ${upstreamMaxCreditSar.toLocaleString("en-US")} ر.س`,
    en: `Disputed / Uncertain: SAR 0 – SAR ${upstreamMaxCreditSar.toLocaleString("en-US")}`,
  };

  if (reading.selectedReading === "A") {
    cfoRecoverySarMin = 0;
    cfoRecoverySarMax = 0;
    cfoRecoveryStatusLabel = {
      ar: "غير قابل للمطالبة (التفسير الأول — قوة قاهرة): 0 ر.س",
      en: "Not Claimable (Legal position: Reading A — Force Majeure exclusion): SAR 0",
    };
  } else if (reading.selectedReading === "B") {
    cfoRecoverySarMin = upstreamMaxCreditSar;
    cfoRecoverySarMax = upstreamMaxCreditSar;
    cfoRecoveryStatusLabel = {
      ar: `قابل للمطالبة (التفسير الثاني — بانتظار موافقة المورّد): ${upstreamMaxCreditSar.toLocaleString("en-US")} ر.س`,
      en: `Claimable — Contingent (Legal position: Reading B, pending vendor agreement): SAR ${upstreamMaxCreditSar.toLocaleString("en-US")}`,
    };
  }

  const netExposureWithoutRecoverySar = confirmedDownstreamSar;
  const netExposureIfRecoveredSar = Math.max(0, confirmedDownstreamSar - cfoRecoverySarMax);

  return {
    outageHours,
    uptimePct,
    upstreamContractId,
    upstreamCreditPct,
    upstreamMaxCreditSar,
    upstreamFormula,
    upstreamFormulaAr,
    readingState: reading.selectedReading,
    cfoRecoveryStatusLabel,
    cfoRecoverySarMin,
    cfoRecoverySarMax,
    downstreamRows,
    confirmedDownstreamSar,
    pendingDownstreamSar,
    netExposureIfRecoveredSar,
    netExposureWithoutRecoverySar,
    dependentRevenueSar,
    dependentCustomerCount: relevantLinks.filter((l) => l.status === "confirmed").length,
  };
}

export interface HonestRenewalSavings {
  annualUpliftSar: number;
  totalHikeAvoidedSar: number;
  lockInYearsPrevented: number;
  honestSummaryEn: string;
  honestSummaryAr: string;
}

export function computeHonestRenewalSavings(contract: Contract): HonestRenewalSavings {
  const annualUpliftSar = Math.round(contract.annualSar * (contract.autoRenewUpliftPct / 100));
  const years = Math.max(1, contract.autoRenewYears);
  const totalHikeAvoidedSar = annualUpliftSar * years;
  return {
    annualUpliftSar,
    totalHikeAvoidedSar,
    lockInYearsPrevented: years,
    honestSummaryEn: `SAR ${totalHikeAvoidedSar.toLocaleString("en-US")} price-hike avoided + ${years}-year lock-in prevented`,
    honestSummaryAr: `تجنّب زيادة سعرية بقيمة ${totalHikeAvoidedSar.toLocaleString("en-US")} ر.س ومنع التجديد التلقائي لمدة ${years} سنوات`,
  };
}
