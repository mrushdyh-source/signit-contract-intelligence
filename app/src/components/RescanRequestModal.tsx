"use client";

import { useState } from "react";
import { CheckCircle2, FileCheck2, Loader2, Mail, Send, ShieldAlert, X } from "lucide-react";
import { Contract } from "@/types/domain";
import { useAppStore } from "@/store/useAppStore";
import { t } from "@/lib/i18n";
import { formatActorName } from "@/lib/formatters";
import { SarAmount } from "./SarCurrency";

interface Props {
  contract: Contract | null;
  onClose: () => void;
  onResolvedOpenClauses?: (contractId: string) => void;
}

export function RescanRequestModal({ contract, onClose, onResolvedOpenClauses }: Props) {
  const { locale, activePersona, requestScanReupload, resolveExcludedScan } = useAppStore();
  const [tab, setTab] = useState<"email" | "replace">("email");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentResult, setSentResult] = useState<{
    delivered: boolean;
    recipientEmail: string;
    uploadUrl: string;
  } | null>(null);

  if (!contract) return null;

  const materiality = contract.excludedMaterialitySar ?? contract.annualSar ?? 0;

  async function handleSendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!contract || !name.trim() || !role.trim() || !email.trim()) return;
    setBusy(true);
    setError(null);
    setSentResult(null);

    try {
      const requestedBy = activePersona ? formatActorName(activePersona, locale) : "Sawari Legal";
      const res = await fetch("/api/dispatch/rescan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contractId: contract.id,
          recipientName: name.trim(),
          recipientRole: role.trim(),
          recipientEmail: email.trim(),
          locale,
          requestedBy,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(locale === "ar" ? json.errorAr || json.error : json.error);
        return;
      }

      requestScanReupload(contract.id, {
        name: name.trim(),
        role: role.trim(),
        email: email.trim(),
        dispatchId: json.dispatchId,
      });

      setSentResult({
        delivered: Boolean(json.delivered),
        recipientEmail: email.trim(),
        uploadUrl: json.uploadUrl,
      });
    } catch {
      setError(
        t(
          locale,
          "Could not reach the email dispatch service. Please retry.",
          "تعذر الاتصال بخدمة البريد الإلكتروني. يرجى المحاولة مجدداً."
        )
      );
    } finally {
      setBusy(false);
    }
  }

  function handleReplaceFromVault() {
    if (!contract) return;
    const id = contract.id;
    resolveExcludedScan(id);
    onClose();
    if (onResolvedOpenClauses) {
      onResolvedOpenClauses(id);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10, 15, 28, 0.45)" }}
      data-testid="rescan-request-modal"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border"
        style={{
          backgroundColor: "var(--sheet)",
          borderColor: "var(--hairline-strong)",
          boxShadow: "0 20px 50px rgba(10,15,28,0.22)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b px-6 py-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--risk)" }}>
              <ShieldAlert size={14} strokeWidth={1.7} />
              {t(locale, "Unreadable Scan Resolution", "معالجة ملف العقد غير الواضح")}
            </div>
            <h2 className="mt-1 text-base font-semibold" style={{ color: "var(--ink)" }}>
              {t(locale, contract.counterparty.en, contract.counterparty.ar)}
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: "var(--ink-muted)" }}>
              {t(locale, "Currently excluded from portfolio totals:", "مستبعد حالياً من إجمالي المحفظة:")}{" "}
              <span className="font-semibold" style={{ color: "var(--risk)" }}>
                <SarAmount amount={materiality} locale={locale} />
              </span>{" "}
              · OCR {Math.round((contract.ocrConfidence ?? 0.41) * 100)}%
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close clean scan modal"
            className="rounded-md border p-1.5 hover:bg-[var(--ground)]"
            style={{ borderColor: "var(--hairline-strong)", color: "var(--ink-muted)" }}
          >
            <X size={15} strokeWidth={1.6} />
          </button>
        </div>

        {/* Segmented Mode Switcher */}
        <div className="border-b px-6 py-3" style={{ backgroundColor: "var(--ground)" }}>
          <div className="grid grid-cols-2 gap-2 rounded-lg border p-1" style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline)" }}>
            <button
              type="button"
              data-testid="rescan-tab-email"
              onClick={() => setTab("email")}
              className="flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: tab === "email" ? "var(--rail-bg)" : "transparent",
                color: tab === "email" ? "#FFFFFF" : "var(--ink-muted)",
              }}
            >
              <Mail size={13} strokeWidth={1.6} />
              {t(locale, "Request via Email", "إرسال طلب بالبريد")}
            </button>
            <button
              type="button"
              data-testid="rescan-tab-replace"
              onClick={() => setTab("replace")}
              className="flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: tab === "replace" ? "var(--rail-bg)" : "transparent",
                color: tab === "replace" ? "#FFFFFF" : "var(--ink-muted)",
              }}
            >
              <FileCheck2 size={13} strokeWidth={1.6} />
              {t(locale, "Replace from Signit Vault", "استبدال بنسخة واضحة")}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          {contract.reScanRequestedTo?.status && !sentResult && (
            <div
              data-testid="rescan-live-status"
              className="mb-4 rounded-md border px-3 py-2 text-[12.5px] font-medium"
              style={{
                borderColor:
                  contract.reScanRequestedTo.status === "uploaded_clean"
                    ? "var(--verified-border)"
                    : contract.reScanRequestedTo.status === "in_progress"
                    ? "var(--accent)"
                    : contract.reScanRequestedTo.status === "unavailable"
                    ? "var(--risk-border)"
                    : "var(--caution-border)",
                backgroundColor:
                  contract.reScanRequestedTo.status === "uploaded_clean"
                    ? "var(--verified-tint)"
                    : contract.reScanRequestedTo.status === "in_progress"
                    ? "var(--accent-tint)"
                    : contract.reScanRequestedTo.status === "unavailable"
                    ? "var(--risk-tint)"
                    : "var(--caution-tint)",
                color:
                  contract.reScanRequestedTo.status === "uploaded_clean"
                    ? "var(--verified)"
                    : contract.reScanRequestedTo.status === "in_progress"
                    ? "var(--accent)"
                    : contract.reScanRequestedTo.status === "unavailable"
                    ? "var(--risk)"
                    : "var(--caution)",
              }}
            >
              {contract.reScanRequestedTo.status === "uploaded_clean"
                ? t(
                    locale,
                    `Clean copy already indexed by ${contract.reScanRequestedTo.name} via Email (OCR 98%)`,
                    `تم اعتماد وإدراج النسخة الواضحة بواسطة ${contract.reScanRequestedTo.name} عبر البريد (دقة 98%)`
                  )
                : contract.reScanRequestedTo.status === "in_progress"
                ? t(
                    locale,
                    `Live email reply from ${contract.reScanRequestedTo.name}: Sourcing clean copy`,
                    `رد مباشر عبر البريد من ${contract.reScanRequestedTo.name}: جارٍ تجهيز النسخة الواضحة`
                  )
                : contract.reScanRequestedTo.status === "unavailable"
                ? t(
                    locale,
                    `Live email reply from ${contract.reScanRequestedTo.name}: Copy unavailable — escalated to Legal`,
                    `رد مباشر عبر البريد من ${contract.reScanRequestedTo.name}: النسخة غير متوفرة — مرفوعة للإدارة القانونية`
                  )
                : t(
                    locale,
                    `Request sent to ${contract.reScanRequestedTo.name} — awaiting email reply`,
                    `تم إرسال الطلب إلى ${contract.reScanRequestedTo.name} — بانتظار الرد عبر البريد`
                  )}
            </div>
          )}
          {tab === "email" ? (
            <form onSubmit={(e) => void handleSendEmail(e)} className="space-y-3 text-xs">
              <p className="leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                {t(
                  locale,
                  "Send an interactive email to Procurement or the vendor contact requesting a clean signed PDF (you can test with your own email address).",
                  "أرسل بريداً تفاعلياً إلى إدارة المشتريات أو ممثل المورّد لطلب نسخة واضحة ومقروءة من العقد (يمكنك التجربة ببريدك الإلكتروني)."
                )}
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={name}
                  data-testid="rescan-name-input"
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t(locale, "Recipient name", "اسم المستلم (مثال: خالد الحربي)")}
                  className="rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
                />
                <input
                  type="text"
                  required
                  value={role}
                  data-testid="rescan-role-input"
                  onChange={(e) => setRole(e.target.value)}
                  placeholder={t(locale, "Role (e.g., Procurement / Vendor)", "الوظيفة (مثال: المشتريات / المورّد)")}
                  className="rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
                />
              </div>

              <input
                type="email"
                required
                dir="ltr"
                value={email}
                data-testid="rescan-email-input"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
              />

              {error && (
                <div className="text-[12px] font-medium" style={{ color: "var(--risk)" }}>
                  {error}
                </div>
              )}

              {sentResult && (
                <div
                  data-testid="rescan-sent-banner"
                  className="rounded-md border p-3 text-[12.5px] leading-relaxed"
                  style={{
                    borderColor: sentResult.delivered ? "var(--verified-border)" : "var(--caution-border)",
                    backgroundColor: sentResult.delivered ? "var(--verified-tint)" : "var(--caution-tint)",
                    color: sentResult.delivered ? "var(--verified)" : "var(--caution)",
                  }}
                >
                  <div className="font-semibold">
                    {sentResult.delivered
                      ? t(
                          locale,
                          `Clean copy request sent to ${sentResult.recipientEmail}`,
                          `تم إرسال طلب النسخة الواضحة إلى ${sentResult.recipientEmail}`
                        )
                      : t(
                          locale,
                          "Request logged — open the upload link directly to test:",
                          "تم تسجيل الطلب — يمكنك تجربة رابط الاستبدال مباشرة:"
                        )}
                  </div>
                  <p className="mt-1 opacity-90">
                    {t(
                      locale,
                      "The recipient can reply with one click in the email: Attach Clean Copy, Sourcing Copy, or Copy Unavailable (Escalate to Legal) — status updates live here.",
                      "يمكن للمستلم الرد بضغطة واحدة من البريد: اعتماد النسخة الواضحة، أو جارٍ التجهيز، أو غير متوفرة (رفع للقانونية) — وتتحدث الحالة هنا فوراً."
                    )}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-medium hover:underline"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {t(locale, "Close", "إغلاق")}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  data-testid="rescan-send-btn"
                  className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                  style={{ backgroundColor: "var(--rail-bg)" }}
                >
                  {busy ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} strokeWidth={1.6} />}
                  {t(locale, "Send Request Email", "إرسال طلب النسخة بالبريد")}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 text-xs">
              <p className="leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                {t(
                  locale,
                  "Replace this blurry scan immediately with the clean original PDF archived in Signit Vault to index its clauses and include its value in active totals.",
                  "استبدل النسخة غير المقروءة فوراً بالنسخة الأصلية الموقّعة في خزينة Signit لاستخراج بنودها وإدراج قيمتها في إجمالي المحفظة النشطة."
                )}
              </p>

              <div
                className="rounded-lg border p-4"
                style={{ backgroundColor: "var(--verified-tint)", borderColor: "var(--verified-border)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold" style={{ color: "var(--verified)" }}>
                    <CheckCircle2 size={15} strokeWidth={1.7} />
                    {t(locale, "Clean Signed Copy Ready in Signit Vault", "نسخة أصلية واضحة جاهزة في خزينة Signit")}
                  </div>
                  <span className="font-mono-num rounded bg-white px-2 py-0.5 text-[11.5px] font-semibold" style={{ color: "var(--verified)" }}>
                    OCR 98%
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-[12.5px]" style={{ color: "var(--ink)" }}>
                  <div>
                    {t(locale, "Counterparty:", "الطرف المتعاقد:")}{" "}
                    <span className="font-semibold">{t(locale, contract.counterparty.en, contract.counterparty.ar)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span>{t(locale, "Value added back to Active Portfolio:", "القيمة التي ستُضاف لإجمالي المحفظة:")}</span>
                    <span className="font-semibold">
                      <SarAmount amount={materiality} locale={locale} />
                    </span>
                  </div>
                  <div style={{ color: "var(--ink-muted)" }}>
                    {t(
                      locale,
                      "Extracts Clause 5.1 (4h emergency response) & Clause 12.1 (60-day renewal notice).",
                      "يستخرج البند 5.1 (استجابة طارئة خلال 4 ساعات) والبند 12.1 (إشعار تجديد قبل 60 يوماً)."
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-medium hover:underline"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {t(locale, "Cancel", "إلغاء")}
                </button>
                <button
                  type="button"
                  data-testid="rescan-replace-confirm-btn"
                  onClick={handleReplaceFromVault}
                  className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: "var(--verified)" }}
                >
                  <FileCheck2 size={14} strokeWidth={1.6} />
                  {t(locale, "Index Clean Copy Now", "اعتماد النسخة وإدراجها في المحفظة")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
