"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  FolderPlus,
  GitCompare,
  Scale,
  ShieldAlert,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { computeScrubberSnapshot } from "@/engines/timeScrubber";
import { computeOutageStressTest } from "@/engines/slaCredit";
import { evaluateNoticeReadiness } from "@/engines/noticeReadiness";
import { PERSONAS, formatSar, t } from "@/lib/i18n";
import { formatActorName, formatAuditAction } from "@/lib/formatters";
import { Contract, FilterChip, TODAY_ISO } from "@/types/domain";
import type { ActiveTab, HandoverSubTab } from "./WorkspaceShell";
import type { RenewalTableFilter } from "./PortfolioTimeView";
import { RichRiyalText, SarAmount, SarRange } from "./SarCurrency";
import { NoticeReadinessDrawer } from "./NoticeReadinessDrawer";
import type { ActionDraft } from "./CreateActionModal";

interface Props {
  onNavigate: (
    tab: ActiveTab,
    subTab?: HandoverSubTab,
    opts?: { portfolioFilter?: RenewalTableFilter; scrubDayOffset?: number }
  ) => void;
  onOpenClauseViewer: (contract: Contract, clauseNumber?: string) => void;
  onOpenImport: () => void;
  onOpenRescan: (contract: Contract) => void;
  onCreateAction?: (draft: ActionDraft) => void;
  onOpenClauseSearch: (opts?: { query?: string; chips?: FilterChip[]; runAi?: boolean }) => void;
}

