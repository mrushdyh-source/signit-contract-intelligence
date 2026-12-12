"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardCheck, Loader2, Mail, Send, X } from "lucide-react";
import { MajedTask, TODAY_ISO } from "@/types/domain";
import { useAppStore } from "@/store/useAppStore";
import { PERSONAS, t } from "@/lib/i18n";
import { formatClauseRef } from "@/lib/formatters";
import { SarAmount } from "./SarCurrency";

export interface ActionDraft {
  contractId: string;
  clauseNumber: string;
  kind: MajedTask["kind"];
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  amountSar?: number;
  dueDate?: string;
}

interface Props {
  open: boolean;
  draft: ActionDraft | null;
  onClose: () => void;
  onCreated?: (goToActions?: boolean) => void;
}

function defaultDueDate(): string {
  const d = new Date(`${TODAY_ISO}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 14);
  return d.toISOString().slice(0, 10);
}

export function CreateActionModal({ open, draft, onClose, onCreated }: Props) {
  const { locale, activePersona, contracts, createActionTask, assignTaskRecipient } = useAppStore();
  const readableContracts = contracts.filter((c) => c.verificationState !== "excluded_scan");

  const [contractId, setContractId] = useState(draft?.contractId || readableContracts[0]?.id || "CNT-01");
  const [clauseNumber, setClauseNumber] = useState(draft?.clauseNumber || "General");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [dueDate, setDueDate] = useState(defaultDueDate());
  const [assigneeName, setAssigneeName] = useState("");
  const [assigneeRole, setAssigneeRole] = useState("");
  const [assigneeEmail, setAssigneeEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultBanner, setResultBanner] = useState<{ sentEmail: boolean; recipientEmail?: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setResultBanner(null);
    setAssigneeName("");
    setAssigneeRole("");
    setAssigneeEmail("");
    if (draft) {
      setContractId(draft.contractId);
      setClauseNumber(draft.clauseNumber || "General");
      setTitle(locale === "ar" ? draft.titleAr : draft.titleEn);
      setBody(locale === "ar" ? draft.bodyAr : draft.bodyEn);
      setDueDate(draft.dueDate || defaultDueDate());
    } else {
      const first = readableContracts[0];
      setContractId(first?.id ?? "CNT-01");
      setClauseNumber(first?.clauses[0]?.clauseNumber ?? "General");
      setTitle("");
      setBody("");
      setDueDate(defaultDueDate());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, draft, locale]);

  if (!open) return null;

  const selectedContract = contracts.find((c) => c.id === contractId) ?? readableContracts[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim() || !selectedContract) return;
    setError(null);

    const hasEmail = assigneeEmail.trim().length > 0;
    if (hasEmail && (!assigneeName.trim() || !assigneeRole.trim())) {
      setError(
        t(
          locale,
          "Enter the owner's name and role alongside their email address.",
          "يرجى إدخال اسم المسؤول ووظيفته مع البريد الإلكتروني."
        )
      );
      return;
    }

    setBusy(true);
    try {
      const titleEn = draft ? (locale === "en" ? title.trim() : draft.titleEn) : title.trim();
      const titleAr = draft ? (locale === "ar" ? title.trim() : draft.titleAr) : title.trim();
      const bodyEn = draft ? (locale === "en" ? body.trim() : draft.bodyEn) : body.trim();
      const bodyAr = draft ? (locale === "ar" ? body.trim() : draft.bodyAr) : body.trim();

      const created = createActionTask({
        contractId: selectedContract.id,
        clauseNumber: clauseNumber.trim() || "General",
        kind: draft?.kind ?? "custom_action",
        titleEn,
        titleAr,
        bodyEn,
        bodyAr,
        amountSar: draft?.amountSar,
        dueDate,
        assigneeName: assigneeName.trim() || undefined,
        assigneeRole: assigneeRole.trim() || undefined,
        assigneeEmail: hasEmail ? assigneeEmail.trim() : undefined,
        dispatchChannel: hasEmail ? "email" : undefined,
      });

      if (hasEmail) {
        const sender = PERSONAS[activePersona ?? "noura"];
        const res = await fetch("/api/dispatch/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            taskId: created.id,
            assigneeName: assigneeName.trim(),
            assigneeRole: assigneeRole.trim(),
            assigneeEmail: assigneeEmail.trim(),
            locale,
            senderName: locale === "ar" ? sender.nameAr : sender.nameEn,
            customTask: {
              contractId: selectedContract.id,
              contractNameEn: selectedContract.counterparty.en,
              contractNameAr: selectedContract.counterparty.ar,
              clauseNumber: created.clauseNumber,
              titleEn: created.title.en,
              titleAr: created.title.ar,
              bodyEn: created.body.en,
              bodyAr: created.body.ar,
              amountSar: created.amountSar,
              dueDate: created.dueDate,
              daysLeft: created.daysLeft,
            },
          }),
        });
        const json = (await res.json()) as {
          ok?: boolean;
          delivered?: boolean;
          dispatchId?: string;
          error?: { en: string; ar: string };
        };
        if (res.ok && json.ok && json.dispatchId) {
          assignTaskRecipient(created.id, {
            name: assigneeName.trim(),
            role: assigneeRole.trim(),
            email: assigneeEmail.trim(),
            dispatchId: json.dispatchId,
            channel: "email",
          });
          setResultBanner({ sentEmail: Boolean(json.delivered), recipientEmail: assigneeEmail.trim() });
        } else {
          setError(
            json.error
              ? t(locale, json.error.en, json.error.ar)
              : t(locale, "Saved to Actions Queue, but email delivery could not complete.", "تم حفظ التكليف في السجل، لكن تعذر إرسال البريد.")
          );
          return;
        }
      } else {
        setResultBanner({ sentEmail: false });
      }
    } catch {
      setError(
        t(locale, "Could not complete request. Please try again.", "تعذر إتمام الطلب. يرجى المحاولة مجدداً.")
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10, 15, 28, 0.48)" }}
      data-testid="create-action-modal"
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
        <div className="flex items-start justify-between gap-3 border-b px-6 py-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--accent)" }}>
              <ClipboardCheck size={14} strokeWidth={1.7} />
              {t(locale, "Assign Action & Follow-up", "إنشاء تكليف وتعيين مسؤول")}
            </div>
            {selectedContract && (
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs" style={{ color: "var(--ink-muted)" }}>
                <span className="font-semibold" style={{ color: "var(--ink)" }}>
                  {t(locale, selectedContract.counterparty.en, selectedContract.counterparty.ar)}
                </span>
                {clauseNumber && clauseNumber !== "General" && (
                  <span>· {formatClauseRef(clauseNumber, locale)}</span>
                )}
                {typeof draft?.amountSar === "number" && draft.amountSar > 0 && (
                  <span className="inline-flex items-center gap-1 font-semibold" style={{ color: "var(--risk)" }}>
                    <span>·</span>
                    <SarAmount amount={draft.amountSar} locale={locale} />
                  </span>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close action modal"
            className="rounded-md border p-1.5 hover:bg-[var(--ground)]"
            style={{ borderColor: "var(--hairline-strong)", color: "var(--ink-muted)" }}
          >
            <X size={15} strokeWidth={1.6} />
          </button>
        </div>

        <div className="p-6">
          {resultBanner ? (
            <div className="space-y-4 text-xs" data-testid="create-action-success">
              <div
                className="flex items-start gap-2.5 rounded-lg border p-4"
                style={{
                  borderColor: "var(--verified-border)",
                  backgroundColor: "var(--verified-tint)",
                  color: "var(--verified)",
                }}
              >
                <CheckCircle2 size={16} strokeWidth={1.7} className="mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold">
                    {resultBanner.sentEmail && resultBanner.recipientEmail
                      ? t(
                          locale,
                          `Action created and emailed to ${resultBanner.recipientEmail}`,
                          `تم إنشاء التكليف وإرساله بالبريد إلى ${resultBanner.recipientEmail}`
                        )
                      : t(
                          locale,
                          "Action added to the Actions & Follow-ups tracker.",
                          "تمت إضافة التكليف إلى سجل التكليفات والمتابعة."
                        )}
                  </div>
                  <p className="mt-1 opacity-90">
                    {resultBanner.sentEmail
                      ? t(
                          locale,
                          "The owner can update progress in one click directly from their inbox; status syncs automatically.",
                          "يمكن للمسؤول تحديث حالة التنفيذ بضغطة واحدة من البريد، وتنعكس الحالة تلقائياً في سجل المتابعة."
                        )
                      : t(
                          locale,
                          "You can assign an email owner or update its status anytime from Actions & Follow-ups.",
                          "يمكنك إرساله بالبريد أو متابعة تنفيذه في أي وقت من قسم «التكليفات والمتابعة»."
                        )}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md border px-3.5 py-2 text-xs font-medium hover:bg-[var(--ground)]"
                  style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
                >
                  {t(locale, "Stay Here", "البقاء في الصفحة")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCreated?.(true);
                  }}
                  className="rounded-md px-4 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: "var(--rail-bg)" }}
                >
                  {t(locale, "Open Actions & Follow-ups", "عرض سجل التكليفات")}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5 text-xs">
              {!draft && (
                <div>
                  <label className="mb-1 block font-medium" style={{ color: "var(--ink-muted)" }}>
                    {t(locale, "Linked Contract", "العقد المرتبط")}
                  </label>
                  <select
                    value={contractId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setContractId(nextId);
                      const c = readableContracts.find((x) => x.id === nextId);
                      setClauseNumber(c?.clauses[0]?.clauseNumber ?? "General");
                    }}
                    className="w-full rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                    style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
                  >
                    {readableContracts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {t(locale, c.counterparty.en, c.counterparty.ar)} — {t(locale, c.title.en, c.title.ar)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block font-medium" style={{ color: "var(--ink-muted)" }}>
                  {t(locale, "Action Title", "عنوان الإجراء المطلوب")}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  data-testid="create-action-title"
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t(locale, "e.g., Negotiate liability cap addendum", "مثال: التفاوض على ملحق رفع سقف المسؤولية")}
                  className="w-full rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
                />
              </div>

              <div>
                <label className="mb-1 block font-medium" style={{ color: "var(--ink-muted)" }}>
                  {t(locale, "Instructions & Context", "التفاصيل والتعليمات")}
                </label>
                <textarea
                  required
                  rows={3}
                  value={body}
                  data-testid="create-action-body"
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={t(locale, "Describe the required follow-up and contractual reference...", "اكتب المطلوب تنفيذه مع الإشارة للبند التعاقدي...")}
                  className="w-full rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium" style={{ color: "var(--ink-muted)" }}>
                    {t(locale, "Target Due Date", "تاريخ الاستحقاق")}
                  </label>
                  <input
                    type="date"
                    dir="ltr"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="font-mono-num w-full rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                    style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium" style={{ color: "var(--ink-muted)" }}>
                    {t(locale, "Clause Reference", "مرجع البند")}
                  </label>
                  <input
                    type="text"
                    value={clauseNumber}
                    onChange={(e) => setClauseNumber(e.target.value)}
                    className="w-full rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                    style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
                  />
                </div>
              </div>

              {/* Owner & Email Dispatch */}
              <div className="rounded-lg border p-3.5" style={{ borderColor: "var(--hairline)", backgroundColor: "var(--ground)" }}>
                <div className="mb-2 flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: "var(--ink)" }}>
                  <Mail size={13} strokeWidth={1.6} style={{ color: "var(--accent)" }} />
                  {t(locale, "Assign Owner & Notify via Email", "تعيين المسؤول وإرسال إشعار بالبريد الإلكتروني")}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={assigneeName}
                    data-testid="create-action-assignee-name"
                    onChange={(e) => setAssigneeName(e.target.value)}
                    placeholder={t(locale, "Owner name", "اسم المسؤول (مثال: سارة المطيري)")}
                    className="rounded-md border px-2.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
                    style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                  />
                  <input
                    type="text"
                    value={assigneeRole}
                    data-testid="create-action-assignee-role"
                    onChange={(e) => setAssigneeRole(e.target.value)}
                    placeholder={t(locale, "Role / Department", "الوظيفة أو الإدارة")}
                    className="rounded-md border px-2.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
                    style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                  />
                </div>
                <input
                  type="email"
                  dir="ltr"
                  value={assigneeEmail}
                  data-testid="create-action-assignee-email"
                  onChange={(e) => setAssigneeEmail(e.target.value)}
                  placeholder={t(locale, "Email address (optional — sends 1-click update links)", "البريد الإلكتروني (اختياري — يُرسل أزرار تحديث فوري)")}
                  className="mt-2 w-full rounded-md border px-2.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                />
              </div>

              {error && (
                <div className="text-[12.5px] font-medium" style={{ color: "var(--risk)" }}>
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-medium hover:underline"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {t(locale, "Cancel", "إلغاء")}
                </button>
                <button
                  type="submit"
                  disabled={busy || !title.trim() || !body.trim()}
                  data-testid="create-action-submit"
                  className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                  style={{ backgroundColor: "var(--rail-bg)" }}
                >
                  {busy ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} strokeWidth={1.6} />}
                  {assigneeEmail.trim()
                    ? t(locale, "Create & Send Email", "إنشاء وإرسال بالبريد")
                    : t(locale, "Save to Actions Queue", "حفظ في سجل التكليفات")}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
