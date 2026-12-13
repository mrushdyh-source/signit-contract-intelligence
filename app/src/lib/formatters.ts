import { AuditEvent, BilingualText, ContractCategory, Locale, MajedTask, VerificationState } from "@/types/domain";

const CATEGORY_LABELS: Record<string, { en: string; ar: string }> = {
  hosting: { en: "Cloud Hosting", ar: "استضافة سحابية" },
  customer_managed_it: { en: "Managed IT", ar: "خدمات تقنية مدارة" },
  cloud_saas: { en: "Cloud SaaS", ar: "برمجيات سحابية" },
  cybersecurity: { en: "Cybersecurity", ar: "أمن سيبراني" },
  lease: { en: "Commercial Lease", ar: "إيجار تجاري" },
  procurement_supply: { en: "Procurement Supply", ar: "توريد ومشتريات" },
  telecom: { en: "Telecom", ar: "اتصالات" },
  subcontractor: { en: "Subcontractor", ar: "مقاول باطن" },
  software_license: { en: "Software License", ar: "رخص برمجية" },
  insurance: { en: "Insurance", ar: "تأمين" },
  compliance_audit: { en: "Compliance Audit", ar: "تدقيق التزام" },
};

export function formatCategory(
  category: ContractCategory,
  locale: Locale,
  customLabel?: BilingualText
): string {
  if (customLabel) {
    const val = locale === "ar" ? customLabel.ar : customLabel.en;
    if (val && val.trim()) return val;
  }
  const entry = CATEGORY_LABELS[category];
  if (entry) return locale === "ar" ? entry.ar : entry.en;
  return category
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

const VERIFICATION_LABELS: Record<VerificationState, { en: string; ar: string }> = {
  verified: { en: "Verified", ar: "معتمد" },
  needs_review: { en: "Needs Review", ar: "بانتظار المراجعة القانونية" },
  excluded_scan: { en: "Unreadable Scan", ar: "ملف غير واضح" },
};

export function formatVerificationState(state: VerificationState, locale: Locale): string {
  const entry = VERIFICATION_LABELS[state];
  return locale === "ar" ? entry.ar : entry.en;
}

export function formatClauseRef(ref: string | undefined | null, locale: Locale): string {
  if (!ref) return locale === "ar" ? "البنود" : "clauses";
  if (locale !== "ar") return ref;
  return ref
    .replace(/^Statutory Arabic \(GTPL\)$/i, "النظام السعودي (المنافسات والمشتريات)")
    .replace(/^Unreadable$/i, "غير مقروء")
    .replace(/^Schedule B Cl\.\s*/i, "الملحق ب · البند ")
    .replace(/^Clause\s+/i, "البند ")
    .replace(/^Cl\.\s*/i, "البند ")
    .replace(/^Notice Clause$/i, "بند الإشعار");
}

const TASK_STATUS_LABELS: Record<MajedTask["status"], { en: string; ar: string }> = {
  pending: { en: "Waiting", ar: "بانتظار الرد" },
  on_it: { en: "In Progress", ar: "قيد التنفيذ" },
  done: { en: "Completed", ar: "تم الإنجاز" },
  reassigned: { en: "Reassigned", ar: "أُعيد توجيهها" },
  escalated: { en: "Escalated to Legal", ar: "رُفعت للإدارة القانونية" },
};

export function formatTaskStatus(status: MajedTask["status"], locale: Locale): string {
  const entry = TASK_STATUS_LABELS[status];
  return locale === "ar" ? entry.ar : entry.en;
}

export function formatAuditAction(action: string, locale: Locale): string {
  const map: Record<string, { en: string; ar: string }> = {
    PORTFOLIO_INDEXED: { en: "Portfolio Ready", ar: "جاهزية المحفظة" },
    SIGN_IN: { en: "Signed In", ar: "تسجيل الدخول" },
    CONTRACT_VERIFIED: { en: "Contract Verified", ar: "اعتماد عقد" },
    RESCAN_REQUESTED: { en: "Re-scan Requested", ar: "طلب نسخة واضحة" },
    RESCAN_IN_PROGRESS: { en: "Clean Copy In Progress", ar: "جارٍ تجهيز النسخة" },
    RESCAN_UNAVAILABLE: { en: "Clean Copy Escalated", ar: "رفع عدم توفر النسخة" },
    RESCAN_RESOLVED: { en: "Clean Copy Indexed", ar: "إدراج نسخة واضحة" },
    LINK_CONFIRMED: { en: "Dependency Confirmed", ar: "اعتماد ارتباط عقد" },
    LINK_REJECTED: { en: "Dependency Dismissed", ar: "استبعاد ارتباط" },
    READING_A_SELECTED: { en: "Legal Position Updated", ar: "تحديث التفسير القانوني" },
    READING_B_SELECTED: { en: "Legal Position Updated", ar: "تحديث التفسير القانوني" },
    PROTECTIVE_NOTICE_PACK_PREPARED: { en: "Notice Pack Prepared", ar: "تجهيز إشعار عدم التجديد" },
    CONTRACT_IMPORTED: { en: "Contract Imported", ar: "إضافة عقد جديد" },
    CONTRACT_ARCHIVED: { en: "Contract Archived", ar: "أرشفة عقد" },
    CONTRACT_RESTORED: { en: "Contract Restored", ar: "استعادة عقد" },
    CONTRACT_DELETED: { en: "Contract Deleted", ar: "حذف عقد نهائياً" },
    ACTION_CREATED: { en: "Action Created", ar: "إنشاء تكليف جديد" },
    ACTION_REMINDER_SENT: { en: "Follow-Up Sent", ar: "تذكير متابعة بالبريد" },
    OBLIGATION_DISPATCHED: { en: "Action Dispatched", ar: "إرسال تكليف بالبريد" },
  };
  if (action.startsWith("MAJED_TASK_")) {
    return locale === "ar" ? "تحديث حالة تكليف" : "Action Status Updated";
  }
  const hit = map[action];
  if (!hit) return action.replaceAll("_", " ");
  return locale === "ar" ? hit.ar : hit.en;
}

export function formatActorName(actor: AuditEvent["actor"], locale: Locale): string {
  const names: Record<AuditEvent["actor"], { en: string; ar: string }> = {
    noura: { en: "Noura Al-Qahtani", ar: "نورة القحطاني" },
    khalid: { en: "Khalid Al-Harbi", ar: "خالد الحربي" },
    faisal: { en: "Faisal Al-Otaibi", ar: "فيصل العتيبي" },
    majed: { en: "Majed Al-Saeed", ar: "ماجد السعيد" },
    system: { en: "System", ar: "النظام" },
  };
  const entry = names[actor];
  return locale === "ar" ? entry.ar : entry.en;
}

// ponytail: Arabic counted noun (1, 2, 3-10, 11+); enough for the counts this app shows.
export function arCount(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${n >= 3 && n <= 10 ? few : many}`;
}
