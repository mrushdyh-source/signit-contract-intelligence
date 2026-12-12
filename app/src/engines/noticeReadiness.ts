import { Contract, ContractLink, TODAY_ISO } from "@/types/domain";
import { daysFromToday } from "./dateCalendar";
import { computeHonestRenewalSavings } from "./slaCredit";
import { formatClauseRef } from "@/lib/formatters";

export interface NoticeReadinessReport {
  contractId: string;
  governingLang: Contract["governingLang"];
  precedenceClause: string;
  governingNoticeDays: number | null;
  governingCutoffDate: string | null;
  daysLeft: number | null;
  hasArEnMismatch: boolean;
  spreadsheetDriftDays: number | null;
  deliveryMethod: Contract["deliveryMethod"];
  deliveryClauseRef: string;
  deliveryWarning: { ar: string; en: string };
  dependentCustomers: Array<{
    contractId: string;
    counterpartyAr: string;
    counterpartyEn: string;
    annualSar: number;
    linkStatus: ContractLink["status"];
  }>;
  dependentRevenueSar: number;
  hasDependencyWarning: boolean;
  dependencyWarningCopy: { ar: string; en: string } | null;
  canPrepareProtectiveNotice: true; // NEVER hard-locked (D1 rule)
  honestSavings: ReturnType<typeof computeHonestRenewalSavings>;
  draftNoticePack: {
    subjectEn: string;
    subjectAr: string;
    bodyEn: string;
    bodyAr: string;
    handoffDisclaimerEn: string;
    handoffDisclaimerAr: string;
  };
}

