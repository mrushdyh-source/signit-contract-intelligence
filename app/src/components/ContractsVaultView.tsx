"use client";

import { useState } from "react";
import { CheckCircle2, Clock, FileText, FolderPlus, Search, ShieldAlert } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Contract, TODAY_ISO } from "@/types/domain";
import { computeScrubberSnapshot } from "@/engines/timeScrubber";
import { t } from "@/lib/i18n";
import { formatCategory, formatClauseRef, formatVerificationState } from "@/lib/formatters";
import { SarAmount } from "./SarCurrency";

interface Props {
  onOpenClauseViewer: (contract: Contract, clauseNumber?: string) => void;
  onOpenImport: () => void;
  onOpenRescan: (contract: Contract) => void;
}

export function ContractsVaultView({ onOpenClauseViewer, onOpenImport, onOpenRescan }: Props) {
  const { locale, contracts, verifyContract } = useAppStore();
  const [filterTab, setFilterTab] = useState<"all" | "revenue" | "expense" | "needs_review" | "excluded_scan">("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = contracts.filter((c) => {
    if (filterTab === "revenue" && c.direction !== "revenue") return false;
    if (filterTab === "expense" && c.direction !== "expense") return false;
    if (filterTab === "needs_review" && c.verificationState !== "needs_review") return false;
    if (filterTab === "excluded_scan" && c.verificationState !== "excluded_scan") return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const hay = `${c.id} ${c.title.en} ${c.title.ar} ${c.counterparty.en} ${c.counterparty.ar} ${formatCategory(c.category, "en", c.categoryLabel)} ${formatCategory(c.category, "ar", c.categoryLabel)}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  const readableSar = computeScrubberSnapshot(contracts, 0, TODAY_ISO).readablePortfolioSar; // same figure as Renewals
  const reviewCount = contracts.filter((c) => c.verificationState === "needs_review").length;
  const excludedCount = contracts.filter((c) => c.verificationState === "excluded_scan").length;

  const tabs: Array<{ id: typeof filterTab; en: string; ar: string; count: number }> = [
    { id: "all", en: "All", ar: "الكل", count: contracts.length },
    { id: "revenue", en: "Customers", ar: "العملاء", count: contracts.filter((c) => c.direction === "revenue").length },
    { id: "expense", en: "Vendors", ar: "الموردون", count: contracts.filter((c) => c.direction === "expense").length },
    { id: "needs_review", en: "Needs Review", ar: "بانتظار المراجعة", count: contracts.filter((c) => c.verificationState === "needs_review").length },
    { id: "excluded_scan", en: "Excluded", ar: "غير واضح", count: contracts.filter((c) => c.verificationState === "excluded_scan").length },
  ];

  return (
    <div className="space-y-6" data-testid="view-contracts-vault">
      {/* One sentence: what is in the vault, and what still needs a person */}
      <section className="lp-rise">
        <h2 className="today-h text-[clamp(1.6rem,2.8vw,2.4rem)]" style={{ color: "var(--ink)" }}>
          {t(locale, `${contracts.length} signed contracts, `, `${contracts.length} عقداً موقّعاً، `)}
          <span className="inline-block whitespace-nowrap" style={{ color: "var(--teal)" }}>
            <SarAmount amount={readableSar} locale={locale} />
          </span>
          {t(locale, " a year", " سنوياً")}
        </h2>
        <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-base" style={{ color: "var(--ink-muted)" }}>
          {reviewCount > 0 && (
            <button type="button" onClick={() => setFilterTab("needs_review")} className="hover:underline" style={{ color: "var(--caution)" }}>
              {t(locale, `${reviewCount} still need Legal to confirm what the AI read`, `${reviewCount} بانتظار تأكيد الإدارة القانونية لما قرأه الذكاء الاصطناعي`)}
            </button>
          )}
          {excludedCount > 0 && (
            <button type="button" onClick={() => setFilterTab("excluded_scan")} className="hover:underline" style={{ color: "var(--risk)" }}>
              {t(locale, `${excludedCount} scan cannot be read, so it is left out of totals`, `${excludedCount} ملف غير مقروء، لذلك هو خارج المجاميع`)}
            </button>
          )}
          {reviewCount === 0 && excludedCount === 0 && <span>{t(locale, "Every contract is confirmed.", "كل العقود مؤكدة.")}</span>}
        </p>
      </section>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg border p-1 text-xs"
          style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline-strong)" }}
        >
          {tabs.map((tb) => {
            const active = filterTab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setFilterTab(tb.id)}
                className="flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium"
                style={{
                  backgroundColor: active ? "var(--teal)" : "transparent",
                  color: active ? "#FFFFFF" : "var(--ink-muted)",
                }}
              >
                <span>{t(locale, tb.en, tb.ar)}</span>
                <span dir="ltr" className="font-mono-num text-[11.5px] opacity-75">
                  {tb.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs"
            style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline-strong)" }}
          >
            <Search size={14} strokeWidth={1.6} style={{ color: "var(--ink-subtle)" }} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t(locale, "Search counterparty or category...", "ابحث باسم الجهة أو التصنيف...")}
              className="w-52 bg-transparent outline-none"
            />
          </div>
          <button
            type="button"
            onClick={onOpenImport}
            className="flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: "var(--teal)" }}
          >
            <FolderPlus size={14} strokeWidth={1.6} />
            {t(locale, "Import Contract", "إضافة عقد")}
          </button>
        </div>
      </div>

      {/* Clean Contracts Repository Table */}
      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead style={{ backgroundColor: "var(--ground)", color: "var(--ink-muted)" }}>
              <tr className="border-b">
                <th className="px-6 py-3 text-start font-semibold">{t(locale, "Counterparty & Agreement", "الطرف المتعاقد والعقد")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t(locale, "Annual Value", "القيمة السنوية")}</th>
                <th className="whitespace-nowrap px-4 py-3 text-start font-semibold">{t(locale, "Governing / Residency", "النص الحاكم وموقع البيانات")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t(locale, "Notice Cutoff", "آخر موعد للإشعار")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t(locale, "Status", "الحالة")}</th>
                <th className="px-6 py-3 text-end font-semibold">{t(locale, "Open", "الإجراء")}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((c) => {
                const hasMismatch = c.clauses.some((cl) => cl.hasArEnMismatch);
                const residencyText =
                  c.dataResidency === "outside_ksa"
                    ? t(locale, "Outside KSA (Flag DPO)", "خارج المملكة (يلزم مراجعة)")
                    : c.dataResidency === "ksa_only"
                    ? t(locale, "KSA-Only", "داخل المملكة")
                    : c.dataResidency === "unreadable"
                    ? t(locale, "Unreadable scan", "ملف غير واضح")
                    : t(locale, "Not applicable", "لا ينطبق");

                return (
                  <tr
                    key={c.id}
                    onClick={() => onOpenClauseViewer(c, c.clauses[0]?.clauseNumber)}
                    className="cursor-pointer transition-colors hover:bg-[var(--row-hover)]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-semibold" style={{ color: "var(--ink)" }}>
                          {t(locale, c.counterparty.en, c.counterparty.ar)}
                        </span>
                        <span
                          className="whitespace-nowrap rounded px-2 py-0.5 text-[11.5px] font-medium"
                          style={{
                            backgroundColor: c.direction === "revenue" ? "var(--accent-tint)" : "var(--surface)",
                            color: c.direction === "revenue" ? "var(--accent)" : "var(--ink-muted)",
                          }}
                        >
                          {c.direction === "revenue" ? t(locale, "Customer", "عميل") : t(locale, "Vendor", "مورّد")}
                        </span>
                        {c.amendsContractId && (
                          <span className="whitespace-nowrap rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                            {t(locale, `Amends ${c.amendsContractId}`, "ملحق تعديل")}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[12px]" style={{ color: "var(--ink-muted)" }}>
                        {formatCategory(c.category, locale, c.categoryLabel)} · {t(locale, c.title.en, c.title.ar)}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {c.verificationState === "excluded_scan" ? (
                        <div>
                          <div className="font-semibold" style={{ color: "var(--risk)" }}>
                            <SarAmount amount={c.excludedMaterialitySar ?? 0} locale={locale} />
                          </div>
                          <div className="text-[11.5px]" style={{ color: "var(--ink-subtle)" }}>
                            {t(locale, "Excluded from totals", "مستبعد من المجاميع")}
                          </div>
                        </div>
                      ) : (
                        <div className="font-semibold">
                          <SarAmount
                            amount={c.annualSar}
                            locale={locale}
                            prefix={c.amendsContractId && c.annualSar > 0 ? "+" : undefined}
                          />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="whitespace-nowrap font-medium">
                        {c.governingLang === "unreadable"
                          ? t(locale, "Unreadable OCR", "ملف غير واضح")
                          : `${c.governingLang === "ar" ? t(locale, "Arabic", "العربي") : t(locale, "English", "الإنجليزي")} (${formatClauseRef(c.precedenceClause, locale)})`}
                        {hasMismatch && (
                          <span className="block font-semibold" style={{ color: "var(--risk)" }}>
                            {t(locale, "Mismatch", "اختلاف لغوي")}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[12px]" style={{ color: c.dataResidency === "outside_ksa" ? "var(--risk)" : "var(--ink-muted)" }}>
                        {residencyText}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <div dir="ltr" className="font-mono-num inline-block font-medium">
                        {c.noticeCutoffDate ?? "—"}
                      </div>
                      {c.noticeCutoffHijri && (
                        <div dir="ltr" className="font-mono-num text-[11.5px]" style={{ color: "var(--caution)" }}>
                          {c.noticeCutoffHijri}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      {c.verificationState === "verified" ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap font-medium" style={{ color: "var(--verified)" }}>
                          <CheckCircle2 size={13} strokeWidth={1.7} />
                          {formatVerificationState(c.verificationState, locale)}
                        </span>
                      ) : c.verificationState === "needs_review" ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap font-medium" style={{ color: "var(--caution)" }}>
                          <Clock size={13} strokeWidth={1.7} />
                          {formatVerificationState(c.verificationState, locale)}
                        </span>
                      ) : (
                        <div>
                          <span className="inline-flex items-center gap-1 whitespace-nowrap font-medium" style={{ color: "var(--risk)" }}>
                            <ShieldAlert size={13} strokeWidth={1.7} />
                            {formatVerificationState(c.verificationState, locale)}
                          </span>
                          {c.reScanRequestedTo?.status && (
                            <div
                              className="mt-0.5 text-[11.5px] font-medium"
                              style={{
                                color:
                                  c.reScanRequestedTo.status === "in_progress"
                                    ? "var(--accent)"
                                    : c.reScanRequestedTo.status === "unavailable"
                                    ? "var(--risk)"
                                    : "var(--caution)",
                              }}
                            >
                              {c.reScanRequestedTo.status === "in_progress"
                                ? t(locale, `Sourcing copy · ${c.reScanRequestedTo.name}`, `جارٍ تجهيز النسخة · ${c.reScanRequestedTo.name}`)
                                : c.reScanRequestedTo.status === "unavailable"
                                ? t(locale, `Unavailable · Escalated to Legal`, `غير متوفرة · مرفوعة للقانونية`)
                                : t(locale, `Awaiting reply · ${c.reScanRequestedTo.name}`, `بانتظار رد البريد · ${c.reScanRequestedTo.name}`)}
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-end" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {c.verificationState === "needs_review" && (
                          <button
                            type="button"
                            onClick={() => verifyContract(c.id)}
                            className="whitespace-nowrap rounded-md border px-2.5 py-1 text-[12px] font-semibold hover:bg-[var(--verified-tint)]"
                            style={{ borderColor: "var(--verified-border)", color: "var(--verified)" }}
                          >
                            {t(locale, "Confirm Data", "تأكيد البيانات")}
                          </button>
                        )}
                        {c.verificationState === "excluded_scan" && (
                          <button
                            type="button"
                            data-testid={`vault-rescan-${c.id}`}
                            onClick={() => onOpenRescan(c)}
                            className="whitespace-nowrap rounded-md border px-2.5 py-1 text-[12px] font-semibold transition-colors"
                            style={
                              c.reScanRequested
                                ? {
                                    borderColor: "var(--caution-border)",
                                    backgroundColor: "var(--caution-tint)",
                                    color: "var(--caution)",
                                  }
                                : {
                                    borderColor: "var(--risk-border)",
                                    backgroundColor: "var(--risk-tint)",
                                    color: "var(--risk)",
                                  }
                            }
                          >
                            {c.reScanRequestedTo?.status === "in_progress"
                              ? t(locale, "In Progress · Replace Copy", "جارٍ التجهيز · استبدال النسخة")
                              : c.reScanRequestedTo?.status === "unavailable"
                              ? t(locale, "Escalated · Replace Copy", "مرفوعة للقانونية · استبدال")
                              : c.reScanRequested
                              ? t(locale, "Requested · Replace Copy", "تم الطلب · استبدال النسخة")
                              : t(locale, "Request / Replace Scan", "طلب نسخة واضحة")}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenClauseViewer(c, c.clauses[0]?.clauseNumber)}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2.5 py-1 text-[12px] font-medium hover:bg-[var(--ground)]"
                          style={{ borderColor: "var(--hairline-strong)" }}
                        >
                          <FileText size={12} strokeWidth={1.6} />
                          {t(locale, "Clauses", "البنود")}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
