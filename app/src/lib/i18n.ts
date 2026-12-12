import { Locale, PersonaId } from "@/types/domain";

export const PERSONAS: Record<
  PersonaId,
  {
    id: PersonaId;
    nameEn: string;
    nameAr: string;
    roleEn: string;
    roleAr: string;
    email: string;
    monogram: string;
    defaultView: "overview" | "portfolio" | "handover" | "clauses";
    focusEn: string;
    focusAr: string;
  }
> = {
  noura: {
    id: "noura",
    nameEn: "Noura Al-Qahtani",
    nameAr: "نورة القحطاني",
    roleEn: "General Legal Counsel",
    roleAr: "المستشارة القانونية العامة",
    email: "noura.qahtani@sawari.sa",
    monogram: "NQ",
    defaultView: "overview",
    focusEn: "Verify day-0 contracts, clause precedence, and vendor gaps",
    focusAr: "مراجعة العقود الجديدة، تعارض البنود، وفجوات الموردين",
  },
  khalid: {
    id: "khalid",
    nameEn: "Khalid Al-Harbi",
    nameAr: "خالد الحربي",
    roleEn: "Head of Procurement & Vendor Ops",
    roleAr: "مدير المشتريات وعلاقات الموردين",
    email: "khalid.harbi@sawari.sa",
    monogram: "KH",
    defaultView: "overview",
    focusEn: "Track notice deadlines and prepare non-renewal drafts",
    focusAr: "متابعة مواعيد الإشعار وتجهيز خطابات عدم التجديد",
  },
  faisal: {
    id: "faisal",
    nameEn: "Faisal Al-Otaibi",
    nameAr: "فيصل العتيبي",
    roleEn: "Chief Financial Officer (CFO)",
    roleAr: "المدير المالي التنفيذي",
    email: "faisal.otaibi@sawari.sa",
    monogram: "FO",
    defaultView: "overview",
    focusEn: "Monitor renewal lock-in exposure and outage recovery",
    focusAr: "متابعة التزامات التجديد التلقائي وتعويضات انقطاع الخدمة",
  },
};

export function t(locale: Locale, en: string, ar: string): string {
  return locale === "ar" ? ar : en;
}

export function formatSar(amount: number, locale: Locale = "en"): string {
  const num = amount.toLocaleString("en-US");
  return locale === "ar" ? `${num} ر.س` : `SAR ${num}`;
}

export function formatSarPerYear(amount: number, locale: Locale = "en"): string {
  const num = amount.toLocaleString("en-US");
  return locale === "ar" ? `${num} ر.س / سنة` : `SAR ${num}/yr`;
}