export function evaluateNoticeReadiness(
  contract: Contract,
  allContracts: Contract[],
  links: ContractLink[],
  todayIso: string = TODAY_ISO
): NoticeReadinessReport {
  const daysLeft = contract.noticeCutoffDate ? daysFromToday(contract.noticeCutoffDate, todayIso) : null;
  const hasArEnMismatch = Boolean(
    contract.noticeDaysAlternate &&
      contract.noticeDaysGoverning &&
      contract.noticeDaysAlternate !== contract.noticeDaysGoverning
  );
  const spreadsheetDriftDays =
    hasArEnMismatch && contract.noticeDaysGoverning && contract.noticeDaysAlternate
      ? Math.abs(contract.noticeDaysGoverning - contract.noticeDaysAlternate)
      : null;

  const depLinks = links.filter((l) => l.upstreamContractId === contract.id && l.status !== "rejected");
  const dependentCustomers = depLinks
    .map((l) => {
      const c = allContracts.find((x) => x.id === l.downstreamContractId);
      if (!c) return null;
      return {
        contractId: c.id,
        counterpartyAr: c.counterparty.ar,
        counterpartyEn: c.counterparty.en,
        annualSar: c.annualSar,
        linkStatus: l.status,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const dependentRevenueSar = dependentCustomers.reduce((s, d) => s + d.annualSar, 0);
  const hasDependencyWarning = dependentCustomers.length > 0;

  const dependencyWarningCopy = hasDependencyWarning
    ? {
        ar: `${dependentCustomers.length} عقود عملاء (بإيرادات ${dependentRevenueSar.toLocaleString("en-US")} ر.س / سنة) تعتمد على هذا المورّد — تفاوض ولا تقطع الخدمة. يمكنك تجهيز إشعار عدم تجديد احترازي لإيقاف التجديد التلقائي أثناء التفاوض.`,
        en: `${dependentCustomers.length} customer contracts (SAR ${dependentRevenueSar.toLocaleString("en-US")}/yr) depend on this vendor — negotiate, do not cut service. You may prepare a protective non-renewal notice to stop auto-renewal while negotiating.`,
      }
    : null;

  const isPhysicalRequired =
    contract.deliveryMethod === "registered_mail" || contract.deliveryMethod === "ejar_and_mail";

  const deliveryWarning = isPhysicalRequired
    ? {
        ar: `يشترط ${formatClauseRef(contract.deliveryClauseRef, "ar")} الإرسال بالبريد المسجّل أو عبر شركة شحن معتمدة. الاكتفاء بالبريد الإلكتروني قد يفتح باب الطعن في استيفاء الإشعار (المواد 53–55 من نظام الإثبات) — جهّز الإشعار الورقي وراجعه مع الإدارة القانونية.`,
        en: `${contract.deliveryClauseRef} requires registered mail/courier. Email notice risks being challenged as non-compliant (Saudi Law of Evidence Arts. 53–55 / ETL) — prepare physical notice and confirm with Legal.`,
      }
    : {
        ar: `يُجيز ${formatClauseRef(contract.deliveryClauseRef, "ar")} الإشعار عبر البريد الإلكتروني الرسمي — يُرجى مراجعة الإدارة القانونية قبل الإرسال.`,
        en: `${contract.deliveryClauseRef} permits official email notice — confirm recipient address with Legal before sending.`,
      };

  const honestSavings = computeHonestRenewalSavings(contract);

  return {
    contractId: contract.id,
    governingLang: contract.governingLang,
    precedenceClause: contract.precedenceClause,
    governingNoticeDays: contract.noticeDaysGoverning,
    governingCutoffDate: contract.noticeCutoffDate,
    daysLeft,
    hasArEnMismatch,
    spreadsheetDriftDays,
    deliveryMethod: contract.deliveryMethod,
    deliveryClauseRef: contract.deliveryClauseRef,
    deliveryWarning,
    dependentCustomers,
    dependentRevenueSar,
    hasDependencyWarning,
    dependencyWarningCopy,
    canPrepareProtectiveNotice: true,
    honestSavings,
    draftNoticePack: {
      subjectEn: `Protective Notice of Non-Renewal (Pending Commercial Negotiation) — ${contract.id}`,
      subjectAr: `إشعار احترازي بعدم التجديد التلقائي (لحين استكمال التفاوض التجاري) — ${contract.counterparty.ar}`,
      bodyEn: `Dear ${contract.counterparty.en},\n\nPursuant to ${contract.deliveryClauseRef} and ${contract.precedenceClause} (governing ${contract.governingLang.toUpperCase()} text, ${contract.noticeDaysGoverning ?? "N/A"}-day notice cutoff on ${contract.noticeCutoffDate ?? "N/A"}), Sawari Managed Services hereby delivers protective notice of non-renewal to prevent automatic ${contract.autoRenewYears}-year renewal (+${contract.autoRenewUpliftPct}% uplift) while both parties negotiate revised commercial and SLA terms.\n\nDelivery Method Required: ${contract.deliveryMethod.replaceAll("_", " ")}.`,
      bodyAr: `السادة / ${contract.counterparty.ar} المحترمين،\n\nإشارةً إلى ${formatClauseRef(contract.deliveryClauseRef, "ar")} وبند الأولوية (${formatClauseRef(contract.precedenceClause, "ar")})، تتقدم شركة سواري للخدمات المدارة بهذا الإشعار الاحترازي بعدم الرغبة في التجديد التلقائي لمدة ${contract.autoRenewYears} سنوات بزيادة ${contract.autoRenewUpliftPct}% قبل آخر موعد للإشعار (${contract.noticeCutoffDate ?? "غير محدد"})، وذلك لحين استكمال المفاوضات التجارية وتعديل شروط مستوى الخدمة.\n\nطريقة الإرسال المطلوبة: ${contract.deliveryMethod === "registered_mail" ? "بريد مسجّل / شركة شحن معتمدة" : "وفق بند الإشعار"}.`,
      handoffDisclaimerEn:
        "Stops cleanly at Legal handoff — draft pack generated from extracted contract terms for Legal review & physical dispatch. No e-signature send.",
      handoffDisclaimerAr:
        "تُسلَّم المسودة للإدارة القانونية للمراجعة والإرسال الرسمي عبر الجهة المعتمدة — لا يتم الإرسال للتوقيع الإلكتروني من هنا.",
    },
  };
}
