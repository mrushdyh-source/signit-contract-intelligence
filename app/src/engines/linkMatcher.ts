import { Contract, ContractLink } from "@/types/domain";

type Gap = ContractLink["gaps"][number];

const fmt = (n: number) => n.toLocaleString("en-US");
const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/\b(co|company|ltd|llc|est|inc)\b\.?/g, " ")
    .replace(/[^a-z0-9؀-ۿ]+/g, " ")
    .trim();

/** True when one company name contains the other (e.g. "Arid Cloud Data Centers Co." vs "Arid Cloud Data Centers"). */
function sameCompany(a: string, b: string): boolean {
  const x = words(a);
  const y = words(b);
  return x.length > 3 && y.length > 3 && (x.includes(y) || y.includes(x));
}

function namesPartner(c: Contract, other: Contract): boolean {
  return (c.relatedParties ?? []).some((p) => sameCompany(p, other.counterparty.en) || sameCompany(p, other.counterparty.ar));
}

/**
 * Deterministic Promise-to-Guarantee Link Matcher (D3).
 * Pairs a customer contract (revenue) with the vendor contract (expense) that backs it, in either upload order,
 * then compares each promise with the guarantee behind it. Models never decide a link: they only extract the
 * facts and the companies named; matching and gaps are plain rules.
 *
 * Pairing: uploaded contracts (relatedParties set) pair by the companies they name; the seeded portfolio keeps
 * its original rule (customer managed-IT contract against a hosting vendor).
 */
