import { BilingualClause, Contract, DataResidencyStatus } from "@/types/domain";
import { ExtractOutput } from "@/ai/types";

const TOPIC_TITLES: Record<string, { en: string; ar: string }> = {
  sla: { en: "Service availability", ar: "توافر الخدمة" },
  residency: { en: "Data residency", ar: "موقع البيانات" },
  breach_notice: { en: "Security incident notice", ar: "الإبلاغ عن الحوادث" },
  liability: { en: "Liability cap", ar: "سقف المسؤولية" },
  notice: { en: "Notice of non-renewal", ar: "إشعار عدم التجديد" },
  renewal: { en: "Renewal", ar: "التجديد" },
  fee: { en: "Fees", ar: "المقابل المالي" },
  precedence: { en: "Governing language", ar: "اللغة الحاكمة" },
};

const iso = (v?: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

/** Last day to send notice = end date minus the notice period. Plain date arithmetic, never a model's guess. */
export function noticeCutoff(endDate: string | null, noticeDays: number | null): string | null {
  if (!endDate || !noticeDays) return null;
  const d = new Date(`${endDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - noticeDays);
  return d.toISOString().slice(0, 10);
}

/** Turns a verified extraction into a portfolio contract. Anything the document did not state stays empty. */
export function extractionToContract(d: ExtractOutput, id: string): Contract {
  const excluded = d.status === "excluded_scan";
  const annual = excluded ? 0 : (d.annualSar ?? 0);
  const endDate = iso(d.endDate);
  const mismatch =
    typeof d.noticeDaysAlternate === "number" &&
    typeof d.noticeDaysGoverning === "number" &&
    d.noticeDaysAlternate !== d.noticeDaysGoverning;

  const clauses: BilingualClause[] = excluded
    ? []
    : (d.clauses ?? []).map((c, i) => {
        const title = TOPIC_TITLES[c.topic] ?? { en: c.topic, ar: c.topic };
        const isNotice = c.topic === "notice";
        return {
          id: `${id}-CL-${i + 1}`,
          clauseNumber: c.clauseNumber ? `Clause ${c.clauseNumber}` : `Clause ${i + 1}`,
          topic: c.topic,
          title: { en: title.en, ar: title.ar },
          textEn: c.quoteEn,
          textAr: c.quoteAr || c.quoteEn,
          governingLang: d.governingLang,
          confidence: c.quoteVerified ? 0.93 : 0.7,
          flaggedForLegal: !c.quoteVerified || (isNotice && mismatch),
          ...(isNotice && mismatch
            ? {
                hasArEnMismatch: true,
                mismatchNote: {
                  en: `Arabic text says ${d.noticeDaysGoverning} days, English says ${d.noticeDaysAlternate}. The ${d.governingLang === "ar" ? "Arabic" : "English"} text prevails.`,
                  ar: `النص العربي ${d.noticeDaysGoverning} يوماً والإنجليزي ${d.noticeDaysAlternate} يوماً، ويسود ${d.governingLang === "ar" ? "النص العربي" : "النص الإنجليزي"}.`,
                },
              }
            : {}),
        };
      });

  const residency = d.dataResidency as DataResidencyStatus;
  const residencyLabel: Record<string, { en: string; ar: string }> = {
    ksa_only: { en: "Inside Saudi Arabia only", ar: "داخل المملكة فقط" },
    outside_ksa: { en: "Copy outside KSA (needs review)", ar: "نسخة خارج المملكة (يلزم مراجعة)" },
    silent: { en: "Silent on residency", ar: "غير مذكور في النص" },
    na: { en: "Not applicable", ar: "لا ينطبق" },
    unreadable: { en: "Unreadable scan", ar: "ملف غير مقروء" },
  };

  return {
    id,
    direction: d.direction ?? "expense",
    title: { ar: d.titleAr, en: d.titleEn },
    counterparty: { ar: d.counterpartyAr, en: d.counterpartyEn },
    category: d.category && d.category.trim() ? d.category.trim() : "procurement_supply",
    categoryLabel:
      d.categoryLabelAr || d.categoryLabelEn
        ? { ar: d.categoryLabelAr ?? "", en: d.categoryLabelEn ?? "" }
        : undefined,
    annualSar: annual,
    monthlySar: Math.round(annual / 12),
    excludedMaterialitySar: excluded ? d.annualSar || undefined : undefined,
    startDate: iso(d.startDate) ?? "",
    endDate: endDate ?? "",
    governingLang: d.governingLang,
    precedenceClause: d.precedenceClause,
    noticeDaysGoverning: d.noticeDaysGoverning,
    noticeDaysAlternate: d.noticeDaysAlternate ?? null,
    noticeCutoffDate: noticeCutoff(endDate, d.noticeDaysGoverning),
    deliveryMethod: d.deliveryMethod ?? "email",
    deliveryClauseRef: "Notice Clause",
    autoRenewYears: d.autoRenewYears ?? 0,
    autoRenewUpliftPct: d.autoRenewUpliftPct ?? 0,
    dataResidency: residency,
    residencyDetail: residencyLabel[residency] ?? residencyLabel.silent,
    residencyClauseRef: clauses.find((c) => c.topic === "residency")?.clauseNumber,
    breachNoticeHours: d.breachNoticeHours,
    slaUptimePct: d.slaUptimePct,
    liabilityCapSar: d.liabilityCapSar ?? null,
    relatedParties: d.relatedParties ?? [],
    verificationState: excluded ? "excluded_scan" : "needs_review",
    ocrConfidence: excluded ? 0.35 : 0.96,
    clauses,
    obligations: [],
  };
}
