import { Contract, ContractLink, TODAY_ISO } from "@/types/domain";
import { formatCategory } from "@/lib/formatters";
import { daysBetweenIso } from "./dateCalendar";
import { computeHonestRenewalSavings } from "./slaCredit";

/**
 * Portfolio-driven risk discovery.
 * The risk lenses shown to the user are derived from the contracts that actually exist in the
 * portfolio — nothing is assumed about the company's industry.
 */
export type RiskLensId = "sla" | "residency" | "renewal" | "liability";

export interface RiskLens {
  id: RiskLensId;
  titleEn: string;
  titleAr: string;
  contractCount: number;
  exposureSar: number;
}

export interface LiabilityGap {
  linkId: string;
  customer: Contract;
  vendor: Contract;
  customerCapSar: number;
  vendorCapSar: number;
  uncoveredSar: number;
}

export interface RenewalRow {
  contract: Contract;
  daysLeft: number;
  hikeSar: number;
  upliftPct: number;
  years: number;
  hasMismatch: boolean;
  hasHijri: boolean;
}

export function getSlaVendors(contracts: Contract[], _links: ContractLink[] = []): Contract[] {
  return contracts.filter(
    (c) =>
      c.direction === "expense" &&
      c.verificationState !== "excluded_scan" &&
      Array.isArray(c.slaTiers) &&
      c.slaTiers.length > 0
  );
}

export function getResidencyContracts(contracts: Contract[]): Contract[] {
  return contracts.filter((c) => c.dataResidency === "ksa_only" || c.dataResidency === "outside_ksa");
}

export function getLiabilityContracts(contracts: Contract[]): Contract[] {
  return contracts.filter(
    (c) => c.verificationState !== "excluded_scan" && typeof c.liabilityCapSar === "number" && c.liabilityCapSar > 0
  );
}

export function computeLiabilityGaps(contracts: Contract[], links: ContractLink[]): LiabilityGap[] {
  const gaps: LiabilityGap[] = [];
  for (const l of links) {
    if (l.status === "rejected") continue;
    const customer = contracts.find((c) => c.id === l.downstreamContractId);
    const vendor = contracts.find((c) => c.id === l.upstreamContractId);
    if (!customer || !vendor) continue;
    if (typeof customer.liabilityCapSar !== "number" || typeof vendor.liabilityCapSar !== "number") continue;
    if (customer.liabilityCapSar > vendor.liabilityCapSar) {
      gaps.push({
        linkId: l.id,
        customer,
        vendor,
        customerCapSar: customer.liabilityCapSar,
        vendorCapSar: vendor.liabilityCapSar,
        uncoveredSar: customer.liabilityCapSar - vendor.liabilityCapSar,
      });
    }
  }
  return gaps.sort((a, b) => b.uncoveredSar - a.uncoveredSar);
}

export function computeRenewalRows(contracts: Contract[], todayIso: string = TODAY_ISO): RenewalRow[] {
  return contracts
    .filter((c) => c.verificationState !== "excluded_scan" && c.noticeCutoffDate)
    .map((c) => {
      const sav = computeHonestRenewalSavings(c);
      return {
        contract: c,
        daysLeft: daysBetweenIso(todayIso, c.noticeCutoffDate as string),
        hikeSar: c.autoRenewUpliftPct > 0 ? sav.totalHikeAvoidedSar : 0,
        upliftPct: c.autoRenewUpliftPct,
        years: Math.max(1, c.autoRenewYears),
        hasMismatch: c.clauses.some((cl) => Boolean(cl.hasArEnMismatch)),
        hasHijri: Boolean(c.noticeCutoffHijri),
      };
    })
    .filter((r) => r.daysLeft >= 0 && r.daysLeft <= 365)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function detectPortfolioRisks(contracts: Contract[], links: ContractLink[]): RiskLens[] {
  const readable = contracts.filter((c) => c.verificationState !== "excluded_scan");
  const lenses: RiskLens[] = [];

  const slaVendors = getSlaVendors(readable, links);
  if (slaVendors.length > 0) {
    const linkedIds = new Set(links.filter((l) => l.status !== "rejected").map((l) => l.downstreamContractId));
    lenses.push({
      id: "sla",
      titleEn: "Service Levels & Credits",
      titleAr: "مستوى الخدمة والتعويضات",
      contractCount: slaVendors.length + readable.filter((c) => linkedIds.has(c.id)).length,
      exposureSar: slaVendors.reduce((s, c) => s + c.annualSar, 0),
    });
  }

  const residency = getResidencyContracts(readable);
  if (residency.length > 0) {
    lenses.push({
      id: "residency",
      titleEn: "Data Residency & Compliance",
      titleAr: "موقع البيانات والامتثال",
      contractCount: residency.length,
      exposureSar: residency.filter((c) => c.dataResidency === "outside_ksa").reduce((s, c) => s + c.annualSar, 0),
    });
  }

  const renewal = computeRenewalRows(readable);
  if (renewal.length > 0) {
    lenses.push({
      id: "renewal",
      titleEn: "Renewal & Notice Risk",
      titleAr: "التجديد ومواعيد الإشعار",
      contractCount: renewal.length,
      exposureSar: renewal.reduce((s, r) => s + r.hikeSar, 0),
    });
  }

  const liability = getLiabilityContracts(readable);
  if (liability.length > 0) {
    lenses.push({
      id: "liability",
      titleEn: "Liability Caps & Gaps",
      titleAr: "سقوف المسؤولية والفجوات",
      contractCount: liability.length,
      exposureSar: computeLiabilityGaps(readable, links).reduce((s, g) => s + g.uncoveredSar, 0),
    });
  }

  return lenses;
}

export interface ScenarioSuggestion {
  en: string;
  ar: string;
}

/** Scenario chips are generated from what is really inside the portfolio (lenses + contract categories). */
export function suggestScenarios(contracts: Contract[], links: ContractLink[]): ScenarioSuggestion[] {
  const readable = contracts.filter((c) => c.verificationState !== "excluded_scan");
  const out: ScenarioSuggestion[] = [];
  const lensIds = new Set(detectPortfolioRisks(readable, links).map((l) => l.id));

  if (lensIds.has("sla")) {
    out.push({ en: "24-hour service outage & credit claims", ar: "انقطاع الخدمة لمدة 24 ساعة ومطالبات التعويض" });
  }
  if (readable.some((c) => c.dataResidency === "ksa_only")) {
    out.push({ en: "Data moved to servers outside KSA", ar: "نقل البيانات إلى خوادم خارج المملكة" });
  }
  if (readable.some((c) => typeof c.breachNoticeHours === "number")) {
    out.push({ en: "Security incident & breach notification deadlines", ar: "حادث أمني ومواعيد الإبلاغ عن الاختراق" });
  }
  if (lensIds.has("renewal")) {
    out.push({ en: "Missing a non-renewal notice deadline", ar: "فوات موعد إشعار عدم التجديد" });
  }
  if (lensIds.has("liability")) {
    out.push({ en: "Claim that exceeds the liability cap", ar: "مطالبة تتجاوز سقف المسؤولية" });
  }

  const seen = new Set<string>();
  for (const c of readable) {
    const key = String(c.category);
    if (seen.has(key)) continue;
    seen.add(key);
    const en = formatCategory(c.category, "en", c.categoryLabel);
    const ar = formatCategory(c.category, "ar", c.categoryLabel);
    out.push({ en: `Delay or default by a ${en} counterparty`, ar: `تأخر أو إخلال من طرف متعاقد في فئة ${ar}` });
    if (out.length >= 8) break;
  }

  return out.slice(0, 7);
}
