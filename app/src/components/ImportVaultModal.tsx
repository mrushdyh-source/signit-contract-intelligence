"use client";

import { useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, FileText, FolderOpen, Loader2, Upload, X } from "lucide-react";
import { Contract, Locale, VaultImportItem } from "@/types/domain";
import { VAULT_IMPORT_ITEMS } from "@/data/contracts";
import { ApiEnvelope, ExtractOutput } from "@/ai/types";
import { t } from "@/lib/i18n";

interface Props {
  open: boolean;
  locale: Locale;
  importedIds: string[];
  onImportComplete: (contract: Contract) => void;
  onClose: () => void;
}

export function ImportVaultModal({ open, locale, importedIds, onImportComplete, onClose }: Props) {
  const [tab, setTab] = useState<"vault" | "upload">("vault");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [lastOutcome, setLastOutcome] = useState<{
    fileName: string;
    result: ApiEnvelope<ExtractOutput>;
  } | null>(null);
  const [localText, setLocalText] = useState("");
  const [localName, setLocalName] = useState("");
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  async function handleVaultPick(item: VaultImportItem) {
    setBusyId(item.id);
    try {
      const res = await fetch("/api/ai/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: item.rawTextExcerpt,
          ocrConfidence: item.ocrConfidence,
        }),
      });
      const json = (await res.json()) as ApiEnvelope<ExtractOutput>;
      setLastOutcome({ fileName: item.fileName, result: json });
      onImportComplete(item.contractPayload);
    } finally {
      setBusyId(null);
    }
  }

  async function handleLocalUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadNote(null);
    setLocalName(file.name);
    if (file.name.toLowerCase().endsWith(".pdf")) {
      // Extract plain ASCII/UTF-8 text strings if uncompressed, otherwise guide user cleanly
      const buf = await file.text();
      const readable = buf.replace(/[^\u0600-\u06FFa-zA-Z0-9\s.,:%()-]/g, " ").replace(/\s+/g, " ").trim();
      if (readable.length >= 120) {
        setLocalText(readable.slice(0, 8000));
      } else {
        setLocalText("");
        setUploadNote(
          t(
            locale,
            "Scanned or compressed PDF detected. Paste the contract text below or select a signed PDF from the Signit Vault tab.",
            "الملف بصيغة PDF ممسوح أو مضغوط. يرجى لصق نص العقد في الخانة أدناه أو اختيار نسخة موقّعة من تبويب أرشيف Signit."
          )
        );
      }
      return;
    }
    const text = await file.text();
    setLocalText(text.slice(0, 8000));
  }

  function formatResidencyLabel(val: ExtractOutput["dataResidency"]): { ar: string; en: string } {
    if (val === "ksa_only") return { ar: "داخل المملكة العربية السعودية", en: "Inside Saudi Arabia (KSA-Only)" };
    if (val === "outside_ksa") return { ar: "خارج المملكة (يلزم مراجعة)", en: "Outside KSA (Flag DPO)" };
    if (val === "silent") return { ar: "غير مذكور في النص", en: "Silent on residency" };
    if (val === "unreadable") return { ar: "ملف غير مقروء", en: "Unreadable scan" };
    return { ar: "لا ينطبق", en: "Not applicable" };
  }

  async function submitLocalExtract() {
    if (!localText.trim()) return;
    setBusyId("local");
    try {
      const res = await fetch("/api/ai/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: localText, ocrConfidence: 0.96 }),
      });
      const json = (await res.json()) as ApiEnvelope<ExtractOutput>;
      setLastOutcome({ fileName: localName || "Uploaded_Contract.txt", result: json });
      const d = json.data;
      const extractedAnnual = typeof d.annualSar === "number" && d.annualSar > 0 ? d.annualSar : 0;
      const validIso = (v?: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
      const startDate = validIso(d.startDate) ?? "2026-12-10";
      const endDate = validIso(d.endDate) ?? "2027-12-09";
      const extractedCategory = d.category && d.category.trim() ? d.category.trim() : "procurement_supply";
      const categoryLabel =
        d.categoryLabelAr || d.categoryLabelEn
          ? {
              ar: d.categoryLabelAr || extractedCategory,
              en: d.categoryLabelEn || extractedCategory,
            }
          : undefined;

      const customContract: Contract = {
        id: `UPL-${String(Date.now()).slice(-3)}`,
        direction: d.direction ?? "expense",
        title: { ar: d.titleAr, en: d.titleEn },
        counterparty: { ar: d.counterpartyAr, en: d.counterpartyEn },
        category: extractedCategory,
        categoryLabel,
        annualSar: d.status === "excluded_scan" ? 0 : extractedAnnual,
        monthlySar: d.status === "excluded_scan" ? 0 : Math.round(extractedAnnual / 12),
        excludedMaterialitySar: d.status === "excluded_scan" ? extractedAnnual || undefined : undefined,
        startDate,
        endDate,
        governingLang: d.governingLang,
        precedenceClause: d.precedenceClause,
        noticeDaysGoverning: d.noticeDaysGoverning,
        noticeCutoffDate: "2027-09-10",
        deliveryMethod: "registered_mail",
        deliveryClauseRef: "Notice Clause",
        autoRenewYears: 1,
        autoRenewUpliftPct: 5,
        dataResidency: d.dataResidency,
        residencyDetail: formatResidencyLabel(d.dataResidency),
        breachNoticeHours: d.breachNoticeHours,
        slaUptimePct: d.slaUptimePct,
        verificationState: d.status === "excluded_scan" ? "excluded_scan" : "needs_review",
        ocrConfidence: d.status === "excluded_scan" ? 0.35 : 0.96,
        clauses:
          d.status === "excluded_scan"
            ? []
            : [
                {
                  id: `UPL-CL-1`,
                  clauseNumber: d.precedenceClause,
                  topic: "residency",
                  title: { ar: "البند المستخرج من الملف المرفوع", en: "Extracted Clause from Uploaded File" },
                  textAr: localText.slice(0, 600),
                  textEn: localText.slice(0, 600),
                  governingLang: d.governingLang,
                  confidence: 0.84,
                  flaggedForLegal: true,
                },
              ],
        obligations: [],
      };
      onImportComplete(customContract);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(11, 18, 32, 0.32)" }}
      data-testid="import-vault-modal"
    >
      <div
        className="w-full max-w-2xl rounded-md border"
        style={{
          backgroundColor: "var(--sheet)",
          borderColor: "var(--hairline-strong)",
          boxShadow: "0 12px 32px rgba(11, 18, 32, 0.08)",
        }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--hairline)" }}>
          <div>
            <h2 className="text-base font-semibold">
              {t(locale, "Import Contract — Live Extraction Pipeline", "إضافة عقد — استخراج الالتزامات تلقائياً")}
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              {t(
                locale,
                "Pick from Signit Signed Vault / Drive or upload a local text contract to trigger live Day-0 Handover.",
                "اختر من أرشيف Signit الموقّع أو Drive أو ارفع ملف عقد من جهازك لتحليل التزاماته فوراً."
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border p-1.5"
            style={{ borderColor: "var(--hairline-strong)" }}
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b px-5 text-xs font-semibold" style={{ borderColor: "var(--hairline)" }}>
          <button
            type="button"
            onClick={() => setTab("vault")}
            className="flex items-center gap-1.5 border-b-2 px-3 py-2.5"
            style={{
              borderColor: tab === "vault" ? "var(--accent)" : "transparent",
              color: tab === "vault" ? "var(--accent)" : "var(--ink-muted)",
            }}
          >
            <FolderOpen size={14} strokeWidth={1.5} />
            {t(locale, "Signit Signed Vault / Drive", "أرشيف Signit الموقّع / Drive")}
          </button>
          <button
            type="button"
            onClick={() => setTab("upload")}
            className="flex items-center gap-1.5 border-b-2 px-3 py-2.5"
            style={{
              borderColor: tab === "upload" ? "var(--accent)" : "transparent",
              color: tab === "upload" ? "var(--accent)" : "var(--ink-muted)",
            }}
          >
            <Upload size={14} strokeWidth={1.5} />
            {t(locale, "Upload Local File", "رفع ملف من الجهاز")}
          </button>
        </div>

        <div className="p-5">
          {tab === "vault" ? (
            <div className="divide-y rounded border" style={{ borderColor: "var(--hairline-strong)" }}>
              {VAULT_IMPORT_ITEMS.map((item) => {
                const already = importedIds.includes(item.id);
                const isBusy = busyId === item.id;
                return (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span dir="ltr" className="font-mono-num font-semibold" style={{ color: "var(--accent)" }}>
                          {item.id}
                        </span>
                        <span style={{ color: "var(--ink-muted)" }}>
                          · {t(locale, item.sourceLabel.en, item.sourceLabel.ar)}
                        </span>
                        <span className="font-mono-num" style={{ color: "var(--ink-subtle)" }}>
                          · {t(
                            locale,
                            `${item.pageCount}p · OCR ${Math.round(item.ocrConfidence * 100)}%`,
                            `${item.pageCount} صفحات · دقة القراءة ${Math.round(item.ocrConfidence * 100)}%`
                          )}
                        </span>
                      </div>
                      <div dir="ltr" className="font-mono-num mt-1 truncate text-xs font-medium">
                        {item.fileName}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      data-testid={`import-vault-${item.id}`}
                      onClick={() => handleVaultPick(item)}
                      className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                      style={{ backgroundColor: already ? "var(--verified)" : "var(--accent)" }}
                    >
                      {isBusy ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : already ? (
                        <CheckCircle2 size={13} strokeWidth={1.5} />
                      ) : null}
                      {already
                        ? t(locale, "Imported (Re-run)", "مُضاف (إعادة التحليل)")
                        : t(locale, "Extract & Import", "استخراج وإضافة")}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3.5">
              {/* Styled Arabic/English File Dropzone (Replaces ugly browser-native file input) */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.pdf"
                onChange={handleLocalUpload}
                className="hidden"
              />
              <button
                type="button"
                data-testid="custom-file-upload-btn"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed px-4 py-5 text-center transition-colors hover:border-[var(--accent)] hover:bg-[var(--ground)]"
                style={{
                  borderColor: localName ? "var(--verified-border)" : "var(--hairline-strong)",
                  backgroundColor: localName ? "var(--verified-tint)" : "var(--ground)",
                }}
              >
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: localName ? "#FFFFFF" : "var(--sheet)",
                    color: localName ? "var(--verified)" : "var(--accent)",
                  }}
                >
                  {localName ? <FileText size={17} strokeWidth={1.7} /> : <Upload size={17} strokeWidth={1.7} />}
                </div>
                <div className="text-xs font-semibold" style={{ color: "var(--ink)" }}>
                  {localName
                    ? localName
                    : t(locale, "Choose a contract file from your device", "اضغط لاختيار ملف عقد من جهازك")}
                </div>
                <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  {localName
                    ? t(locale, "File loaded — click to replace or run extraction below", "تم تحميل الملف — اضغط للاستبدال أو ابدأ التحليل أدناه")
                    : t(locale, "Supports TXT, MD, or text PDF · Or paste text directly below", "يدعم ملفات TXT و MD و PDF النصي · أو الصق النص مباشرة بالأسفل")}
                </div>
              </button>

              {uploadNote && (
                <div
                  className="rounded-md border px-3 py-2 text-[11px]"
                  style={{ backgroundColor: "var(--caution-tint)", borderColor: "var(--caution-border)", color: "var(--caution)" }}
                >
                  {uploadNote}
                </div>
              )}

              <textarea
                rows={5}
                value={localText}
                data-testid="local-contract-textarea"
                onChange={(e) => setLocalText(e.target.value)}
                placeholder={t(
                  locale,
                  "Or paste Arabic / English contract text here (min 80 chars for quality gate)...",
                  "أو الصق نص العقد بالعربية أو الإنجليزية هنا (80 حرفاً على الأقل)..."
                )}
                className="w-full rounded-lg border p-3 text-xs outline-none focus:border-[var(--accent)]"
                style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
              />
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px]" style={{ color: "var(--ink-subtle)" }}>
                  {localText.trim().length > 0
                    ? t(
                        locale,
                        `${localText.trim().length} characters ready for live AI extraction`,
                        `${localText.trim().length} حرفاً جاهزاً للاستخراج والإضافة للمحفظة`
                      )
                    : t(
                        locale,
                        "Extracted contracts appear immediately in Contracts Vault & Legal Queue.",
                        "يظهر العقد المُضاف فوراً في سجل العقود وقائمة المراجعة والبحث."
                      )}
                </span>
                <button
                  type="button"
                  disabled={busyId === "local" || !localText.trim()}
                  data-testid="submit-local-extract-btn"
                  onClick={submitLocalExtract}
                  className="inline-flex shrink-0 items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-45"
                  style={{ backgroundColor: "var(--rail-bg)" }}
                >
                  {busyId === "local" && <Loader2 size={13} className="animate-spin" />}
                  {t(locale, "Extract & Add to Portfolio", "تحليل العقد وإضافته للنظام")}
                </button>
              </div>
            </div>
          )}

          {/* Extraction Outcome Telemetry */}
          {lastOutcome && (
            <div
              className="mt-4 rounded border p-3.5 text-xs"
              style={{
                borderColor: "var(--hairline-strong)",
                backgroundColor:
                  lastOutcome.result.data.status === "excluded_scan" ? "var(--risk-tint)" : "var(--verified-tint)",
              }}
            >
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  {lastOutcome.result.data.status === "excluded_scan" ? (
                    <AlertTriangle size={14} strokeWidth={1.5} style={{ color: "var(--risk)" }} />
                  ) : (
                    <CheckCircle2 size={14} strokeWidth={1.5} style={{ color: "var(--verified)" }} />
                  )}
                  {lastOutcome.fileName}
                </span>
                <span dir="ltr" className="font-mono-num text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  {lastOutcome.result.meta.provider} · {lastOutcome.result.meta.latencyMs}ms
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2" style={{ color: "var(--ink)" }}>
                <span>
                  {lastOutcome.result.data.status === "excluded_scan"
                    ? t(
                        locale,
                        "Rejected by Stage-0 Quality Gate (0 LLM calls). Added to Excluded Scans with preserved ERP/PO materiality.",
                        "تم رفض الملف لانخفاض وضوح المسح الضوئي، وأُضيف إلى قائمة الملفات المستبعدة مع حفظ قيمته التقديرية."
                      )
                    : t(
                        locale,
                        `Added to portfolio under "${lastOutcome.result.data.categoryLabelEn ?? "Contract"}"! Extracted ${lastOutcome.result.data.commitmentsCount} commitments (${lastOutcome.result.data.autoVerifiedCount} auto-verified, ${lastOutcome.result.data.flaggedForLegalCount} for Legal review) — filters updated automatically.`,
                        `تمت إضافة العقد تحت تصنيف «${lastOutcome.result.data.categoryLabelAr ?? "عقد تجاري"}»! استُخرج ${lastOutcome.result.data.commitmentsCount} التزاماً (${lastOutcome.result.data.autoVerifiedCount} معتمدة تلقائياً، و${lastOutcome.result.data.flaggedForLegalCount} للمراجعة القانونية) وتحدّثت الفلاتر تلقائياً.`
                      )}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="shrink-0 font-semibold underline"
                  style={{ color: "var(--accent)" }}
                >
                  {t(locale, "View in Workspace →", "عرض في النظام ←")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