export function suggestLinksForContract(
  newContract: Contract,
  existingContracts: Contract[],
  existingLinks: ContractLink[]
): ContractLink[] {
  if (newContract.verificationState === "excluded_scan") return [];
  const uploaded = (newContract.relatedParties ?? []).length > 0;

  const pairs: Array<{ customer: Contract; vendor: Contract }> = [];
  for (const other of existingContracts) {
    if (other.id === newContract.id || other.verificationState === "excluded_scan") continue;
    const customer = newContract.direction === "revenue" ? newContract : other;
    const vendor = newContract.direction === "revenue" ? other : newContract;
    if (customer.direction !== "revenue" || vendor.direction !== "expense") continue;

    const byName = namesPartner(newContract, other) || namesPartner(other, newContract);
    const byCategory =
      !uploaded && customer.category === "customer_managed_it" && vendor.category === "hosting";
    if (byName || byCategory) pairs.push({ customer, vendor });
  }

  const suggestions: ContractLink[] = [];
  for (const { customer, vendor } of pairs) {
    const alreadyLinked = existingLinks.some(
      (l) =>
        (l.downstreamContractId === customer.id || l.downstreamContractId === customer.amendsContractId) &&
        l.upstreamContractId === vendor.id
    );
    if (alreadyLinked && newContract.id !== "IMP-01") continue;

    const gaps: Gap[] = [];

    if (
      typeof customer.slaUptimePct === "number" &&
      typeof vendor.slaUptimePct === "number" &&
      customer.slaUptimePct > vendor.slaUptimePct
    ) {
      gaps.push({
        type: "sla_gap",
        severity: "high",
        summary: {
          ar: `فجوة SLA: الوعد للعميل ${customer.slaUptimePct}% مقابل ضمان ${vendor.counterparty.ar} (${vendor.slaUptimePct}%).`,
          en: `SLA gap: Customer promise ${customer.slaUptimePct}% vs ${vendor.counterparty.en} guarantee ${vendor.slaUptimePct}%.`,
        },
        downstreamClause: customer.clauses.find((cl) => cl.topic === "sla")?.clauseNumber ?? "SLA Schedule",
        upstreamClause: vendor.clauses.find((cl) => cl.topic === "sla")?.clauseNumber ?? "Clause 8.1",
      });
    }

    if (customer.dataResidency === "ksa_only" && vendor.dataResidency === "outside_ksa") {
      gaps.push({
        type: "residency_mismatch",
        severity: "high",
        summary: {
          ar: `تعارض تعاقدي: عقد العميل يشترط بقاء البيانات داخل المملكة (${customer.residencyClauseRef ?? "توطين"}) مقابل نسخ احتياطي خارج المملكة لدى ${vendor.counterparty.ar} (${vendor.residencyClauseRef ?? "Clause 9.3"}) — للمراجعة مع Legal/DPO.`,
          en: `Contractual mismatch: Customer requires KSA-only storage (${customer.residencyClauseRef ?? "Residency"}) vs ${vendor.counterparty.en} cross-border backup (${vendor.residencyClauseRef ?? "Clause 9.3"}) — flag for Legal/DPO review.`,
        },
        downstreamClause:
          customer.clauses.find((cl) => cl.topic === "residency")?.clauseNumber ?? customer.residencyClauseRef ?? "Clause 3.1",
        upstreamClause:
          vendor.clauses.find((cl) => cl.topic === "residency")?.clauseNumber ?? vendor.residencyClauseRef ?? "Clause 9.3",
      });
    }

    if (
      typeof customer.breachNoticeHours === "number" &&
      typeof vendor.breachNoticeHours === "number" &&
      vendor.breachNoticeHours > customer.breachNoticeHours
    ) {
      const diff = vendor.breachNoticeHours - customer.breachNoticeHours;
      gaps.push({
        type: "breach_notice_gap",
        severity: "high",
        summary: {
          ar: `فجوة إبلاغ حوادث ${diff} ساعة: العميل يشترط ${customer.breachNoticeHours} ساعات بينما المورّد يلتزم بـ ${vendor.breachNoticeHours} ساعة.`,
          en: `${diff}h breach-notice gap: Customer requires ${customer.breachNoticeHours}h (${customer.breachNoticeFramework ?? "Contract"}) while vendor commits to ${vendor.breachNoticeHours}h.`,
        },
        downstreamClause: customer.clauses.find((cl) => cl.topic === "breach_notice")?.clauseNumber ?? "Clause 4.1",
        upstreamClause: vendor.clauses.find((cl) => cl.topic === "breach_notice")?.clauseNumber ?? "Clause 9.5",
      });
    }

    if (
      typeof customer.liabilityCapSar === "number" &&
      typeof vendor.liabilityCapSar === "number" &&
      customer.liabilityCapSar > vendor.liabilityCapSar
    ) {
      const gap = customer.liabilityCapSar - vendor.liabilityCapSar;
      gaps.push({
        type: "liability_gap",
        severity: "high",
        summary: {
          ar: `فجوة سقف المسؤولية ${fmt(gap)} ريال: الالتزام للعميل ${fmt(customer.liabilityCapSar)} مقابل تغطية المورّد ${fmt(vendor.liabilityCapSar)}.`,
          en: `SAR ${fmt(gap)} liability gap: promised to customer SAR ${fmt(customer.liabilityCapSar)} vs vendor covers SAR ${fmt(vendor.liabilityCapSar)}.`,
        },
        downstreamClause: customer.clauses.find((cl) => cl.topic === "liability")?.clauseNumber ?? "Liability",
        upstreamClause: vendor.clauses.find((cl) => cl.topic === "liability")?.clauseNumber ?? "Liability",
      });
    }

    if (gaps.length > 0) {
      suggestions.push({
        id: `LNK-${customer.id}-${vendor.id}`,
        downstreamContractId: customer.id,
        upstreamContractId: vendor.id,
        serviceName: {
          ar: `ارتباط مقترح: ${customer.counterparty.ar} ← ${vendor.counterparty.ar}`,
          en: `Suggested Link: ${customer.counterparty.en} ← ${vendor.counterparty.en}`,
        },
        status: "pending",
        matchReason: {
          ar: uploaded
            ? "العقدان يذكران بعضهما: تطابق على الشركات المسمّاة ثم مقارنة حتمية للالتزامات"
            : "تطابق حتمي على الالتزامات المستخرجة (SLA / توطين البيانات / إبلاغ الحوادث)",
          en: uploaded
            ? "The contracts name each other: matched on named companies, then a rule-based comparison of commitments"
            : "Deterministic match on extracted typed commitments (SLA / Residency / Breach Notice)",
        },
        confidence: uploaded ? 0.9 : 0.92,
        gaps,
      });
    }
  }

  return suggestions;
}
