"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, BookOpen, CheckCircle2, Eye, FileText, Minus, Plus, Printer, RefreshCw, ScanLine, X } from "lucide-react";
import { Contract, Locale } from "@/types/domain";
import { t } from "@/lib/i18n";
import { formatCategory, formatClauseRef, formatVerificationState } from "@/lib/formatters";
import { SarAmount } from "./SarCurrency";

interface Props {
  contract: Contract | null;
  highlightClauseNumber?: string | null;
  locale: Locale;
  onClose: () => void;
  onVerifyContract: (id: string) => void;
  onJumpToContract?: (contractId: string, clauseNumber?: string) => void;
  onOpenRescan?: (contract: Contract) => void;
}

function buildCertFingerprint(contract: Contract): string {
  const seed = `${contract.id}-${contract.startDate}-${contract.annualSar}-SIGNIT-DGA`;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hex = (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
  return `SGN-${contract.id.replace(/[^A-Z0-9]/g, "")}-${hex}-DGA`;
}

export function ClauseViewerDrawer({
  contract,
  highlightClauseNumber,
  locale,
  onClose,
  onVerifyContract,
  onJumpToContract,
  onOpenRescan,
}: Props) {
  const highlightRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<"clauses" | "full">("clauses");
  const [docLang, setDocLang] = useState<"ar" | "en">(locale === "ar" ? "ar" : "en");
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [showOcrOverlay, setShowOcrOverlay] = useState<boolean>(true);

  useEffect(() => {
    setDocLang(locale === "ar" ? "ar" : "en");
  }, [locale]);

  useEffect(() => {
    // When jumping to a specific highlighted clause, open Extracted Clauses; when opening generally, keep user choice or clauses
    if (highlightClauseNumber) {
      setViewMode("clauses");
    }
  }, [contract?.id, highlightClauseNumber]);

  useEffect(() => {
    if (highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [contract?.id, highlightClauseNumber, viewMode]);

  if (!contract) return null;

  const isRevenue = contract.direction === "revenue";
  const certId = buildCertFingerprint(contract);

  function handlePrintFullContract() {
    if (!contract) return;
    const isAr = docLang === "ar";
    const dir = isAr ? "rtl" : "ltr";
    const partyOne = isAr
      ? isRevenue
        ? "شركة سواري للخدمات المدارة (مقدّم الخدمة — الطرف الأول)، شركة ذات مسؤولية محدودة مسجلة في الرياض بسجل تجاري رقم 1010648291."
        : "شركة سواري للخدمات المدارة (العميل — الطرف الأول)، شركة ذات مسؤولية محدودة مسجلة في الرياض بسجل تجاري رقم 1010648291."
      : isRevenue
      ? "Sawari Managed Services LLC (Service Provider — First Party), registered in Riyadh under CR No. 1010648291."
      : "Sawari Managed Services LLC (Customer — First Party), registered in Riyadh under CR No. 1010648291.";

    const partyTwo = isAr
      ? `${contract.counterparty.ar} (${isRevenue ? "العميل — الطرف الثاني" : "المورّد — الطرف الثاني"}).`
      : `${contract.counterparty.en} (${isRevenue ? "Customer — Second Party" : "Vendor — Second Party"}).`;

    const clausesHtml = contract.clauses
      .map(
        (cl) => `
        <div style="margin-bottom:14px;padding:12px 14px;border:1px solid #E2E8F0;border-radius:6px;">
          <div style="font-weight:700;margin-bottom:6px;color:#0F3D5E;">${isAr ? formatClauseRef(cl.clauseNumber, "ar") : cl.clauseNumber} — ${isAr ? cl.title.ar : cl.title.en}</div>
          <div style="line-height:1.8;color:#0F172A;">${isAr ? cl.textAr : cl.textEn}</div>
        </div>`
      )
      .join("");

    const win = window.open("", "_blank", "width=900,height=800");
    if (!win) return;
    win.document.write(`<!doctype html>
<html lang="${docLang}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${isAr ? contract.title.ar : contract.title.en}</title>
  <style>
    body{font-family:Tahoma,Arial,sans-serif;padding:36px;color:#0F172A;max-width:820px;margin:0 auto;line-height:1.75;font-size:13.5px}
    h1{font-size:20px;margin:0 0 6px}
    h2{font-size:14px;color:#0F3D5E;border-bottom:1px solid #CBD5E1;padding-bottom:4px;margin:20px 0 8px}
    .meta{color:#475569;font-size:12px;margin-bottom:20px}
    .sig{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:26px;padding-top:16px;border-top:2px solid #0F172A}
    .sig-box{border:1px solid #CBD5E1;padding:12px;border-radius:6px;background:#F8FAFC}
  </style>
</head>
<body>
  <div class="meta">Signit DGA-Licensed Executed Copy · Ref: ${certId}</div>
  <h1>${isAr ? contract.title.ar : contract.title.en}</h1>
  <div class="meta">${isAr ? `تاريخ السريان: ${contract.startDate} حتى ${contract.endDate}` : `Effective Term: ${contract.startDate} to ${contract.endDate}`} · SAR ${contract.annualSar.toLocaleString("en-US")}/yr</div>
  <h2>${isAr ? "المادة 1: أطراف العقد" : "Article 1: Parties"}</h2>
  <p>1. ${partyOne}</p>
  <p>2. ${partyTwo}</p>
  <h2>${isAr ? "المادة 2: التمهيد ونطاق الاتفاقية" : "Article 2: Recitals & Scope"}</h2>
  <p>${
    isAr
      ? `اتفق الطرفان بموجب هذه الاتفاقية على تنفيذ نطاق الخدمات والأعمال الخاصة بـ «${contract.title.ar}» وفق أعلى المعايير المهنية والأنظمة المعمول بها في المملكة العربية السعودية، ووفق البنود والشروط الموضحة أدناه.`
      : `The Parties agree to execute the scope of services under "${contract.title.en}" in accordance with applicable laws of the Kingdom of Saudi Arabia and the operative terms below.`
  }</p>
  <h2>${isAr ? "المادة 3: المقابل المالي والدفعات" : "Article 3: Fees & Payment Schedule"}</h2>
  <p>${
    isAr
      ? `تبلغ القيمة السنوية المتفق عليها ${contract.annualSar.toLocaleString("en-US")} ريال سعودي (${contract.monthlySar.toLocaleString("en-US")} ريال شهرياً) غير شاملة ضريبة القيمة المضافة، وتُسدّد الفواتير خلال ثلاثين (30) يوماً من تاريخ إصدارها وفق متطلبات هيئة الزكاة والضريبة والجمارك.`
      : `The agreed annual consideration is SAR ${contract.annualSar.toLocaleString("en-US")} (SAR ${contract.monthlySar.toLocaleString("en-US")}/month) exclusive of 15% VAT, payable within thirty (30) days of ZATCA-compliant invoice issuance.`
  }</p>
  <h2>${isAr ? "المواد الجوهرية والالتزامات التعاقدية" : "Operative Clauses & Contractual Commitments"}</h2>
  ${clausesHtml}
  <h2>${isAr ? "المادة الختامية: القانون الواجب التطبيق واللغة الحاكمة" : "Final Article: Governing Law & Language Precedence"}</h2>
  <p>${
    isAr
      ? `تخضع هذه الاتفاقية لأنظمة المملكة العربية السعودية وتختص المحكمة التجارية بالرياض بالنظر في أي نزاع ينشأ عنها. وعند وجود تعارض بين النص العربي والإنجليزي يسود النص ${contract.governingLang === "ar" ? "العربي" : "الإنجليزي"} بموجب ${formatClauseRef(contract.precedenceClause, "ar")}.`
      : `This Agreement is governed by the laws of the Kingdom of Saudi Arabia under the exclusive jurisdiction of the Commercial Court in Riyadh. In the event of conflict between Arabic and English versions, the ${contract.governingLang === "ar" ? "Arabic" : "English"} text shall prevail per ${contract.precedenceClause}.`
  }</p>
  <div class="sig">
    <div class="sig-box"><strong>${isAr ? "توقيع الطرف الأول" : "First Party Signature"}</strong><br/>${isAr ? "شركة سواري للخدمات المدارة" : "Sawari Managed Services LLC"}<br/><span style="color:#047857;font-size:11px">Signed via Signit · ${contract.startDate}</span></div>
    <div class="sig-box"><strong>${isAr ? "توقيع الطرف الثاني" : "Second Party Signature"}</strong><br/>${isAr ? contract.counterparty.ar : contract.counterparty.en}<br/><span style="color:#047857;font-size:11px">Signed via Signit · ${contract.startDate}</span></div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
    win.document.close();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      style={{ backgroundColor: "rgba(11, 18, 32, 0.28)" }}
      data-testid="clause-viewer-drawer"
    >
      <div
        className="drawer-panel h-full w-full max-w-4xl overflow-y-auto border-s"
        style={{
          backgroundColor: "var(--sheet)",
          borderColor: "var(--hairline-strong)",
          boxShadow: "var(--shadow-md)",
        }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b px-6 py-4"
          style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline)" }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: "var(--ink-muted)" }}>
              <span className="font-semibold" style={{ color: "var(--accent)" }}>
                {t(locale, contract.counterparty.en, contract.counterparty.ar)}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                {contract.verificationState === "excluded_scan" ? (
                  <>
                    <span>{t(locale, "Excluded (", "مستبعد (")}</span>
                    <SarAmount amount={contract.excludedMaterialitySar ?? 0} locale={locale} />
                    <span>)</span>
                  </>
                ) : (
                  <SarAmount amount={contract.annualSar} locale={locale} perYear />
                )}
              </span>
              <span>·</span>
              <span>
                {t(
                  locale,
                  `Governs: ${contract.governingLang.toUpperCase()} (${contract.precedenceClause})`,
                  `النص الحاكم: ${contract.governingLang === "ar" ? "العربي" : contract.governingLang === "en" ? "الإنجليزي" : "غير مقروء"} (${formatClauseRef(contract.precedenceClause, "ar")})`
                )}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-semibold" style={{ color: "var(--ink)" }}>
              {t(locale, contract.title.en, contract.title.ar)}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {contract.verificationState === "needs_review" && (
              <button
                type="button"
                data-testid="drawer-verify-btn"
                onClick={() => onVerifyContract(contract.id)}
                className="flex items-center gap-1.5 whitespace-nowrap rounded px-3 py-1.5 text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--verified)" }}
              >
                <CheckCircle2 size={14} strokeWidth={1.5} />
                {t(locale, "Confirm Extracted Data", "تأكيد صحة البيانات")}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close clause viewer"
              className="rounded border p-1.5"
              style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Metadata Strip */}
        <div
          className="grid grid-cols-2 gap-4 border-b px-6 py-3 text-xs md:grid-cols-4"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--hairline)" }}
        >
          <div>
            <div style={{ color: "var(--ink-subtle)" }}>{t(locale, "Term", "مدة العقد")}</div>
            <div dir="ltr" className="font-mono-num mt-0.5 inline-block font-medium">
              {contract.startDate} → {contract.endDate}
            </div>
            {contract.hijriEnd && (
              <div dir="ltr" className="font-mono-num text-[12px]" style={{ color: "var(--caution)" }}>
                {contract.hijriStart} → {contract.hijriEnd}
              </div>
            )}
          </div>
          <div>
            <div style={{ color: "var(--ink-subtle)" }}>{t(locale, "Governing Notice Cutoff", "آخر موعد لإشعار عدم التجديد")}</div>
            <div dir="ltr" className="font-mono-num mt-0.5 inline-block font-medium">
              {contract.noticeCutoffDate ?? t(locale, "Unreadable", "غير محدد")}
            </div>
            {contract.noticeCutoffHijri && (
              <div className="font-mono-num text-[12px]" style={{ color: "var(--caution)" }}>
                {contract.noticeCutoffHijri} {t(locale, "(Umm al-Qura)", "(تقويم أم القرى)")}
              </div>
            )}
          </div>
          <div>
            <div style={{ color: "var(--ink-subtle)" }}>{t(locale, "Data Residency", "موقع البيانات")}</div>
            <div className="mt-0.5 font-medium">{t(locale, contract.residencyDetail.en, contract.residencyDetail.ar)}</div>
          </div>
          <div>
            <div style={{ color: "var(--ink-subtle)" }}>{t(locale, "Status & OCR", "الحالة ودقة القراءة")}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-medium">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor:
                    contract.verificationState === "verified"
                      ? "var(--verified)"
                      : contract.verificationState === "needs_review"
                      ? "var(--caution)"
                      : "var(--risk)",
                }}
              />
              <span>{formatVerificationState(contract.verificationState, locale)}</span>
              {contract.ocrConfidence !== undefined && (
                <span className="font-mono-num" style={{ color: "var(--ink-muted)" }}>
                  · {t(locale, `OCR ${Math.round(contract.ocrConfidence * 100)}%`, `دقة القراءة ${Math.round(contract.ocrConfidence * 100)}%`)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* View Mode Switcher: Extracted Clauses vs Full Signed Contract */}
        {contract.clauses.length > 0 && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3"
            style={{ backgroundColor: "var(--ground)", borderColor: "var(--hairline)" }}
          >
            <div
              className="inline-flex items-center gap-1 rounded-lg border p-1 text-xs"
              style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline)" }}
            >
              <button
                type="button"
                data-testid="drawer-tab-clauses"
                onClick={() => setViewMode("clauses")}
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition-colors"
                style={{
                  backgroundColor: viewMode === "clauses" ? "var(--rail-bg)" : "transparent",
                  color: viewMode === "clauses" ? "#FFFFFF" : "var(--ink-muted)",
                }}
              >
                <FileText size={13} strokeWidth={1.6} />
                {t(locale, `Extracted Clauses (${contract.clauses.length})`, `البنود المستخرجة (${contract.clauses.length})`)}
              </button>
              <button
                type="button"
                data-testid="drawer-tab-full-contract"
                onClick={() => setViewMode("full")}
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition-colors"
                style={{
                  backgroundColor: viewMode === "full" ? "var(--rail-bg)" : "transparent",
                  color: viewMode === "full" ? "#FFFFFF" : "var(--ink-muted)",
                }}
              >
                <BookOpen size={13} strokeWidth={1.6} />
                {t(locale, "Full Signed Document", "نص العقد الكامل")}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {viewMode === "full" && (
                <div
                  className="inline-flex items-center rounded-md border p-0.5 text-[12px]"
                  style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline-strong)" }}
                >
                  <button
                    type="button"
                    onClick={() => setDocLang("ar")}
                    className="rounded px-2 py-1 font-semibold"
                    style={{
                      backgroundColor: docLang === "ar" ? "var(--surface)" : "transparent",
                      color: docLang === "ar" ? "var(--ink)" : "var(--ink-muted)",
                    }}
                  >
                    العربية
                  </button>
                  <button
                    type="button"
                    onClick={() => setDocLang("en")}
                    className="rounded px-2 py-1 font-semibold"
                    style={{
                      backgroundColor: docLang === "en" ? "var(--surface)" : "transparent",
                      color: docLang === "en" ? "var(--ink)" : "var(--ink-muted)",
                    }}
                  >
                    English
                  </button>
                </div>
              )}
              <button
                type="button"
                data-testid="drawer-print-contract-btn"
                onClick={handlePrintFullContract}
                className="inline-flex items-center gap-1.5 rounded-md border bg-white px-3 py-1.5 text-xs font-medium hover:bg-[var(--surface)]"
                style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
              >
                <Printer size={13} strokeWidth={1.6} />
                {t(locale, "Print / Save PDF", "طباعة / حفظ PDF")}
              </button>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="p-6">
          {contract.clauses.length === 0 ? (
            <div className="space-y-5">
              {/* Stage-0 Rejection Banner + Direct Action CTA */}
              <div
                className="hatch-excluded rounded-lg border p-5 text-sm"
                style={{ borderColor: "var(--risk-border)" }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 font-semibold" style={{ color: "var(--risk)" }}>
                      <AlertTriangle size={16} strokeWidth={1.6} />
                      {t(
                        locale,
                        "Unreadable Scanned Document — Zero Clauses Fabricated",
                        "نسخة ممسوحة ضوئياً غير واضحة — لم يُستخرج منها أي نص"
                      )}
                    </div>
                    <p className="mt-2 flex flex-wrap items-center gap-1 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                      {locale === "ar" ? (
                        <>
                          <span>
                            دقة القراءة الضوئية ({Math.round((contract.ocrConfidence ?? 0.34) * 100)}%) أقل من الحد المطلوب (65%). تم استبعاد الملف من المجاميع المؤكدة مع إظهار قيمته التقديرية:
                          </span>
                          <SarAmount amount={contract.excludedMaterialitySar ?? 0} locale="ar" />
                        </>
                      ) : (
                        <>
                          <span>
                            OCR confidence ({Math.round((contract.ocrConfidence ?? 0.34) * 100)}%) failed Stage-0 Quality Gate (&lt;65%). Excluded from verified portfolio rollups while preserving
                          </span>
                          <SarAmount amount={contract.excludedMaterialitySar ?? 0} locale="en" />
                          <span>ERP/PO materiality.</span>
                        </>
                      )}
                    </p>
                  </div>

                  {onOpenRescan && (
                    <button
                      type="button"
                      data-testid="drawer-rescan-btn"
                      onClick={() => onOpenRescan(contract)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-white shadow-xs"
                      style={{ backgroundColor: "var(--risk)" }}
                    >
                      <RefreshCw size={13} strokeWidth={1.7} />
                      {contract.reScanRequested
                        ? t(locale, "Requested · Replace from Vault", "تم الطلب · استبدال النسخة من الخزينة")
                        : t(locale, "Request Clean Copy / Replace from Vault", "طلب نسخة واضحة أو استبدالها")}
                    </button>
                  )}
                </div>
              </div>

              {/* Raw Degraded Scan Preview (So Reviewers Can Inspect the Original Unreadable File) */}
              <div
                data-testid="unreadable-scan-preview"
                className="overflow-hidden rounded-lg border"
                style={{ borderColor: "#1E293B", backgroundColor: "#1E293B" }}
              >
                {/* Dark PDF Viewer Toolbar */}
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs text-slate-200"
                  style={{ backgroundColor: "#0F172A", borderColor: "rgba(255,255,255,0.1)" }}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <ScanLine size={14} className="shrink-0 text-red-400" />
                    <span dir="ltr" className="font-mono-num truncate text-[12.5px] text-slate-100">
                      {contract.counterparty.en.replace(/[^A-Za-z0-9]+/g, "_")}_Scan_{contract.startDate}.pdf
                    </span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: "rgba(239, 68, 68, 0.18)", color: "#FCA5A5" }}
                    >
                      {t(
                        locale,
                        `Original Raw Scan · OCR ${Math.round((contract.ocrConfidence ?? 0.34) * 100)}%`,
                        `النسخة الممسوحة الأصلية · دقة ${Math.round((contract.ocrConfidence ?? 0.34) * 100)}%`
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[12px]">
                    <button
                      type="button"
                      data-testid="toggle-ocr-overlay-btn"
                      onClick={() => setShowOcrOverlay((v) => !v)}
                      className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[12px] font-medium transition-colors"
                      style={{
                        borderColor: showOcrOverlay ? "rgba(248,113,113,0.45)" : "rgba(255,255,255,0.15)",
                        backgroundColor: showOcrOverlay ? "rgba(239,68,68,0.14)" : "transparent",
                        color: showOcrOverlay ? "#FCA5A5" : "#CBD5E1",
                      }}
                    >
                      <Eye size={12} strokeWidth={1.6} />
                      {showOcrOverlay
                        ? t(locale, "Hide OCR Diagnostics", "إخفاء تشخيص القراءة")
                        : t(locale, "Show OCR Diagnostics", "إظهار تشخيص القراءة")}
                    </button>
                    <div className="inline-flex items-center gap-1 rounded bg-slate-800 px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => setZoomPct((z) => Math.max(85, z - 10))}
                        aria-label="Zoom out"
                        className="rounded p-0.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                      >
                        <Minus size={12} />
                      </button>
                      <span dir="ltr" className="font-mono-num w-9 text-center text-[12px] text-slate-100">
                        {zoomPct}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setZoomPct((z) => Math.min(115, z + 10))}
                        aria-label="Zoom in"
                        className="rounded p-0.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Degraded Skewed Photocopied A4 Sheet */}
                <div className="overflow-x-auto px-4 py-7 sm:px-8" style={{ backgroundColor: "#334155" }}>
                  <div
                    className="mx-auto origin-top transition-transform"
                    style={{
                      maxWidth: "660px",
                      transform: zoomPct !== 100 ? `scale(${zoomPct / 100})` : undefined,
                    }}
                  >
                    <article
                      dir={locale === "ar" ? "rtl" : "ltr"}
                      className="relative overflow-hidden border px-8 py-9 select-none sm:px-10 sm:py-10"
                      style={{
                        backgroundColor: "#E8E5DC",
                        borderColor: "#94A3B8",
                        color: "#334155",
                        boxShadow: "0 16px 38px rgba(10, 15, 28, 0.48)",
                        transform: "rotate(-1.35deg)",
                      }}
                    >
                      {/* Heavy Scanner Dust & Photocopier Noise */}
                      <svg
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.22]"
                      >
                        <filter id={`bad-scan-noise-${contract.id}`}>
                          <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="4" stitchTiles="stitch" />
                          <feColorMatrix type="saturate" values="0" />
                        </filter>
                        <rect width="100%" height="100%" filter={`url(#bad-scan-noise-${contract.id})`} />
                      </svg>

                      {/* Photocopier Dark Edge Vignette & Fold Crease Shadow */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(90deg, rgba(15,23,42,0.22) 0%, transparent 9%, transparent 91%, rgba(15,23,42,0.18) 100%), linear-gradient(180deg, rgba(15,23,42,0.12) 0%, transparent 10%, transparent 48%, rgba(15,23,42,0.16) 50%, transparent 52%, transparent 90%, rgba(15,23,42,0.20) 100%)",
                        }}
                      />

                      {/* Smudged Dark Roller Streak */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 start-[24%] w-10 opacity-[0.14]"
                        style={{
                          background: "linear-gradient(90deg, transparent, #0F172A 50%, transparent)",
                        }}
                      />

                      {/* Degraded / Unreadable Blurred Document Content */}
                      <div className="relative space-y-5" style={{ filter: "blur(2.1px)", opacity: 0.72 }}>
                        <div className="flex items-start justify-between border-b-2 pb-3" style={{ borderColor: "#64748B" }}>
                          <div>
                            <div className="text-xs font-bold tracking-wide">
                              {locale === "ar" ? "شركة سواري للخدمات المدارة — قسم المشتريات" : "SAWARI MANAGED SERVICES — PROCUREMENT"}
                            </div>
                            <div className="mt-1 text-[11px]">
                              {locale === "ar" ? "الرياض · نسخة مصوّرة بالماسح الضوئي" : "Riyadh · Low-DPI Fax / Photocopier Scan"}
                            </div>
                          </div>
                          <div dir="ltr" className="font-mono-num text-[11px]">
                            2025-05-01 · REF-08-SCAN
                          </div>
                        </div>

                        <div className="text-center">
                          <div className="text-sm font-bold">
                            {locale === "ar"
                              ? "اتفاقية صيانة مولدات الطاقة وأنظمة التبريد — اليمامة للمرافق"
                              : "DC GENERATOR & HVAC MAINTENANCE AGREEMENT — AL-YAMAMAH"}
                          </div>
                          <div className="mt-1 text-[11.5px]">
                            {locale === "ar" ? "مدة السريان: 2025-05-01 إلى 2027-04-30" : "Effective Term: 2025-05-01 to 2027-04-30"}
                          </div>
                        </div>

                        <div className="space-y-3.5 text-[12.5px] leading-relaxed">
                          <p style={{ filter: "blur(1.1px)" }}>
                            {locale === "ar"
                              ? "المادة (5.1) — نطاق الصيانة الوقائية والاستجابة الطارئة: يلتزم الطرف الثاني بصيانة مولدات الطاقة الاحتياطية وأنظمة التبريد في مركز البيانات الرئيسي بالرياض والاستجابة للبلاغات الطارئة خلال [نص غير مقروء] ساعات من وقت الإشعار..."
                              : "Clause 5.1 — Preventive Maintenance & Emergency Response: Vendor shall maintain backup power generators and cooling chillers at the primary Riyadh DC and respond within [illegible ink smudge] hours of incident dispatch..."}
                          </p>
                          <p style={{ filter: "blur(1.7px)", opacity: 0.65 }}>
                            {locale === "ar"
                              ? "المادة (8.4) — المقابل المالي والدفعات السنوية: تبلغ القيمة السنوية التقديرية للاتفاقية [مطموس بالختم] ريال سعودي تُصرف على دفعات ربع سنوية بموجب أوامر الشراء المعتمدة..."
                              : "Clause 8.4 — Annual Consideration & Billing: Estimated annual contract fee [obscured by stamp] SAR payable quarterly against approved ERP purchase orders..."}
                          </p>
                          <p style={{ filter: "blur(2px)", opacity: 0.58 }}>
                            {locale === "ar"
                              ? "المادة (12.1) — التجديد التلقائي ومهلة الإشعار: يتجدد هذا العقد تلقائياً ما لم يُخطر أحد الطرفين الآخر كتابياً قبل [رقم غير واضح] يوماً من تاريخ الانتهاء عبر البريد..."
                              : "Clause 12.1 — Auto-Renewal & Notice Cutoff: This Agreement renews automatically unless written notice is delivered at least [unreadable digits] days prior to expiry..."}
                          </p>
                        </div>

                        {/* Heavy Dark Smudged Stamp Covering Clause Text */}
                        <div className="relative pt-4">
                          <div className="grid grid-cols-2 gap-6 text-[11px]">
                            <div className="border-t border-dashed pt-2" style={{ borderColor: "#64748B" }}>
                              {locale === "ar" ? "توقيع الطرف الأول (غير واضح)" : "First Party Signature (Faded)"}
                            </div>
                            <div className="border-t border-dashed pt-2" style={{ borderColor: "#64748B" }}>
                              {locale === "ar" ? "توقيع الطرف الثاني وختم اليمامة" : "Second Party Signature & Stamp"}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Dark Over-Inked Stamp Smudge Directly Over Clauses */}
                      <svg
                        viewBox="0 0 120 120"
                        className="pointer-events-none absolute top-[44%] end-[16%] h-28 w-28"
                        style={{ transform: "rotate(19deg)", opacity: 0.34, filter: "blur(1.8px)" }}
                        aria-hidden="true"
                      >
                        <circle cx="60" cy="60" r="52" fill="#1E293B" fillOpacity="0.22" stroke="#0F172A" strokeWidth="6" />
                        <circle cx="60" cy="60" r="34" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeDasharray="5 3" />
                      </svg>

                      {/* Crisp Unblurred Stage-0 OCR Diagnostic Overlay */}
                      {showOcrOverlay && (
                        <div className="pointer-events-none absolute inset-0 p-6 sm:p-8">
                          <div
                            className="absolute inset-x-7 top-[35%] h-[16%] rounded border-2 border-dashed"
                            style={{ borderColor: "rgba(200, 30, 30, 0.72)", backgroundColor: "rgba(200, 30, 30, 0.06)" }}
                          >
                            <span
                              dir="ltr"
                              className="font-mono-num absolute -top-2.5 end-2 rounded px-1.5 py-0.5 text-[10.5px] font-bold text-white"
                              style={{ backgroundColor: "var(--risk)" }}
                            >
                              OCR 38% · {t(locale, "Blur", "ضبابية")}
                            </span>
                          </div>

                          <div
                            className="absolute inset-x-7 top-[54%] h-[22%] rounded border-2 border-dashed"
                            style={{ borderColor: "rgba(200, 30, 30, 0.85)", backgroundColor: "rgba(200, 30, 30, 0.09)" }}
                          >
                            <span
                              dir="ltr"
                              className="font-mono-num absolute -top-2.5 end-2 rounded px-1.5 py-0.5 text-[10.5px] font-bold text-white"
                              style={{ backgroundColor: "var(--risk)" }}
                            >
                              OCR 26% · {t(locale, "Stamp Obscured", "مطموس بالختم")}
                            </span>
                          </div>

                          <div className="absolute inset-x-0 bottom-4 flex justify-center px-4">
                            <div
                              className="rounded-md border px-3.5 py-2 text-center text-[12px] font-semibold shadow-sm"
                              style={{
                                backgroundColor: "rgba(255, 255, 255, 0.94)",
                                borderColor: "var(--risk-border)",
                                color: "var(--risk)",
                              }}
                            >
                              {t(
                                locale,
                                `Stage-0 OCR Gate Rejected (${Math.round((contract.ocrConfidence ?? 0.34) * 100)}% < 65%) · Inspecting original raw scan only — replace with clean Signit Vault copy to index clauses`,
                                `تم رفض الاستخراج الآلي (${Math.round((contract.ocrConfidence ?? 0.34) * 100)}% أقل من 65%) · تعرض هذه النافذة النسخة الممسوحة الأصلية للفحص فقط — استبدلها بالنسخة الواضحة لفهرسة البنود`
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  </div>
                </div>
              </div>
            </div>
          ) : viewMode === "clauses" ? (
            <div className="space-y-4">
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-4 py-2.5 text-xs"
                style={{ backgroundColor: "var(--ground)", borderColor: "var(--hairline)", color: "var(--ink-muted)" }}
              >
                <span>
                  {t(
                    locale,
                    `Showing ${contract.clauses.length} key operative clauses indexed by AI with parallel Arabic/English verification.`,
                    `يعرض أهم ${contract.clauses.length} بنود تعاقدية مستخرجة بالذكاء الاصطناعي للمقارنة الفورية بين النص العربي والإنجليزي.`
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setViewMode("full")}
                  className="font-semibold underline"
                  style={{ color: "var(--accent)" }}
                >
                  {t(locale, "Read full signed contract →", "عرض نص العقد الكامل ←")}
                </button>
              </div>

              {contract.clauses.map((cl) => {
                const isTarget =
                  highlightClauseNumber &&
                  (cl.clauseNumber.toLowerCase().includes(highlightClauseNumber.toLowerCase()) ||
                    highlightClauseNumber.toLowerCase().includes(cl.clauseNumber.toLowerCase()));

                return (
                  <div
                    key={cl.id}
                    ref={isTarget ? highlightRef : null}
                    data-testid={`clause-block-${cl.id}`}
                    data-highlighted={isTarget ? "true" : "false"}
                    className="rounded border transition-colors"
                    style={{
                      borderColor: isTarget ? "var(--caution)" : "var(--hairline-strong)",
                      backgroundColor: isTarget ? "var(--caution-tint)" : "var(--sheet)",
                    }}
                  >
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
                      style={{ borderColor: "var(--hairline)" }}
                    >
                      <div className="flex items-center gap-2">
                        <FileText size={13} strokeWidth={1.5} style={{ color: "var(--accent)" }} />
                        <span className="font-mono-num font-semibold" style={{ color: "var(--accent)" }}>
                          {formatClauseRef(cl.clauseNumber, locale)}
                        </span>
                        <span className="font-semibold" style={{ color: "var(--ink)" }}>
                          {t(locale, cl.title.en, cl.title.ar)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2" style={{ color: "var(--ink-muted)" }}>
                        <span className="font-mono-num">
                          {t(locale, `conf ${cl.confidence.toFixed(2)}`, `الثقة ${Math.round(cl.confidence * 100)}%`)}
                        </span>
                        {cl.flaggedForLegal && (
                          <span className="font-semibold" style={{ color: "var(--caution)" }}>
                            · {t(locale, "Flagged for Legal", "للمراجعة القانونية")}
                          </span>
                        )}
                      </div>
                    </div>

                    {cl.supersededBy && (
                      <div
                        className="flex items-center justify-between gap-2 border-b px-4 py-2 text-xs"
                        style={{
                          backgroundColor: "var(--caution-tint)",
                          borderColor: "var(--hairline)",
                          color: "var(--caution)",
                        }}
                      >
                        <span>
                          {t(
                            locale,
                            `Superseded by Amendment (${cl.supersededBy.clauseNumber}, effective ${cl.supersededBy.effectiveDate})`,
                            `مُعدّل بموجب الملحق (${formatClauseRef(cl.supersededBy.clauseNumber, "ar")}، ساري من ${cl.supersededBy.effectiveDate})`
                          )}
                        </span>
                        {onJumpToContract && (
                          <button
                            type="button"
                            onClick={() => onJumpToContract(cl.supersededBy!.contractId, cl.supersededBy!.clauseNumber)}
                            className="font-semibold underline"
                          >
                            {t(locale, "View active clause", "عرض البند الساري")}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Always 50/50 Parallel Arabic (RTL) + English (LTR) */}
                    <div className="grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0" style={{ borderColor: "var(--hairline)" }}>
                      <div
                        dir="rtl"
                        lang="ar"
                        className={`p-4 text-[14.5px] leading-relaxed ${cl.supersededBy ? "line-through opacity-60" : ""}`}
                      >
                        <div className="mb-1.5 text-[12px] font-semibold" style={{ color: "var(--ink-subtle)" }}>
                          النص العربي {cl.governingLang === "ar" ? "· المُعتمد عند الاختلاف" : ""}
                        </div>
                        <p>{cl.textAr}</p>
                      </div>
                      <div
                        dir="ltr"
                        lang="en"
                        className={`p-4 text-[13.5px] leading-relaxed ${cl.supersededBy ? "line-through opacity-60" : ""}`}
                      >
                        <div className="mb-1.5 text-[12px] font-semibold uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
                          English Text {cl.governingLang === "en" ? "· Governs" : ""}
                        </div>
                        <p>{cl.textEn}</p>
                      </div>
                    </div>

                    {cl.mismatchNote && (
                      <div
                        className="border-t px-4 py-2 text-xs font-medium"
                        style={{
                          backgroundColor: "var(--risk-tint)",
                          borderColor: "var(--risk-border)",
                          color: "var(--risk)",
                        }}
                      >
                        {t(locale, cl.mismatchNote.en, cl.mismatchNote.ar)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            /* REALISTIC SCANNED A4 PDF DOCUMENT VIEWER */
            <div
              data-testid="full-contract-document"
              className="overflow-hidden rounded-lg border"
              style={{ borderColor: "#1E293B", backgroundColor: "#334155" }}
            >
              {/* PDF Viewer Toolbar */}
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs text-slate-200"
                style={{ backgroundColor: "#1E293B", borderColor: "rgba(255,255,255,0.1)" }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileText size={13} className="shrink-0 text-teal-400" />
                  <span dir="ltr" className="font-mono-num truncate text-[12.5px] text-slate-100">
                    {contract.counterparty.en.replace(/[^A-Za-z0-9]+/g, "_")}_Executed_{contract.startDate}.pdf
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[12px]">
                  <span className="text-slate-400">
                    {t(locale, "2 Pages · Scanned & Signed", "صفحتان · نسخة موقّعة وممسوحة ضوئياً")}
                  </span>
                  <div className="inline-flex items-center gap-1 rounded bg-slate-800 px-1.5 py-0.5">
                    <button
                      type="button"
                      onClick={() => setZoomPct((z) => Math.max(85, z - 10))}
                      aria-label="Zoom out"
                      className="rounded p-0.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                    >
                      <Minus size={12} />
                    </button>
                    <span dir="ltr" className="font-mono-num w-9 text-center text-[12px] text-slate-100">
                      {zoomPct}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomPct((z) => Math.min(115, z + 10))}
                      aria-label="Zoom in"
                      className="rounded p-0.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Scrollable Dark PDF Desk with Realistic Scanned A4 Paper Sheets */}
              <div className="overflow-x-auto px-4 py-6 sm:px-8">
                <div
                  className="mx-auto space-y-6 transition-transform origin-top"
                  style={{
                    maxWidth: "700px",
                    transform: zoomPct !== 100 ? `scale(${zoomPct / 100})` : undefined,
                  }}
                >
                  {/* ========== SCANNED PAGE 1 OF 2 ========== */}
                  <article
                    dir={docLang === "ar" ? "rtl" : "ltr"}
                    lang={docLang}
                    className="relative overflow-hidden border px-8 py-9 sm:px-11 sm:py-11"
                    style={{
                      backgroundColor: "#FCFBF7",
                      borderColor: "#CBD5E1",
                      color: "#1B2230",
                      boxShadow: "0 14px 36px rgba(10, 15, 28, 0.42), 0 2px 6px rgba(0, 0, 0, 0.25)",
                      transform: "rotate(-0.22deg)",
                      fontFamily: docLang === "ar" ? "inherit" : "Georgia, 'Times New Roman', serif",
                    }}
                  >
                    {/* Subtle Scanned Paper Grain + Light Vignette */}
                    <svg
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.045]"
                    >
                      <filter id={`paper-grain-${contract.id}`}>
                        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
                        <feColorMatrix type="saturate" values="0" />
                      </filter>
                      <rect width="100%" height="100%" filter={`url(#paper-grain-${contract.id})`} />
                    </svg>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(ellipse at center, transparent 62%, rgba(120, 113, 108, 0.09) 100%)",
                      }}
                    />

                    {/* Subtle Diagonal Scanned Watermark */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
                    >
                      <span
                        className="text-4xl font-bold tracking-widest uppercase"
                        style={{
                          color: "rgba(15, 61, 94, 0.045)",
                          transform: "rotate(-26deg)",
                        }}
                      >
                        {docLang === "ar" ? "نسخة موقّعة · SIGNIT" : "EXECUTED COPY · SIGNIT"}
                      </span>
                    </div>

                    {/* Official Paper Letterhead */}
                    <div className="relative flex items-start justify-between gap-4 border-b-2 border-double pb-4" style={{ borderColor: "#334155" }}>
                      <div>
                        <div className="text-[12px] font-bold tracking-wide" style={{ color: "#0F3D5E" }}>
                          {docLang === "ar" ? "شركة سواري للخدمات المدارة" : "SAWARI MANAGED SERVICES LLC"}
                        </div>
                        <div className="mt-0.5 text-[11px]" style={{ color: "#64748B" }}>
                          {docLang === "ar"
                            ? "الرياض — المملكة العربية السعودية · س.ت 1010648291"
                            : "Riyadh, Kingdom of Saudi Arabia · CR 1010648291"}
                        </div>
                      </div>
                      <div className="text-end text-[11px]" style={{ color: "#475569" }}>
                        <div dir="ltr" className="font-mono-num font-semibold">{certId}</div>
                        <div className="mt-0.5">
                          {docLang === "ar"
                            ? `التاريخ: ${contract.startDate}${contract.hijriStart ? ` (${contract.hijriStart})` : ""}`
                            : `Date: ${contract.startDate}${contract.hijriStart ? ` (${contract.hijriStart})` : ""}`}
                        </div>
                      </div>
                    </div>

                    {/* Formal Centered Title */}
                    <div className="relative mt-6 text-center">
                      <div className="text-[12.5px] font-semibold" style={{ color: "#475569" }}>
                        {docLang === "ar" ? "بسم الله الرحمن الرحيم" : "COMMERCIAL SERVICE AGREEMENT"}
                      </div>
                      <h3 className="mt-1.5 text-lg font-bold underline decoration-slate-400/70 underline-offset-4">
                        {docLang === "ar" ? contract.title.ar : contract.title.en}
                      </h3>
                      <div className="mt-1 text-[12px]" style={{ color: "#64748B" }}>
                        {docLang === "ar"
                          ? `التصنيف: ${formatCategory(contract.category, "ar", contract.categoryLabel)} · مبرم في مدينة الرياض`
                          : `Category: ${formatCategory(contract.category, "en", contract.categoryLabel)} · Executed in Riyadh`}
                      </div>
                    </div>

                    {/* Legal Paragraphs (Authentic Paper Typesetting, Zero Web Cards) */}
                    <div className="relative mt-6 space-y-4 text-[12.5px] leading-[1.95]">
                      <div>
                        <div className="font-bold">
                          {docLang === "ar" ? "أولاً — أطراف العقد:" : "ARTICLE 1 — CONTRACTING PARTIES"}
                        </div>
                        <p className="mt-1 text-justify">
                          {docLang === "ar" ? (
                            <>
                              أُبرم هذا العقد في يوم {contract.startDate} بين كلٍّ من: (1){" "}
                              <strong>شركة سواري للخدمات المدارة</strong>، شركة ذات مسؤولية محدودة سجل تجاري رقم (1010648291) ومقرها الرئيسي مدينة الرياض ({isRevenue ? "مقدّم الخدمة — الطرف الأول" : "العميل — الطرف الأول"})؛ و(2){" "}
                              <strong>{contract.counterparty.ar}</strong> ({isRevenue ? "العميل — الطرف الثاني" : "المورّد — الطرف الثاني"}).
                            </>
                          ) : (
                            <>
                              This Agreement is entered into on {contract.startDate} by and between: (1){" "}
                              <strong>Sawari Managed Services LLC</strong>, CR No. 1010648291, Riyadh, KSA ({isRevenue ? "Service Provider — First Party" : "Customer — First Party"}); and (2){" "}
                              <strong>{contract.counterparty.en}</strong> ({isRevenue ? "Customer — Second Party" : "Vendor — Second Party"}).
                            </>
                          )}
                        </p>
                      </div>

                      <div>
                        <div className="font-bold">
                          {docLang === "ar" ? "ثانياً — التمهيد ومدة السريان:" : "ARTICLE 2 — SCOPE & EFFECTIVE TERM"}
                        </div>
                        <p className="mt-1 text-justify">
                          {docLang === "ar"
                            ? `يُعدّ التمهيد والملاحق جزءاً لا يتجزأ من هذه الاتفاقية. يسري العمل بهذا العقد اعتباراً من ${contract.startDate} وحتى ${contract.endDate}${contract.hijriEnd ? ` (الموافق ${contract.hijriStart} إلى ${contract.hijriEnd} وفق تقويم أم القرى)` : ""} لتنفيذ كامل نطاق «${contract.title.ar}».`
                            : `The recitals and annexes form an integral part hereof. This Agreement takes effect from ${contract.startDate} through ${contract.endDate}${contract.hijriEnd ? ` (${contract.hijriStart} to ${contract.hijriEnd} Umm al-Qura)` : ""} governing "${contract.title.en}".`}
                        </p>
                      </div>

                      <div>
                        <div className="font-bold">
                          {docLang === "ar" ? "ثالثاً — المقابل المالي والفوترة:" : "ARTICLE 3 — FEES & ZATCA INVOICING"}
                        </div>
                        <p className="mt-1 text-justify">
                          {docLang === "ar" ? (
                            <>
                              تبلغ القيمة السنوية للاتفاقية{" "}
                              <strong className="inline-flex items-center">
                                <SarAmount amount={contract.annualSar} locale="ar" />
                              </strong>{" "}
                              (بواقع{" "}
                              <strong className="inline-flex items-center">
                                <SarAmount amount={contract.monthlySar} locale="ar" />
                              </strong>{" "}
                              شهرياً) غير شاملة ضريبة القيمة المضافة (15%)، وتُسدّد الفواتير الإلكترونية خلال ثلاثين (30) يوماً من تاريخ إصدارها.
                            </>
                          ) : (
                            <>
                              Annual consideration is{" "}
                              <strong className="inline-flex items-center">
                                <SarAmount amount={contract.annualSar} locale="en" />
                              </strong>{" "}
                              (
                              <strong className="inline-flex items-center">
                                <SarAmount amount={contract.monthlySar} locale="en" />
                              </strong>
                              /month) excluding 15% VAT, payable within thirty (30) calendar days of ZATCA-compliant e-invoice issuance.
                            </>
                          )}
                        </p>
                      </div>

                      {/* First half of clauses on Page 1 with authentic yellow legal highlighter on flagged clauses */}
                      {contract.clauses.slice(0, Math.ceil(contract.clauses.length / 2)).map((cl) => (
                        <div key={cl.id}>
                          <div className="font-bold">
                            {docLang === "ar" ? formatClauseRef(cl.clauseNumber, "ar") : cl.clauseNumber} —{" "}
                            {docLang === "ar" ? cl.title.ar : cl.title.en}:
                          </div>
                          <p
                            className={`mt-1 text-justify ${cl.supersededBy ? "line-through opacity-60" : ""}`}
                            style={
                              cl.flaggedForLegal
                                ? {
                                    backgroundColor: "rgba(254, 240, 138, 0.45)",
                                    padding: "2px 6px",
                                    borderRadius: "2px",
                                  }
                                : undefined
                            }
                          >
                            {docLang === "ar" ? cl.textAr : cl.textEn}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Page 1 Footer */}
                    <div
                      className="relative mt-8 flex items-center justify-between border-t pt-3 text-[11px]"
                      style={{ borderColor: "#CBD5E1", color: "#64748B" }}
                    >
                      <span>{docLang === "ar" ? "الأحرف الأولى للطرفين: ن.ق / م.ط" : "Initials: N.Q / M.T"}</span>
                      <span className="font-mono-num">{docLang === "ar" ? "صفحة 1 من 2" : "Page 1 of 2"}</span>
                    </div>
                  </article>

                  {/* ========== SCANNED PAGE 2 OF 2 (REMAINING CLAUSES + BLUE INK STAMP + SIGNATURES) ========== */}
                  <article
                    dir={docLang === "ar" ? "rtl" : "ltr"}
                    lang={docLang}
                    className="relative overflow-hidden border px-8 py-9 sm:px-11 sm:py-11"
                    style={{
                      backgroundColor: "#FCFBF7",
                      borderColor: "#CBD5E1",
                      color: "#1B2230",
                      boxShadow: "0 14px 36px rgba(10, 15, 28, 0.42), 0 2px 6px rgba(0, 0, 0, 0.25)",
                      transform: "rotate(0.18deg)",
                      fontFamily: docLang === "ar" ? "inherit" : "Georgia, 'Times New Roman', serif",
                    }}
                  >
                    {/* Subtle Scanned Paper Grain */}
                    <svg
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.045]"
                    >
                      <rect width="100%" height="100%" filter={`url(#paper-grain-${contract.id})`} />
                    </svg>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(ellipse at center, transparent 62%, rgba(120, 113, 108, 0.09) 100%)",
                      }}
                    />

                    {/* Running Page 2 Header */}
                    <div
                      className="relative flex items-center justify-between border-b pb-2.5 text-[11px]"
                      style={{ borderColor: "#CBD5E1", color: "#64748B" }}
                    >
                      <span>{docLang === "ar" ? contract.title.ar : contract.title.en}</span>
                      <span dir="ltr" className="font-mono-num">{certId}</span>
                    </div>

                    <div className="relative mt-5 space-y-4 text-[12.5px] leading-[1.95]">
                      {contract.clauses.slice(Math.ceil(contract.clauses.length / 2)).map((cl) => (
                        <div key={cl.id}>
                          <div className="font-bold">
                            {docLang === "ar" ? formatClauseRef(cl.clauseNumber, "ar") : cl.clauseNumber} —{" "}
                            {docLang === "ar" ? cl.title.ar : cl.title.en}:
                          </div>
                          <p
                            className={`mt-1 text-justify ${cl.supersededBy ? "line-through opacity-60" : ""}`}
                            style={
                              cl.flaggedForLegal
                                ? {
                                    backgroundColor: "rgba(254, 240, 138, 0.45)",
                                    padding: "2px 6px",
                                    borderRadius: "2px",
                                  }
                                : undefined
                            }
                          >
                            {docLang === "ar" ? cl.textAr : cl.textEn}
                          </p>
                        </div>
                      ))}

                      <div>
                        <div className="font-bold">
                          {docLang === "ar"
                            ? "المادة الختامية — السرية والقانون الواجب التطبيق ولغة العقد:"
                            : "FINAL ARTICLE — CONFIDENTIALITY, GOVERNING LAW & PRECEDENCE"}
                        </div>
                        <p className="mt-1 text-justify">
                          {docLang === "ar"
                            ? `يلتزم الطرفان بالمحافظة على سرية كافة البيانات طوال مدة العقد ولمدة ثلاث (3) سنوات بعد انتهائه. تخضع هذه الاتفاقية لأنظمة المملكة العربية السعودية، وتختص المحكمة التجارية بمدينة الرياض بالنظر في أي نزاع. وعند أي تعارض بين النسختين يسود النص ${contract.governingLang === "ar" ? "العربي" : "الإنجليزي"} بموجب ${formatClauseRef(contract.precedenceClause, "ar")}.`
                            : `Both Parties shall keep all confidential information strictly protected during the Term and for three (3) years thereafter. Governed by the laws of the Kingdom of Saudi Arabia under the Commercial Court in Riyadh. In case of conflict, the ${contract.governingLang === "ar" ? "Arabic" : "English"} text prevails per ${contract.precedenceClause}.`}
                        </p>
                      </div>
                    </div>

                    {/* Authentic Signatures + Circular Blue Ink Corporate Stamp + Signit DGA QR Seal */}
                    <div className="relative mt-9 border-t-2 border-double pt-6" style={{ borderColor: "#475569" }}>
                      <div className="mb-4 text-center text-[12px] font-bold" style={{ color: "#334155" }}>
                        {docLang === "ar"
                          ? "وإثباتاً لما تقدم، وقّع الطرفان وخَتما هذه الاتفاقية بتاريخ سريانها الموضح أعلاه:"
                          : "IN WITNESS WHEREOF, the Parties have duly signed and stamped this Agreement as of the Effective Date:"}
                      </div>

                      <div className="relative grid grid-cols-2 gap-6 pt-2">
                        {/* Party 1 Signature + Blue Circular Stamp */}
                        <div className="relative">
                          <div className="text-[12px] font-bold" style={{ color: "#0F172A" }}>
                            {docLang === "ar" ? "عن الطرف الأول (سواري للخدمات المدارة)" : "For First Party (Sawari Managed Services)"}
                          </div>
                          <div className="mt-1 text-[11.5px]" style={{ color: "#475569" }}>
                            {docLang === "ar" ? "الاسم: نورة القحطاني · المستشارة القانونية" : "Name: Noura Al-Qahtani · General Counsel"}
                          </div>
                          {/* Handwritten Ink Signature Path 1 */}
                          <svg viewBox="0 0 210 62" className="mt-2 h-12 w-40" aria-label="First party ink signature">
                            <path
                              d="M14 44 C26 16, 38 14, 42 36 C46 50, 56 18, 70 26 C82 32, 74 44, 92 38 C108 32, 120 22, 134 34 C146 44, 166 28, 194 31"
                              fill="none"
                              stroke="#1E3A8A"
                              strokeWidth="2.1"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              opacity="0.88"
                            />
                            <path
                              d="M34 48 C72 44, 124 41, 178 44"
                              fill="none"
                              stroke="#1E3A8A"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                              opacity="0.65"
                            />
                          </svg>
                          <div className="mt-1 border-t border-dashed pt-1 text-[11px]" style={{ borderColor: "#94A3B8", color: "#64748B" }}>
                            {docLang === "ar" ? `تاريخ التوقيع: ${contract.startDate}` : `Signed: ${contract.startDate}`}
                          </div>

                          {/* Authentic Circular Blue Ink Company Stamp */}
                          <svg
                            viewBox="0 0 120 120"
                            className="pointer-events-none absolute -top-2 end-2 h-24 w-24 select-none"
                            style={{ transform: "rotate(-11deg)", opacity: 0.72, mixBlendMode: "multiply" }}
                            aria-hidden="true"
                          >
                            <circle cx="60" cy="60" r="54" fill="none" stroke="#1D4ED8" strokeWidth="2.8" />
                            <circle cx="60" cy="60" r="48" fill="none" stroke="#1D4ED8" strokeWidth="1" strokeDasharray="3 2" />
                            <circle cx="60" cy="60" r="32" fill="none" stroke="#1D4ED8" strokeWidth="1.2" />
                            <text x="60" y="26" textAnchor="middle" fill="#1D4ED8" fontSize="8.5" fontWeight="700">
                              شركة سواري للخدمات المدارة
                            </text>
                            <text x="60" y="57" textAnchor="middle" fill="#1D4ED8" fontSize="9" fontWeight="700">
                              SAWARI
                            </text>
                            <text x="60" y="70" textAnchor="middle" fill="#1D4ED8" fontSize="7.5" fontWeight="600">
                              CR 1010648291
                            </text>
                            <text x="60" y="101" textAnchor="middle" fill="#1D4ED8" fontSize="7.5" fontWeight="700">
                              الرياض · RIYADH
                            </text>
                          </svg>
                        </div>

                        {/* Party 2 Signature */}
                        <div className="relative">
                          <div className="text-[12px] font-bold" style={{ color: "#0F172A" }}>
                            {docLang === "ar" ? `عن الطرف الثاني (${contract.counterparty.ar})` : `For Second Party (${contract.counterparty.en})`}
                          </div>
                          <div className="mt-1 text-[11.5px]" style={{ color: "#475569" }}>
                            {docLang === "ar" ? "المفوّض بالتوقيع · الإدارة التنفيذية" : "Authorized Signatory · Executive Management"}
                          </div>
                          {/* Handwritten Ink Signature Path 2 */}
                          <svg viewBox="0 0 210 62" className="mt-2 h-12 w-40" aria-label="Second party ink signature">
                            <path
                              d="M18 38 C32 10, 48 52, 62 24 C74 8, 84 44, 102 32 C118 22, 126 42, 146 28 C160 18, 174 36, 192 26"
                              fill="none"
                              stroke="#0F172A"
                              strokeWidth="2.1"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              opacity="0.82"
                            />
                            <path
                              d="M28 50 C88 45, 134 49, 186 41"
                              fill="none"
                              stroke="#0F172A"
                              strokeWidth="1.1"
                              strokeLinecap="round"
                              opacity="0.55"
                            />
                          </svg>
                          <div className="mt-1 border-t border-dashed pt-1 text-[11px]" style={{ borderColor: "#94A3B8", color: "#64748B" }}>
                            {docLang === "ar" ? `تاريخ التوقيع: ${contract.startDate}` : `Signed: ${contract.startDate}`}
                          </div>
                        </div>
                      </div>

                      {/* Bottom Electronic Seal Strip (Signit DGA Audit Footer) */}
                      <div
                        className="mt-6 flex items-center justify-between gap-3 border-t pt-3 text-[11px]"
                        style={{ borderColor: "#CBD5E1", color: "#475569" }}
                      >
                        <div className="flex items-center gap-2.5">
                          {/* Mini Deterministic Verification QR Matrix */}
                          <svg viewBox="0 0 28 28" className="h-8 w-8 shrink-0" aria-hidden="true">
                            <rect width="28" height="28" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
                            <rect x="3" y="3" width="7" height="7" fill="#0F172A" />
                            <rect x="5" y="5" width="3" height="3" fill="#FFFFFF" />
                            <rect x="18" y="3" width="7" height="7" fill="#0F172A" />
                            <rect x="20" y="5" width="3" height="3" fill="#FFFFFF" />
                            <rect x="3" y="18" width="7" height="7" fill="#0F172A" />
                            <rect x="5" y="20" width="3" height="3" fill="#FFFFFF" />
                            <rect x="12" y="4" width="2" height="4" fill="#0F172A" />
                            <rect x="12" y="12" width="4" height="4" fill="#0F172A" />
                            <rect x="18" y="13" width="3" height="3" fill="#0F172A" />
                            <rect x="22" y="18" width="3" height="6" fill="#0F172A" />
                            <rect x="13" y="20" width="6" height="3" fill="#0F172A" />
                          </svg>
                          <div>
                            <div className="font-semibold" style={{ color: "#047857" }}>
                              {docLang === "ar"
                                ? "مُوثّق إلكترونياً عبر منصة Signit (مرخّص من هيئة الحكومة الرقمية)"
                                : "Digitally Sealed via Signit (DGA-Licensed Trust Service)"}
                            </div>
                            <div dir="ltr" className="font-mono-num text-[10.5px]" style={{ color: "#64748B" }}>
                              SHA-256 Ref: {certId} · OCR {Math.round((contract.ocrConfidence ?? 0.96) * 100)}%
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-num shrink-0">{docLang === "ar" ? "صفحة 2 من 2" : "Page 2 of 2"}</span>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