export function OverviewView({
  onNavigate,
  onOpenClauseViewer,
  onOpenImport,
  onOpenRescan,
  onCreateAction,
  onOpenClauseSearch,
}: Props) {
  const {
    locale,
    activePersona,
    contracts,
    links,
    ambiguousReading,
    selectedOutageHours,
    auditLog,
    protectiveNoticesPrepared,
    decideLink,
    prepareProtectiveNotice,
  } = useAppStore();

  const [noticeContractId, setNoticeContractId] = useState<string | null>(null);
  const [boardExported, setBoardExported] = useState(false);

  const persona = PERSONAS[activePersona ?? "noura"];
  const snap0 = computeScrubberSnapshot(contracts, 0, TODAY_ISO);
  const snap45 = computeScrubberSnapshot(contracts, 45, TODAY_ISO);
  const stress = computeOutageStressTest(contracts, links, ambiguousReading, selectedOutageHours, "CNT-01");

  const wadiContract = contracts.find((c) => c.id === "CNT-01")!;
  const bankContract = contracts.find((c) => c.id === "CNT-02")!;
  const excludedScan = contracts.find((c) => c.id === "CNT-08");
  const bankLink = links.find((l) => l.id === "LNK-01");
  const pendingLinks = links.filter((l) => l.status === "pending");
  const mismatchCount = contracts.filter((c) => c.clauses.some((cl) => cl.hasArEnMismatch)).length;
  const noticeContract = noticeContractId ? contracts.find((c) => c.id === noticeContractId) ?? null : null;
  const wadiNoticeReport = evaluateNoticeReadiness(wadiContract, contracts, links);

  const firstNameEn = persona.nameEn.split(" ")[0];
  const firstNameAr = persona.nameAr.split(" ")[0];

  function handleBoardExport() {
    const readable = contracts.filter((c) => c.verificationState !== "excluded_scan");
    const verified = readable.filter((c) => c.verificationState === "verified");
    const excluded = contracts.filter((c) => c.verificationState === "excluded_scan");
    const lines = [
      `SAWARI MANAGED SERVICES — BOARD CONTRACT COVERAGE REPORT (2026-12-10 / 1 Rajab 1448 AH)`,
      `Readable: ${readable.length} of ${contracts.length} contracts (${formatSar(readable.reduce((s, c) => s + c.annualSar, 0))})`,
      `Verified by Legal: ${verified.length} of ${readable.length} readable contracts`,
      `Excluded Unreadable Scans: ${excluded.length} (${formatSar(excluded.reduce((s, c) => s + (c.excludedMaterialitySar ?? 0), 0))} materiality — excluded from totals)`,
      `Accounting Note: Contractual totals are not reconciled to ERP/AP ledger.`,
      ``,
      ...readable.map((c) => `${c.id} | ${c.counterparty.en} | ${formatSar(c.annualSar)} | ${c.verificationState} | Cutoff: ${c.noticeCutoffDate ?? "N/A"}`),
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sawari-board-coverage-2026-12-10.txt";
    a.click();
    URL.revokeObjectURL(url);
    setBoardExported(true);
  }

  // Reusable Activity Feed Card
  function renderActivityCard(maxItems: number, titleEn = "Recent Activity", titleAr = "آخر التحديثات") {
    return (
      <section className="surface-card flex flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h3 className="text-sm font-semibold">{t(locale, titleEn, titleAr)}</h3>
          <span className="font-mono-num text-[11px]" style={{ color: "var(--ink-subtle)" }}>
            {auditLog.length}
          </span>
        </div>
        <div className="divide-y overflow-y-auto px-5" style={{ maxHeight: "360px" }}>
          {auditLog.slice(0, maxItems).map((ev) => (
            <div key={ev.id} className="py-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: "var(--ink)" }}>
                  <CheckCircle2 size={12} strokeWidth={1.7} style={{ color: "var(--verified)" }} />
                  {formatAuditAction(ev.action, locale)}
                </span>
                <span className="text-[11px]" style={{ color: "var(--ink-subtle)" }}>
                  {formatActorName(ev.actor, locale)}
                </span>
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                <RichRiyalText text={locale === "ar" && ev.detailAr ? ev.detailAr : ev.detail} />
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8" data-testid="view-overview">
      <div data-testid={`dashboard-${persona.id}`} className="space-y-8">
        {/* ==================== DASHBOARD 1: NOURA (LEGAL COUNSEL) ==================== */}
        {persona.id === "noura" && (
          <>
            <section className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
                  {t(locale, `Welcome back, ${firstNameEn}`, `أهلاً بك، ${firstNameAr}`)}
                </h2>
                <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                  {t(
                    locale,
                    `${persona.roleEn} · Legal verification queue, bilingual precedence conflicts, and vendor link approvals.`,
                    `${persona.roleAr} · الاعتماد القانوني للعقود، حسم تعارض النصوص، واعتماد ارتباطات الموردين.`
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenImport}
                  className="flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: "var(--rail-bg)" }}
                >
                  <FolderPlus size={14} strokeWidth={1.6} />
                  {t(locale, "Import Contract", "إضافة عقد")}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("handover", "triage")}
                  className="rounded-md border px-4 py-2 text-xs font-semibold hover:bg-[var(--sheet)]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                >
                  {t(locale, `Legal Queue (${snap0.needsReviewCount})`, `قائمة المراجعة (${snap0.needsReviewCount})`)}
                </button>
              </div>
            </section>

            {/* 3 Clickable Legal KPI Cards (Deep-Linked with Context) */}
            <section className="surface-card grid grid-cols-1 divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
              <button
                type="button"
                data-testid="kpi-noura-review"
                onClick={() => onNavigate("handover", "triage")}
                className="group cursor-pointer p-6 text-start transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                  <span>{t(locale, "Contracts Awaiting Legal Sign-Off", "عقود بانتظار الاعتماد القانوني")}</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} className="opacity-45 transition-opacity group-hover:opacity-100 rtl:scale-x-[-1]" />
                </div>
                <div
                  className="font-mono-num mt-2 text-2xl font-semibold tracking-tight"
                  style={{ color: snap0.needsReviewCount > 0 ? "var(--caution)" : "var(--verified)" }}
                >
                  {locale === "ar"
                    ? snap0.needsReviewCount === 1
                      ? "عقد واحد"
                      : snap0.needsReviewCount === 2
                      ? "عقدان"
                      : `${snap0.needsReviewCount} عقود`
                    : `${snap0.needsReviewCount} contracts`}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs" style={{ color: "var(--ink-subtle)" }}>
                  {snap0.needsReviewCount > 0 ? (
                    <>
                      <SarAmount amount={snap0.uncertaintyBandSar} locale={locale} />
                      <span>{t(locale, "pending verification", "بانتظار الاعتماد القانوني")}</span>
                    </>
                  ) : (
                    <span>{t(locale, "All readable contracts verified", "جميع العقود المقروءة معتمدة")}</span>
                  )}
                </div>
              </button>

              <button
                type="button"
                data-testid="kpi-noura-links"
                onClick={() => onNavigate("handover", "dependencies")}
                className="group cursor-pointer p-6 text-start transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                  <span>{t(locale, "Vendor Dependency Gaps", "فجوات ارتباطات الموردين")}</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} className="opacity-45 transition-opacity group-hover:opacity-100 rtl:scale-x-[-1]" />
                </div>
                <div
                  className="mt-2 text-2xl font-semibold tracking-tight"
                  style={{ color: pendingLinks.length > 0 ? "var(--caution)" : "var(--risk)" }}
                >
                  {pendingLinks.length > 0
                    ? locale === "ar"
                      ? pendingLinks.length === 1
                        ? "ارتباط معلق"
                        : `${pendingLinks.length} ارتباطات معلقة`
                      : `${pendingLinks.length} pending link`
                    : t(locale, "3 active gaps", "3 فجوات نشطة")}
                </div>
                <div className="mt-1.5 text-xs" style={{ color: "var(--ink-subtle)" }}>
                  {t(locale, "Masraf Al-Rimal ↔ WadiGrid Hosting", "مصرف الرمال مع وادي جريد للاستضافة")}
                </div>
              </button>

              <button
                type="button"
                data-testid="kpi-noura-mismatch"
                onClick={() =>
                  onOpenClauseSearch({
                    query: t(
                      locale,
                      "Show contracts with Arabic vs English clause conflicts",
                      "اعرض العقود ذات الاختلاف بين النص العربي والإنجليزي"
                    ),
                    chips: [
                      {
                        id: "deep-mismatch",
                        field: "hasArEnMismatch",
                        operator: "eq",
                        value: true,
                        source: "preset",
                      },
                    ],
                  })
                }
                className="group cursor-pointer p-6 text-start transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                  <span>{t(locale, "Arabic vs. English Conflicts", "اختلافات النص العربي والإنجليزي")}</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} className="opacity-45 transition-opacity group-hover:opacity-100 rtl:scale-x-[-1]" />
                </div>
                <div className="font-mono-num mt-2 text-2xl font-semibold tracking-tight" style={{ color: "var(--risk)" }}>
                  {locale === "ar"
                    ? mismatchCount === 1
                      ? "عقد واحد"
                      : mismatchCount === 2
                      ? "عقدان"
                      : `${mismatchCount} عقود`
                    : `${mismatchCount} contracts`}
                </div>
                <div className="mt-1.5 text-xs" style={{ color: "var(--ink-subtle)" }}>
                  {t(locale, "WadiGrid & Al-Bayan — Arabic governs", "وادي جريد والبيان — النص العربي حاكم")}
                </div>
              </button>
            </section>

            {/* Legal Action Queue (8 cols) + Activity (4 cols) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="surface-card overflow-hidden lg:col-span-8">
                <div className="flex items-center justify-between border-b px-6 py-4">
                  <h3 className="text-sm font-semibold">
                    {t(locale, "Legal Decisions Requiring Sign-Off", "قرارات قانونية تتطلب اعتمادك اليوم")}
                  </h3>
                  <span className="text-xs" style={{ color: "var(--ink-subtle)" }}>
                    {t(locale, "Exclusive Legal sign-off", "صلاحيات الإدارة القانونية")}
                  </span>
                </div>

                <div className="divide-y">
                  {/* Legal Task 1: Confirm Masraf Al-Rimal Dependency Link directly */}
                  <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 hover:bg-[var(--row-hover)]">
                    <div className="flex items-start gap-3.5">
                      <GitCompare
                        size={17}
                        strokeWidth={1.6}
                        className="mt-0.5 shrink-0"
                        style={{ color: pendingLinks.length > 0 ? "var(--caution)" : "var(--verified)" }}
                      />
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                          {bankLink?.status === "pending"
                            ? t(locale, "Approve Masraf Al-Rimal ↔ WadiGrid dependency link", "اعتماد ارتباط عقد مصرف الرمال بوادي جريد")
                            : t(locale, "Masraf Al-Rimal dependency confirmed (3 gaps surfaced)", "تم اعتماد ارتباط مصرف الرمال — 3 فجوات للمعالجة")}
                        </div>
                        <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                          {t(
                            locale,
                            "Surfaces 99.9% vs 99.5% SLA gap, KSA-only vs Bahrain DR mismatch, and 4h SAMA vs 48h breach notice.",
                            "يكشف فجوة التوافر 99.9% مقابل 99.5%، النسخ في البحرين، وفارق مهلة الإبلاغ (4 ساعات مقابل 48 ساعة)."
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {bankLink?.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => decideLink("LNK-01", "confirmed")}
                          className="rounded-md px-3.5 py-2 text-xs font-semibold text-white"
                          style={{ backgroundColor: "var(--verified)" }}
                        >
                          {t(locale, "Confirm Link", "اعتماد الارتباط")}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onNavigate("handover", "dependencies")}
                        className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--ground)]"
                        style={{ borderColor: "var(--hairline-strong)" }}
                      >
                        {t(locale, "Review Gaps", "عرض تفاصيل الفجوات")}
                        <ArrowRight size={13} className="rtl:scale-x-[-1]" />
                      </button>
                    </div>
                  </div>

                  {/* Legal Task 2: Clause 11.4 Legal Position */}
                  <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 hover:bg-[var(--row-hover)]">
                    <div className="flex items-start gap-3.5">
                      <Scale size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                          {t(
                            locale,
                            `Clause 11.4 Force Majeure Position (${ambiguousReading.selectedReading === "undecided" ? "Undecided" : `Reading ${ambiguousReading.selectedReading}`})`,
                            `حسم التفسير القانوني للبند 11.4 (${
                              ambiguousReading.selectedReading === "undecided"
                                ? "لم يُحسم بعد"
                                : ambiguousReading.selectedReading === "A"
                                ? "التفسير الأول"
                                : "التفسير الثاني"
                            })`
                          )}
                        </div>
                        <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                          <RichRiyalText text={t(locale, stress.cfoRecoveryStatusLabel.en, stress.cfoRecoveryStatusLabel.ar)} />
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenClauseViewer(wadiContract, "Clause 11.4")}
                        className="text-xs font-semibold underline"
                        style={{ color: "var(--accent)" }}
                      >
                        {t(locale, "Read Clause 11.4", "مراجعة البند")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate("handover", "outage")}
                        className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--ground)]"
                        style={{ borderColor: "var(--hairline-strong)" }}
                      >
                        {t(locale, "Set Position", "حسم الموقف")}
                        <ArrowRight size={13} className="rtl:scale-x-[-1]" />
                      </button>
                    </div>
                  </div>

                  {/* Legal Task 3: Review Flagged Clauses Queue */}
                  <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 hover:bg-[var(--row-hover)]">
                    <div className="flex items-start gap-3.5">
                      <FileCheck size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" style={{ color: "var(--verified)" }} />
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                          {t(
                            locale,
                            `Confirm AI-extracted data on ${snap0.needsReviewCount} signed contracts`,
                            `تأكيد صحة البيانات المستخرجة في ${snap0.needsReviewCount} عقود موقّعة`
                          )}
                        </div>
                        <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                          {t(
                            locale,
                            "Confirming extracted dates and terms moves these signed contracts into verified CFO totals immediately.",
                            "التأكد من صحة التواريخ والبنود المستخرجة ينقل هذه العقود الموقّعة فوراً إلى الأرقام المؤكدة لدى المدير المالي."
                          )}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate("handover", "triage")}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--ground)]"
                      style={{ borderColor: "var(--hairline-strong)" }}
                    >
                      {t(locale, "Open Review Queue", "فتح قائمة المراجعة")}
                      <ArrowRight size={13} className="rtl:scale-x-[-1]" />
                    </button>
                  </div>
                </div>
              </section>

              <div className="lg:col-span-4">{renderActivityCard(6)}</div>
            </div>
          </>
        )}

        {/* ==================== DASHBOARD 2: KHALID (PROCUREMENT & VENDOR OPS) ==================== */}
        {persona.id === "khalid" && (
          <>
            <section className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
                  {t(locale, `Welcome back, ${firstNameEn}`, `أهلاً بك، ${firstNameAr}`)}
                </h2>
                <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                  {t(
                    locale,
                    `${persona.roleEn} · Notice deadlines, non-renewal preparation, vendor concentration, and subcontractor compliance.`,
                    `${persona.roleAr} · مواعيد الإشعار، تجهيز خطابات عدم التجديد، مخاطر التركز، وامتثال مقاولي الباطن.`
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setNoticeContractId("CNT-01")}
                  className="flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: protectiveNoticesPrepared["CNT-01"] ? "var(--verified)" : "var(--rail-bg)" }}
                >
                  <Clock size={14} strokeWidth={1.6} />
                  {protectiveNoticesPrepared["CNT-01"]
                    ? t(locale, "WadiGrid Notice Ready", "مسودة وادي جريد جاهزة")
                    : t(locale, "Prepare WadiGrid Notice", "تجهيز إشعار وادي جريد")}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("portfolio")}
                  className="rounded-md border px-4 py-2 text-xs font-semibold hover:bg-[var(--sheet)]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                >
                  {t(locale, "Renewal Timeline", "مواعيد التجديد")}
                </button>
              </div>
            </section>

            {/* 3 Clickable Procurement KPI Cards (Deep-Linked with Context) */}
            <section className="surface-card grid grid-cols-1 divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
              <button
                type="button"
                data-testid="kpi-khalid-deadlines"
                onClick={() => onNavigate("portfolio", undefined, { portfolioFilter: "actionable" })}
                className="group cursor-pointer p-6 text-start transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                  <span>{t(locale, "Nearest Notice Deadlines", "أقرب مواعيد إشعار عدم التجديد")}</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} className="opacity-45 transition-opacity group-hover:opacity-100 rtl:scale-x-[-1]" />
                </div>
                <div className="font-mono-num mt-2 text-2xl font-semibold tracking-tight" style={{ color: "var(--risk)" }}>
                  {t(locale, "6d · 41d", "6 أيام · 41 يوماً")}
                </div>
                <div className="mt-1.5 text-xs" style={{ color: "var(--ink-subtle)" }}>
                  {t(locale, "Tamkeen Cyber (6d) · WadiGrid AR 90d (41d)", "تأمين تمكين (6 أيام) · وادي جريد (41 يوماً)")}
                </div>
              </button>

              <button
                type="button"
                data-testid="kpi-khalid-hike"
                onClick={() => setNoticeContractId("CNT-01")}
                className="group cursor-pointer p-6 text-start transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                  <span>{t(locale, "Price Hike Avoidable", "زيادة سعرية يمكن تجنّبها")}</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} className="opacity-45 transition-opacity group-hover:opacity-100 rtl:scale-x-[-1]" />
                </div>
                <div className="mt-2 text-2xl font-semibold tracking-tight" style={{ color: "var(--verified)" }}>
                  <SarAmount amount={wadiNoticeReport.honestSavings.totalHikeAvoidedSar} locale={locale} />
                </div>
                <div className="mt-1.5 text-xs" style={{ color: "var(--ink-subtle)" }}>
                  {t(locale, "+7% × 3-year WadiGrid auto-renewal", "زيادة 7% وتجديد تلقائي 3 سنوات لوادي جريد")}
                </div>
              </button>

              <button
                type="button"
                data-testid="kpi-khalid-compliance"
                onClick={() => bankContract && onOpenClauseViewer(bankContract, "Clause 16.3")}
                className="group cursor-pointer p-6 text-start transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                  <span>{t(locale, "Subcontractor Compliance", "امتثال مقاولي الباطن")}</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} className="opacity-45 transition-opacity group-hover:opacity-100 rtl:scale-x-[-1]" />
                </div>
                <div className="font-mono-num mt-2 text-2xl font-semibold tracking-tight" style={{ color: "var(--caution)" }}>
                  {t(locale, "18 days left", "متبقي 18 يوماً")}
                </div>
                <div className="mt-1.5 text-xs" style={{ color: "var(--ink-subtle)" }}>
                  {t(locale, "Al-Diriyah 3-mo Nitaqat + 2025 Annual CR", "مؤسسة الدرعية — شهادة نطاقات والسجل التجاري")}
                </div>
              </button>
            </section>

            {/* Procurement Priorities (8 cols) + Vendor Concentration Card (4 cols) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="surface-card overflow-hidden lg:col-span-8">
                <div className="flex items-center justify-between border-b px-6 py-4">
                  <h3 className="text-sm font-semibold">
                    {t(locale, "Procurement & Vendor Priorities", "أولويات المشتريات وعلاقات الموردين")}
                  </h3>
                  <span className="text-xs" style={{ color: "var(--ink-subtle)" }}>
                    {t(locale, "3 actionable tasks", "3 مهام تنفيذية")}
                  </span>
                </div>

                <div className="divide-y">
                  {/* Khalid Task 1: Protective Non-Renewal Notice */}
                  <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 hover:bg-[var(--row-hover)]">
                    <div className="flex items-start gap-3.5">
                      <Clock size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" style={{ color: "var(--risk)" }} />
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                          {t(locale, "WadiGrid Hosting: prepare protective non-renewal notice (41d left)", "وادي جريد: تجهيز إشعار عدم تجديد احترازي (متبقي 41 يوماً)")}
                        </div>
                        <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                          {t(
                            locale,
                            "Arabic text sets 20 Jan 2027 (30d earlier than spreadsheet) and requires registered mail — negotiate without cutting service.",
                            "النص العربي يحدّد 20 يناير 2027 (أبكر بشهر من الجدول) ويشترط البريد المسجّل — فاوض دون قطع الخدمة."
                          )}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNoticeContractId("CNT-01")}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-white"
                      style={{ backgroundColor: protectiveNoticesPrepared["CNT-01"] ? "var(--verified)" : "var(--accent)" }}
                    >
                      {protectiveNoticesPrepared["CNT-01"]
                        ? t(locale, "Notice Pack Ready", "المسودة جاهزة")
                        : t(locale, "Prepare Notice", "تجهيز الإشعار")}
                    </button>
                  </div>

                  {/* Khalid Task 2: Quarterly Nitaqat + 2025 Annual CR */}
                  <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 hover:bg-[var(--row-hover)]">
                    <div className="flex items-start gap-3.5">
                      <Building2 size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" style={{ color: "var(--caution)" }} />
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                          {t(
                            locale,
                            "Al-Diriyah Subcontractor: 3-month Nitaqat & Annual CR confirmation",
                            "مقاول الباطن (الدرعية): شهادة نطاقات وتحديث السجل التجاري"
                          )}
                        </div>
                        <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                          {t(
                            locale,
                            "Required quarterly under Masraf Al-Rimal Clause 16.3 — due 28 Dec 2026 (18 days left).",
                            "التزام ربع سنوي بموجب البند 16.3 في عقد مصرف الرمال — الموعد 28 ديسمبر 2026 (متبقي 18 يوماً)."
                          )}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenClauseViewer(bankContract, "Clause 16.3")}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--ground)]"
                      style={{ borderColor: "var(--hairline-strong)" }}
                    >
                      {t(locale, "View Clause 16.3", "عرض البند 16.3")}
                    </button>
                  </div>

                  {/* Khalid Task 3: Request clean scan for CNT-08 */}
                  {excludedScan && (
                    <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 hover:bg-[var(--row-hover)]">
                      <div className="flex items-start gap-3.5">
                        {excludedScan.verificationState === "verified" ? (
                          <CheckCircle2 size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" style={{ color: "var(--verified)" }} />
                        ) : (
                          <ShieldAlert size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" style={{ color: "var(--risk)" }} />
                        )}
                        <div>
                          <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                            {excludedScan.verificationState === "verified"
                              ? t(
                                  locale,
                                  `Clean copy indexed for ${excludedScan.counterparty.en}`,
                                  `تم اعتماد وإدراج النسخة الواضحة لعقد ${excludedScan.counterparty.ar}`
                                )
                              : t(
                                  locale,
                                  `Request clean contract scan from ${excludedScan.counterparty.en}`,
                                  `طلب نسخة واضحة من عقد ${excludedScan.counterparty.ar}`
                                )}
                          </div>
                          <p className="mt-1 flex flex-wrap items-center gap-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                            {excludedScan.verificationState === "verified" ? (
                              <>
                                <span>
                                  {t(
                                    locale,
                                    `Verified (OCR ${Math.round((excludedScan.ocrConfidence ?? 0.98) * 100)}%) and included in active portfolio totals:`,
                                    `تمت الفهرسة بدقة ${Math.round((excludedScan.ocrConfidence ?? 0.98) * 100)}% وأُدرجت قيمة العقد في المحفظة النشطة:`
                                  )}
                                </span>
                                <SarAmount amount={excludedScan.annualSar} locale={locale} />
                              </>
                            ) : (
                              <>
                                <span>
                                  {excludedScan.reScanRequestedTo?.status === "in_progress"
                                    ? t(
                                        locale,
                                        `${excludedScan.reScanRequestedTo.name} replied via Email: sourcing clean copy · Value:`,
                                        `رد مباشر من ${excludedScan.reScanRequestedTo.name}: جارٍ تجهيز النسخة · القيمة:`
                                      )
                                    : excludedScan.reScanRequestedTo?.status === "unavailable"
                                    ? t(
                                        locale,
                                        `${excludedScan.reScanRequestedTo.name} reported copy unavailable (escalated to Legal) · Value:`,
                                        `أفاد ${excludedScan.reScanRequestedTo.name} بعدم توفر النسخة (مرفوعة للقانونية) · القيمة:`
                                      )
                                    : excludedScan.reScanRequestedTo?.name
                                    ? t(
                                        locale,
                                        `Request sent to ${excludedScan.reScanRequestedTo.name} — awaiting email reply · Value:`,
                                        `تم إرسال الطلب إلى ${excludedScan.reScanRequestedTo.name} — بانتظار الرد · القيمة:`
                                      )
                                    : t(
                                        locale,
                                        `Scan quality (${Math.round((excludedScan.ocrConfidence ?? 0.34) * 100)}%) is unreadable; estimated value:`,
                                        `دقة القراءة (${Math.round((excludedScan.ocrConfidence ?? 0.34) * 100)}%) غير واضحة؛ القيمة التقديرية:`
                                      )}
                                </span>
                                <SarAmount amount={excludedScan.excludedMaterialitySar ?? 420000} locale={locale} />
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                      {excludedScan.verificationState === "verified" ? (
                        <button
                          type="button"
                          onClick={() => onOpenClauseViewer(excludedScan, excludedScan.clauses[0]?.clauseNumber)}
                          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold text-white"
                          style={{ backgroundColor: "var(--verified)" }}
                        >
                          <CheckCircle2 size={13} strokeWidth={1.7} />
                          {t(locale, "Indexed · View Clauses", "تم الإدراج · عرض البنود")}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenRescan(excludedScan)}
                          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-semibold"
                          style={
                            excludedScan.reScanRequestedTo?.status === "in_progress"
                              ? {
                                  borderColor: "var(--accent)",
                                  backgroundColor: "var(--accent-tint)",
                                  color: "var(--accent)",
                                }
                              : excludedScan.reScanRequested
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
                          {excludedScan.reScanRequestedTo?.status === "in_progress"
                            ? t(locale, "In Progress · Replace Copy", "جارٍ التجهيز · استبدال النسخة")
                            : excludedScan.reScanRequestedTo?.status === "unavailable"
                            ? t(locale, "Escalated · Replace Copy", "مرفوعة للقانونية · استبدال")
                            : excludedScan.reScanRequested
                            ? t(locale, "Sent · Awaiting Reply", "تم الإرسال · بانتظار الرد")
                            : t(locale, "Request Clean Scan", "طلب نسخة واضحة")}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </section>

              <div className="space-y-5 lg:col-span-4">
                <section className="surface-card p-5 text-xs">
                  <div className="font-semibold" style={{ color: "var(--ink)" }}>
                    {t(locale, "Vendor Concentration Warning", "تنبيه تركز الموردين")}
                  </div>
                  <div className="font-mono-num mt-2 text-2xl font-semibold" style={{ color: "var(--risk)" }}>
                    78.9%
                  </div>
                  <p className="mt-1.5 leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {locale === "ar" ? (
                      <>
                        تعتمد إيرادات بقيمة <SarAmount amount={9000000} locale="ar" perYear /> عبر 3 عقود عملاء على وادي جريد. ابدأ التفاوض مبكراً باستخدام إشعار احترازي دون قطع الخدمة.
                      </>
                    ) : (
                      <>
                        <SarAmount amount={9000000} locale="en" perYear /> across 3 customer contracts relies on WadiGrid. Negotiate early with protective notice rather than cutting service.
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate("handover", "dependencies")}
                    className="mt-3 inline-flex items-center gap-1 font-semibold hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    {t(locale, "View Linked Customers", "عرض العقود المرتبطة بالمورّد")}
                    <ArrowRight size={12} className="rtl:scale-x-[-1]" />
                  </button>
                </section>

                {renderActivityCard(3)}
              </div>
            </div>
          </>
        )}

        {/* ==================== DASHBOARD 3: FAISAL (CFO) ==================== */}
        {persona.id === "faisal" && (
          <>
            <section className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
                  {t(locale, `Welcome back, ${firstNameEn}`, `أهلاً بك، ${firstNameAr}`)}
                </h2>
                <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                  {t(
                    locale,
                    `${persona.roleEn} · Financial lock-in exposure, outage liability vs. recovery, and Board coverage reporting.`,
                    `${persona.roleAr} · التزامات التجديد التلقائي، صافي أثر الانقطاع، وتقارير مجلس الإدارة.`
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  data-testid="cfo-dashboard-export-btn"
                  onClick={handleBoardExport}
                  className="flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: boardExported ? "var(--verified)" : "var(--rail-bg)" }}
                >
                  <Download size={14} strokeWidth={1.6} />
                  {boardExported
                    ? t(locale, "Exported Coverage Pack", "تم تصدير تقرير المجلس")
                    : t(locale, "Export Board Coverage", "تصدير تقرير مجلس الإدارة")}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("portfolio")}
                  className="rounded-md border px-4 py-2 text-xs font-semibold hover:bg-[var(--sheet)]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                >
                  {t(locale, "Renewal Timeline", "مواعيد التجديد")}
                </button>
              </div>
            </section>

            {/* 3 Clickable CFO KPI Cards (Deep-Linked with Context) */}
            <section className="surface-card grid grid-cols-1 divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
              <button
                type="button"
                data-testid="kpi-faisal-portfolio"
                onClick={() => onNavigate("contracts")}
                className="group cursor-pointer p-6 text-start transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                  <span>{t(locale, "Active Contract Portfolio", "إجمالي العقود النشطة")}</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} className="opacity-45 transition-opacity group-hover:opacity-100 rtl:scale-x-[-1]" />
                </div>
                <div className="mt-2 text-2xl font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
                  <SarAmount amount={snap0.readablePortfolioSar} locale={locale} />
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs" style={{ color: "var(--ink-subtle)" }}>
                  <span>
                    {snap0.readableCount}/{snap0.totalCount} {t(locale, "readable · excluded:", "مقروءة · مستبعد:")}
                  </span>
                  <SarAmount amount={snap0.excludedMaterialitySar} locale={locale} />
                </div>
              </button>

              <button
                type="button"
                data-testid="kpi-faisal-renew45"
                onClick={() => onNavigate("portfolio", undefined, { scrubDayOffset: 45 })}
                className="group cursor-pointer p-6 text-start transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                  <span>{t(locale, "Auto-Renewing Within 45 Days", "التزامات تتجدد خلال 45 يوماً")}</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} className="opacity-45 transition-opacity group-hover:opacity-100 rtl:scale-x-[-1]" />
                </div>
                <div className="mt-2 text-2xl font-semibold tracking-tight" style={{ color: "var(--risk)" }}>
                  <SarAmount amount={snap45.lockedInSar} locale={locale} />
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs" style={{ color: "var(--caution)" }}>
                  <span>+</span>
                  <SarAmount amount={snap0.uncertaintyBandSar} locale={locale} />
                  <span>{t(locale, "pending Legal sign-off", "بانتظار الاعتماد القانوني")}</span>
                </div>
              </button>

              <button
                type="button"
                data-testid="kpi-faisal-outage"
                onClick={() => onNavigate("handover", "outage")}
                className="group cursor-pointer p-6 text-start transition-colors hover:bg-[var(--row-hover)]"
              >
                <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                  <span>{t(locale, "WadiGrid Outage Exposure", "الأثر المالي لانقطاع وادي جريد")}</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} className="opacity-45 transition-opacity group-hover:opacity-100 rtl:scale-x-[-1]" />
                </div>
                <div className="mt-2 text-2xl font-semibold tracking-tight" style={{ color: "var(--risk)" }}>
                  <SarAmount amount={stress.confirmedDownstreamSar} locale={locale} />
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs" style={{ color: "var(--caution)" }}>
                  <span>{t(locale, "Owed to customers · Recovery:", "مستحق للعملاء · الاسترداد:")}</span>
                  {ambiguousReading.selectedReading === "undecided" ? (
                    <SarRange min={0} max={stress.upstreamMaxCreditSar} />
                  ) : (
                    <SarAmount amount={stress.cfoRecoverySarMax} locale={locale} />
                  )}
                </div>
              </button>
            </section>

            {/* CFO Watchlist (8 cols) + Cross-Department Feed (4 cols) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="surface-card overflow-hidden lg:col-span-8">
                <div className="flex items-center justify-between border-b px-6 py-4">
                  <h3 className="text-sm font-semibold">
                    {t(locale, "Executive Financial Watchlist", "المخاطر المالية وتقارير مجلس الإدارة")}
                  </h3>
                  <span className="text-xs" style={{ color: "var(--ink-subtle)" }}>
                    {t(locale, "Not reconciled to ERP/AP ledger", "مبالغ تعاقدية غير مطابقة مع النظام المحاسبي")}
                  </span>
                </div>

                <div className="divide-y">
                  {/* CFO Item 1: Outage Impact & Legal Position */}
                  <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 hover:bg-[var(--row-hover)]">
                    <div className="flex items-start gap-3.5">
                      <AlertTriangle size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" style={{ color: "var(--risk)" }} />
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                          {t(locale, "WadiGrid 9-hour outage liability vs. vendor credit", "تعويضات انقطاع وادي جريد مقابل الاسترداد من المورّد")}
                        </div>
                        <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                          <RichRiyalText text={t(locale, stress.cfoRecoveryStatusLabel.en, stress.cfoRecoveryStatusLabel.ar)} />
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate("handover", "outage")}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--ground)]"
                      style={{ borderColor: "var(--hairline-strong)" }}
                    >
                      {t(locale, "View Impact Analysis", "عرض تحليل أثر الانقطاع")}
                      <ArrowRight size={13} className="rtl:scale-x-[-1]" />
                    </button>
                  </div>

                  {/* CFO Item 2: Renewal Lock-In & Legal Uncertainty */}
                  <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 hover:bg-[var(--row-hover)]">
                    <div className="flex items-start gap-3.5">
                      <Clock size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" style={{ color: "var(--caution)" }} />
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                          {t(locale, "45-day auto-renewal projection & Legal verification range", "توقعات التجديد التلقائي خلال 45 يوماً")}
                        </div>
                        <p className="mt-1 flex flex-wrap items-center gap-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                          <SarAmount amount={snap45.lockedInSar} locale={locale} />
                          <span>{t(locale, "confirmed lock-in ·", "تدخل التجديد التلقائي ·")}</span>
                          <SarAmount amount={snap0.uncertaintyBandSar} locale={locale} />
                          <span>
                            {t(
                              locale,
                              `across ${snap0.needsReviewCount} unverified contracts.`,
                              `عبر ${snap0.needsReviewCount} عقود بانتظار المراجعة.`
                            )}
                          </span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate("portfolio")}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--ground)]"
                      style={{ borderColor: "var(--hairline-strong)" }}
                    >
                      {t(locale, "Inspect Timeline", "فحص الجدول الزمني")}
                      <ArrowRight size={13} className="rtl:scale-x-[-1]" />
                    </button>
                  </div>

                  {/* CFO Item 3: Board Coverage & Honest Scan Disclosure */}
                  <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 hover:bg-[var(--row-hover)]">
                    <div className="flex items-start gap-3.5">
                      <ShieldAlert size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                          {t(locale, "Board portfolio coverage & excluded scan disclosure", "تقرير تغطية العقود والإفصاح عن الملف غير الواضح")}
                        </div>
                        <p className="mt-1 flex flex-wrap items-center gap-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                          <span>
                            {t(
                              locale,
                              `${snap0.readableCount} of ${snap0.totalCount} active · 1 unreadable scan (`,
                              `${snap0.readableCount} من ${snap0.totalCount} عقود نشطة · ملف واحد مستبعد (`
                            )}
                          </span>
                          <SarAmount amount={snap0.excludedMaterialitySar} locale={locale} />
                          <span>{t(locale, ") excluded from verified rollups.", ") خارج المجاميع المؤكدة.")}</span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate("clauses")}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--ground)]"
                      style={{ borderColor: "var(--hairline-strong)" }}
                    >
                      {t(locale, "Search Clauses", "البحث في البنود")}
                      <ArrowRight size={13} className="rtl:scale-x-[-1]" />
                    </button>
                  </div>
                </div>
              </section>

              <div className="lg:col-span-4">
                {renderActivityCard(6, "Cross-Team Updates", "تحديثات القانونية والمشتريات والتنفيذ")}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Notice Drawer for Khalid's Direct Procurement Dashboard Action */}
      <NoticeReadinessDrawer
        contract={noticeContract}
        allContracts={contracts}
        links={links}
        locale={locale}
        alreadyPreparedAt={noticeContractId ? protectiveNoticesPrepared[noticeContractId] : undefined}
        onPrepareProtectiveNotice={prepareProtectiveNotice}
        onAssignDispatch={onCreateAction}
        onViewActions={() => onNavigate("actions")}
        onClose={() => setNoticeContractId(null)}
      />
    </div>
  );
}
