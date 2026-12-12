"use client";

import { useState } from "react";
import { AlertTriangle, Check, CheckCircle2, ClipboardCheck, Copy, FileText, ShieldAlert, UserPlus, X } from "lucide-react";
import { Contract, ContractLink, Locale } from "@/types/domain";
import { useAppStore } from "@/store/useAppStore";
import { evaluateNoticeReadiness } from "@/engines/noticeReadiness";
import { t } from "@/lib/i18n";
import { formatClauseRef, formatTaskStatus } from "@/lib/formatters";
import type { ActionDraft } from "./CreateActionModal";
import { RichRiyalText, SarAmount } from "./SarCurrency";

interface Props {
  contract: Contract | null;
  allContracts: Contract[];
  links: ContractLink[];
  locale: Locale;
  alreadyPreparedAt?: string;
  onPrepareProtectiveNotice: (contractId: string) => void;
  onAssignDispatch?: (draft: ActionDraft) => void;
  onViewActions?: () => void;
  onClose: () => void;
}

export function NoticeReadinessDrawer({
  contract,
  allContracts,
  links,
  locale,
  alreadyPreparedAt,
  onPrepareProtectiveNotice,
  onAssignDispatch,
  onViewActions,
  onClose,
}: Props) {
  const { majedTasks } = useAppStore();
  const [showDraftPack, setShowDraftPack] = useState(Boolean(alreadyPreparedAt));
  const [copiedDraft, setCopiedDraft] = useState(false);

  if (!contract) return null;
  const report = evaluateNoticeReadiness(contract, allContracts, links);
  const alreadyPassed = report.daysLeft !== null && report.daysLeft < 0;
  const formatArYears = (n: number) => (n === 1 ? "سنة" : n === 2 ? "سنتين" : `${n} سنوات`);
  const existingAction = majedTasks.find((tk) => tk.contractId === contract.id && tk.kind === "renewal_notice");

  function handleAssignOwner() {
    if (!contract || !onAssignDispatch) return;
    onClose();
    onAssignDispatch({
      contractId: contract.id,
      clauseNumber: contract.deliveryClauseRef || contract.precedenceClause || "Notice",
      kind: "renewal_notice",
      titleEn: alreadyPassed
        ? `Send mutual renegotiation / exit request for ${contract.counterparty.en}`
        : `Dispatch non-renewal notice for ${contract.counterparty.en}`,
      titleAr: alreadyPassed
        ? `إرسال طلب إعادة تفاوض أو إنهاء رضائي لعقد ${contract.counterparty.ar}`
        : `إرسال إشعار عدم التجديد لعقد ${contract.counterparty.ar}`,
      bodyEn: `${report.deliveryWarning.en}${report.governingCutoffDate ? ` Cutoff date: ${report.governingCutoffDate}.` : ""}`,
      bodyAr: `${report.deliveryWarning.ar}${report.governingCutoffDate ? ` آخر موعد للإشعار: ${report.governingCutoffDate}.` : ""}`,
      amountSar: report.honestSavings.totalHikeAvoidedSar > 0 ? report.honestSavings.totalHikeAvoidedSar : contract.annualSar,
      dueDate: report.governingCutoffDate ?? undefined,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      style={{ backgroundColor: "rgba(11, 18, 32, 0.28)" }}
      data-testid="notice-readiness-drawer"
    >
      <div
        className="drawer-panel h-full w-full max-w-2xl overflow-y-auto border-s p-6"
        style={{
          backgroundColor: "var(--sheet)",
          borderColor: "var(--hairline-strong)",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--hairline)" }}>
          <div>
            <div className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
              {alreadyPassed
                ? t(locale, "Auto-Renewed · Exit & Renegotiation Options", "دخل التجديد التلقائي · خيارات الإنهاء وإعادة التفاوض")
                : t(locale, "Notice & Exit Readiness Gate", "مراجعة إشعار عدم التجديد والخروج")}
            </div>
            <h2 className="mt-1 text-lg font-semibold">
              {t(locale, contract.counterparty.en, contract.counterparty.ar)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notice drawer"
            className="rounded border p-1.5"
            style={{ borderColor: "var(--hairline-strong)" }}
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Governing Cutoff & Drift */}
        <div className="mt-5 grid grid-cols-3 divide-x rounded border" style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}>
          <div className="p-3">
            <div className="text-[11px]" style={{ color: "var(--ink-subtle)" }}>
              {t(locale, "Governing Cutoff", "آخر موعد للإشعار")}
            </div>
            <div dir="ltr" className="font-mono-num mt-1 inline-block text-base font-semibold" style={{ color: "var(--risk)" }}>
              {report.governingCutoffDate ?? t(locale, "N/A", "غير محدد")}
            </div>
            <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              {formatClauseRef(report.precedenceClause, locale)} (
              {report.governingLang === "ar"
                ? t(locale, "AR", "عربي")
                : report.governingLang === "en"
                ? t(locale, "EN", "إنجليزي")
                : t(locale, "N/A", "غير محدد")}
              )
            </div>
          </div>
          <div className="p-3">
            <div className="text-[11px]" style={{ color: "var(--ink-subtle)" }}>
              {alreadyPassed
                ? t(locale, "Window Status", "حالة المهلة")
                : t(locale, "Days Remaining", "المهلة المتبقية")}
            </div>
            <div
              className="font-mono-num mt-1 text-base font-semibold"
              style={{ color: alreadyPassed ? "var(--risk)" : "var(--ink)" }}
            >
              {report.daysLeft !== null
                ? alreadyPassed
                  ? t(locale, `${Math.abs(report.daysLeft)}d past cutoff`, `انتهت قبل ${Math.abs(report.daysLeft)} يوماً`)
                  : t(locale, `${report.daysLeft}d`, `متبقي ${report.daysLeft} يوماً`)
                : "—"}
            </div>
            {report.spreadsheetDriftDays && (
              <div className="text-[11px] font-medium" style={{ color: "var(--risk)" }}>
                {t(
                  locale,
                  `${report.spreadsheetDriftDays}d earlier than EN spreadsheet`,
                  `أبكر بـ ${report.spreadsheetDriftDays} يوماً من الجدول الإنجليزي`
                )}
              </div>
            )}
          </div>
          <div className="p-3">
            <div className="text-[11px]" style={{ color: "var(--ink-subtle)" }}>
              {t(locale, "Honest Renewal Impact", "الأثر المالي المتوقّع")}
            </div>
            <div className="mt-1 text-base font-semibold" style={{ color: "var(--verified)" }}>
              <SarAmount amount={report.honestSavings.totalHikeAvoidedSar} locale={locale} />
            </div>
            <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              {t(
                locale,
                `price-hike avoided + ${report.honestSavings.lockInYearsPrevented}y lock-in`,
                `تجنّب زيادة + منع التجديد لـ ${formatArYears(report.honestSavings.lockInYearsPrevented)}`
              )}
            </div>
          </div>
        </div>

        {/* Dependency Warning (NEVER Hard Locked!) */}
        {report.hasDependencyWarning && report.dependencyWarningCopy && (
          <div
            className="mt-4 rounded-lg border p-4"
            style={{
              backgroundColor: "var(--risk-tint)",
              borderColor: "var(--risk-border)",
            }}
          >
            <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--risk)" }}>
              <ShieldAlert size={16} strokeWidth={1.5} />
              {t(locale, "Downstream Customer Dependency Warning", "تنبيه: عقود عملاء تعتمد على هذا المورّد")}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--ink)" }}>
              <RichRiyalText text={t(locale, report.dependencyWarningCopy.en, report.dependencyWarningCopy.ar)} />
            </p>
            <div className="mt-3 divide-y rounded border bg-white text-xs" style={{ borderColor: "var(--hairline)" }}>
              {report.dependentCustomers.map((d) => (
                <div key={d.contractId} className="flex items-center justify-between px-3 py-2">
                  <span className="font-medium">{t(locale, d.counterpartyEn, d.counterpartyAr)}</span>
                  <span className="font-medium">
                    <SarAmount amount={d.annualSar} locale={locale} perYear />
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Delivery Method Warning (Softened Legal Copy) */}
        <div
          className="mt-4 rounded-lg border p-4 text-xs"
          style={{
            backgroundColor: "var(--caution-tint)",
            borderColor: "var(--caution-border)",
          }}
        >
          <div className="flex items-center gap-2 font-semibold" style={{ color: "var(--caution)" }}>
            <AlertTriangle size={15} strokeWidth={1.5} />
            {t(locale, "Delivery Method Compliance Check", "التحقق من وسيلة الإرسال النظامية")}
          </div>
          <p className="mt-1.5 leading-relaxed" style={{ color: "var(--ink)" }}>
            {t(locale, report.deliveryWarning.en, report.deliveryWarning.ar)}
          </p>
        </div>

        {/* Explicit Protective Override Action (No Hard Lock, No Signit e-Send) */}
        {alreadyPassed && (
          <div
            className="mt-4 rounded-lg border p-3.5 text-xs leading-relaxed"
            style={{ backgroundColor: "var(--risk-tint)", borderColor: "var(--risk-border)", color: "var(--ink)" }}
          >
            <div className="font-semibold" style={{ color: "var(--risk)" }}>
              {t(locale, "Standard Non-Renewal Window Closed", "انتهت مهلة إشعار عدم التجديد الاعتيادي")}
            </div>
            <p className="mt-1">
              {t(
                locale,
                "This contract has already entered automatic renewal. You cannot stop renewal unilaterally without mutual consent or a termination-for-cause review by Legal.",
                "دخل هذا العقد مرحلة التجديد التلقائي بالفعل. لا يمكن إيقاف التجديد بإشعار اعتيادي، ويلزم التنسيق مع الإدارة القانونية لطلب إعادة تفاوض أو إنهاء رضائي."
              )}
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: "var(--hairline)" }}>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="prepare-protective-notice-btn"
              onClick={() => {
                onPrepareProtectiveNotice(contract.id);
                setShowDraftPack(true);
              }}
              className="flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: alreadyPassed ? "var(--rail-bg)" : "var(--accent)" }}
            >
              <FileText size={14} strokeWidth={1.5} />
              {alreadyPassed
                ? t(locale, "Draft Mutual Renegotiation / Exit Request", "تجهيز مسودة طلب إعادة تفاوض / إنهاء رضائي")
                : t(
                    locale,
                    "Prepare Protective Non-Renewal Notice (Negotiating)",
                    "تجهيز إشعار عدم تجديد احترازي (أثناء التفاوض)"
                  )}
            </button>

            {existingAction ? (
              <button
                type="button"
                data-testid="notice-existing-action-btn"
                onClick={() => {
                  onClose();
                  onViewActions?.();
                }}
                className="inline-flex items-center gap-1.5 rounded border px-3 py-2 text-xs font-semibold hover:bg-[var(--ground)]"
                style={{
                  borderColor: "var(--verified-border)",
                  backgroundColor: "var(--verified-tint)",
                  color: "var(--verified)",
                }}
              >
                <ClipboardCheck size={13} strokeWidth={1.7} />
                <span>
                  {existingAction.assigneeName
                    ? t(
                        locale,
                        `Assigned to ${existingAction.assigneeName} · ${formatTaskStatus(existingAction.status, "en")}`,
                        `مُكلّف: ${existingAction.assigneeName} · ${formatTaskStatus(existingAction.status, "ar")}`
                      )
                    : t(
                        locale,
                        `In Actions Queue · ${formatTaskStatus(existingAction.status, "en")}`,
                        `في سجل التكليفات · ${formatTaskStatus(existingAction.status, "ar")}`
                      )}
                </span>
              </button>
            ) : (
              onAssignDispatch && (
                <button
                  type="button"
                  data-testid="notice-assign-dispatch-btn"
                  onClick={handleAssignOwner}
                  className="inline-flex items-center gap-1.5 rounded border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--ground)]"
                  style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
                >
                  <UserPlus size={13} strokeWidth={1.6} />
                  {t(locale, "Assign Owner to Send", "تكليف مسؤول بالإرسال")}
                </button>
              )
            )}
          </div>

          {alreadyPreparedAt && (
            <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "var(--verified)" }}>
              <CheckCircle2 size={14} strokeWidth={1.5} />
              {t(locale, "Draft Pack Ready for Legal Review", "مسودة الإشعار جاهزة لمراجعة الإدارة القانونية")}
            </span>
          )}
        </div>

        {/* Template-Filled Draft Pack (Stops Cleanly at Legal Handoff) */}
        {showDraftPack && (
          <div className="mt-4 rounded border p-4 text-xs" style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold" style={{ color: "var(--accent)" }}>
                {t(locale, report.draftNoticePack.subjectEn, report.draftNoticePack.subjectAr)}
              </div>
              <button
                type="button"
                onClick={() => {
                  const fullDraft = `${t(locale, report.draftNoticePack.subjectEn, report.draftNoticePack.subjectAr)}\n\n${t(locale, report.draftNoticePack.bodyEn, report.draftNoticePack.bodyAr)}`;
                  void navigator.clipboard?.writeText(fullDraft);
                  setCopiedDraft(true);
                  window.setTimeout(() => setCopiedDraft(false), 2500);
                }}
                className="inline-flex items-center gap-1 rounded border bg-white px-2.5 py-1 text-[11px] font-semibold hover:bg-[var(--ground)]"
                style={{ borderColor: "var(--hairline-strong)", color: copiedDraft ? "var(--verified)" : "var(--ink)" }}
              >
                {copiedDraft ? <Check size={12} strokeWidth={1.8} /> : <Copy size={12} strokeWidth={1.6} />}
                {copiedDraft ? t(locale, "Copied", "تم النسخ") : t(locale, "Copy Draft", "نسخ المسودة")}
              </button>
            </div>
            <pre className="mt-2 whitespace-pre-wrap font-sans leading-relaxed" style={{ color: "var(--ink)" }}>
              {t(locale, report.draftNoticePack.bodyEn, report.draftNoticePack.bodyAr)}
            </pre>
            <div className="mt-3 border-t pt-2 text-[11px]" style={{ borderColor: "var(--hairline)", color: "var(--ink-subtle)" }}>
              {t(locale, report.draftNoticePack.handoffDisclaimerEn, report.draftNoticePack.handoffDisclaimerAr)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
