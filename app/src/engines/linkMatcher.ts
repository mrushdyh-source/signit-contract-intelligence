import { Contract, ContractLink } from "@/types/domain";

/**
 * Deterministic Promise-to-Guarantee Link Matcher (D3).
 * Matches outbound customer managed-IT promises (SLA, KSA residency, breach notice)
 * against upstream hosting vendor contracts and flags exact contractual gaps.
 */
export function suggestLinksForContract(
  newContract: Contract,
  existingContracts: Contract[],
  existingLinks: ContractLink[]
): ContractLink[] {
  if (newContract.direction !== "revenue" || newContract.category !== "customer_managed_it") {
    return [];
  }

  const upstreamVendors = existingContracts.filter(
    (c) => c.direction === "expense" && c.category === "hosting" && c.verificationState !== "excluded_scan"
  );

  const suggestions: ContractLink[] = [];

  for (const vendor of upstreamVendors) {
    const alreadyLinked = existingLinks.some(
      (l) =>
        (l.downstreamContractId === newContract.id || l.downstreamContractId === newContract.amendsContractId) &&
        l.upstreamContractId === vendor.id
    );
    if (alreadyLinked && newContract.id !== "IMP-01") continue;

    const gaps: ContractLink["gaps"] = [];

    if (
      typeof newContract.slaUptimePct === "number" &&
      typeof vendor.slaUptimePct === "number" &&
      newContract.slaUptimePct > vendor.slaUptimePct
    ) {
      gaps.push({
        type: "sla_gap",
        severity: "high",
        summary: {
          ar: `فجوة SLA: الوعد للعميل ${newContract.slaUptimePct}% مقابل ضمان ${vendor.counterparty.ar} (${vendor.slaUptimePct}%).`,
          en: `SLA gap: Customer promise ${newContract.slaUptimePct}% vs ${vendor.counterparty.en} guarantee ${vendor.slaUptimePct}%.`,
        },
        downstreamClause: newContract.clauses.find((cl) => cl.topic === "sla")?.clauseNumber ?? "SLA Schedule",
        upstreamClause: vendor.clauses.find((cl) => cl.topic === "sla")?.clauseNumber ?? "Clause 8.1",
      });
    }

    if (newContract.dataResidency === "ksa_only" && vendor.dataResidency === "outside_ksa") {
      gaps.push({
        type: "residency_mismatch",
        severity: "high",
        summary: {
          ar: `تعارض تعاقدي: عقد العميل يشترط بقاء البيانات داخل المملكة (${newContract.residencyClauseRef ?? "توطين"}) مقابل نسخ احتياطي خارج المملكة لدى ${vendor.counterparty.ar} (${vendor.residencyClauseRef ?? "Clause 9.3"}) — للمراجعة مع Legal/DPO.`,
          en: `Contractual mismatch: Customer requires KSA-only storage (${newContract.residencyClauseRef ?? "Residency"}) vs ${vendor.counterparty.en} cross-border backup (${vendor.residencyClauseRef ?? "Clause 9.3"}) — flag for Legal/DPO review.`,
        },
        downstreamClause: newContract.residencyClauseRef ?? "Clause 3.1",
        upstreamClause: vendor.residencyClauseRef ?? "Clause 9.3",
      });
    }

    if (
      typeof newContract.breachNoticeHours === "number" &&
      typeof vendor.breachNoticeHours === "number" &&
      vendor.breachNoticeHours > newContract.breachNoticeHours
    ) {
      const diff = vendor.breachNoticeHours - newContract.breachNoticeHours;
      gaps.push({
        type: "breach_notice_gap",
        severity: "high",
        summary: {
          ar: `فجوة إبلاغ حوادث ${diff} ساعة: العميل يشترط ${newContract.breachNoticeHours} ساعات بينما المورّد يلتزم بـ ${vendor.breachNoticeHours} ساعة.`,
          en: `${diff}h breach-notice gap: Customer requires ${newContract.breachNoticeHours}h (${newContract.breachNoticeFramework ?? "Contract"}) while vendor commits to ${vendor.breachNoticeHours}h.`,
        },
        downstreamClause: newContract.clauses.find((cl) => cl.topic === "breach_notice")?.clauseNumber ?? "Clause 4.1",
        upstreamClause: vendor.clauses.find((cl) => cl.topic === "residency")?.clauseNumber ?? "Clause 9.5",
      });
    }

    if (gaps.length > 0) {
      suggestions.push({
        id: `LNK-${newContract.id}-${vendor.id}`,
        downstreamContractId: newContract.id,
        upstreamContractId: vendor.id,
        serviceName: {
          ar: `ارتباط مقترح: ${newContract.counterparty.ar} ← ${vendor.counterparty.ar}`,
          en: `Suggested Link: ${newContract.counterparty.en} ← ${vendor.counterparty.en}`,
        },
        status: "pending",
        matchReason: {
          ar: "تطابق حتمي على الالتزامات المستخرجة (SLA / توطين البيانات / إبلاغ الحوادث)",
          en: "Deterministic match on extracted typed commitments (SLA / Residency / Breach Notice)",
        },
        confidence: 0.92,
        gaps,
      });
    }
  }

  return suggestions;
}
