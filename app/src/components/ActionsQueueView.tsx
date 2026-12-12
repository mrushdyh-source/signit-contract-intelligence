"use client";

import { useState } from "react";
import {
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  Plus,
  Search,
  Send,
  UserPlus,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Contract, MajedTask } from "@/types/domain";
import { PERSONAS, t } from "@/lib/i18n";
import { formatClauseRef, formatTaskStatus } from "@/lib/formatters";
import { RichRiyalText, SarAmount } from "./SarCurrency";

interface Props {
  onOpenClauseViewer: (contract: Contract, clauseNumber?: string) => void;
  onOpenCreateAction: () => void;
}

type StatusFilter = "all" | "open" | "pending" | "on_it" | "done" | "escalated";

export function ActionsQueueView({ onOpenClauseViewer, onOpenCreateAction }: Props) {
  const {
    locale,
    activePersona,
    contracts,
    majedTasks,
    updateMajedTaskStatus,
    assignTaskRecipient,
    recordActionReminder,
  } = useAppStore();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [assignFormTaskId, setAssignFormTaskId] = useState<string | null>(null);
  const [assigneeName, setAssigneeName] = useState("");
  const [assigneeRole, setAssigneeRole] = useState("");
  const [assigneeEmail, setAssigneeEmail] = useState("");
  const [dispatchBusy, setDispatchBusy] = useState(false);
  const [reminderBusyId, setReminderBusyId] = useState<string | null>(null);
  const [dispatchError, setDispatchError] = useState<string | null>(null);
  const [dispatchFeedback, setDispatchFeedback] = useState<{
    taskId: string;
    delivered: boolean;
    email: string;
    isReminder?: boolean;
    noticeEn?: string;
    noticeAr?: string;
    respondUrl?: string;
  } | null>(null);

  const openCount = majedTasks.filter((tk) => tk.status !== "done").length;
  const awaitingCount = majedTasks.filter((tk) => tk.status === "pending").length;
  const inProgressCount = majedTasks.filter((tk) => tk.status === "on_it").length;
  const doneCount = majedTasks.filter((tk) => tk.status === "done").length;
  const escalatedCount = majedTasks.filter((tk) => tk.status === "escalated" || tk.status === "reassigned").length;

  const filteredTasks = majedTasks.filter((tk) => {
    if (statusFilter === "open" && tk.status === "done") return false;
    if (statusFilter === "pending" && tk.status !== "pending") return false;
    if (statusFilter === "on_it" && tk.status !== "on_it") return false;
    if (statusFilter === "done" && tk.status !== "done") return false;
    if (statusFilter === "escalated" && tk.status !== "escalated" && tk.status !== "reassigned") return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const target = contracts.find((c) => c.id === tk.contractId);
      const hay = `${tk.title.en} ${tk.title.ar} ${tk.body.en} ${tk.body.ar} ${tk.assigneeName ?? ""} ${tk.assigneeEmail ?? ""} ${target?.counterparty.en ?? ""} ${target?.counterparty.ar ?? ""}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  async function handleSendEmailDispatch(e: React.FormEvent, task: MajedTask) {
    e.preventDefault();
    setDispatchError(null);
    if (!assigneeName.trim() || !assigneeRole.trim() || !assigneeEmail.trim()) {
      setDispatchError(
        t(locale, "Please enter name, role, and email address.", "يُرجى إدخال الاسم والوظيفة وبريد إلكتروني صحيح.")
      );
      return;
    }
    setDispatchBusy(true);
    try {
      const sender = PERSONAS[activePersona ?? "noura"];
      const targetContract = contracts.find((c) => c.id === task.contractId);
      const res = await fetch("/api/dispatch/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task.id,
          assigneeName: assigneeName.trim(),
          assigneeRole: assigneeRole.trim(),
          assigneeEmail: assigneeEmail.trim(),
          locale,
          senderName: locale === "ar" ? sender.nameAr : sender.nameEn,
          customTask: {
            contractId: task.contractId,
            contractNameEn: targetContract?.counterparty.en ?? "Portfolio Contract",
            contractNameAr: targetContract?.counterparty.ar ?? "عقد في المحفظة",
            clauseNumber: task.clauseNumber,
            titleEn: task.title.en,
            titleAr: task.title.ar,
            bodyEn: task.body.en,
            bodyAr: task.body.ar,
            explainerEn: task.plainCreditExplainer.en,
            explainerAr: task.plainCreditExplainer.ar,
            amountSar: task.amountSar,
            dueDate: task.dueDate,
            daysLeft: task.daysLeft,
          },
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        delivered?: boolean;
        dispatchId?: string;
        notice?: { en: string; ar: string };
        error?: { en: string; ar: string };
        respondUrl?: string;
        recipient?: { name: string; role: string; email: string };
      };
      if (!json.ok || !json.dispatchId || !json.recipient) {
        setDispatchError(
          json.error
            ? t(locale, json.error.en, json.error.ar)
            : t(locale, "Could not send email notification.", "تعذر إرسال التكليف بالبريد.")
        );
        return;
      }
      assignTaskRecipient(task.id, {
        name: json.recipient.name,
        role: json.recipient.role,
        email: json.recipient.email,
        dispatchId: json.dispatchId,
        channel: "email",
      });
      setDispatchFeedback({
        taskId: task.id,
        delivered: Boolean(json.delivered),
        email: json.recipient.email,
        noticeEn: json.notice?.en,
        noticeAr: json.notice?.ar,
        respondUrl: json.respondUrl,
      });
      setAssignFormTaskId(null);
    } finally {
      setDispatchBusy(false);
    }
  }

  async function handleRequestUpdate(task: MajedTask) {
    if (!task.assigneeEmail) return;
    setReminderBusyId(task.id);
    setDispatchError(null);
    try {
      const sender = PERSONAS[activePersona ?? "noura"];
      const targetContract = contracts.find((c) => c.id === task.contractId);
      const res = await fetch("/api/dispatch/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task.id,
          assigneeName: task.assigneeName || "Owner",
          assigneeRole: task.assigneeRole || "Operations",
          assigneeEmail: task.assigneeEmail,
          locale,
          senderName: locale === "ar" ? sender.nameAr : sender.nameEn,
          isReminder: true,
          customTask: {
            contractId: task.contractId,
            contractNameEn: targetContract?.counterparty.en ?? "Portfolio Contract",
            contractNameAr: targetContract?.counterparty.ar ?? "عقد في المحفظة",
            clauseNumber: task.clauseNumber,
            titleEn: task.title.en,
            titleAr: task.title.ar,
            bodyEn: task.body.en,
            bodyAr: task.body.ar,
            explainerEn: task.plainCreditExplainer.en,
            explainerAr: task.plainCreditExplainer.ar,
            amountSar: task.amountSar,
            dueDate: task.dueDate,
            daysLeft: task.daysLeft,
          },
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        delivered?: boolean;
        dispatchId?: string;
        notice?: { en: string; ar: string };
        error?: { en: string; ar: string };
        respondUrl?: string;
      };
      if (!json.ok || !json.dispatchId) {
        setDispatchFeedback({
          taskId: task.id,
          delivered: false,
          email: task.assigneeEmail,
          isReminder: true,
          noticeEn: json.error?.en || "Could not send follow-up reminder.",
          noticeAr: json.error?.ar || "تعذر إرسال تذكير المتابعة.",
        });
        return;
      }
      recordActionReminder(task.id, json.dispatchId);
      setDispatchFeedback({
        taskId: task.id,
        delivered: Boolean(json.delivered),
        email: task.assigneeEmail,
        isReminder: true,
        noticeEn: json.notice?.en,
        noticeAr: json.notice?.ar,
        respondUrl: json.respondUrl,
      });
    } finally {
      setReminderBusyId(null);
    }
  }

  const filterTabs: Array<{ id: StatusFilter; en: string; ar: string; count: number }> = [
    { id: "all", en: "All", ar: "الكل", count: majedTasks.length },
    { id: "open", en: "Open", ar: "مفتوحة", count: openCount },
    { id: "pending", en: "Awaiting Reply", ar: "بانتظار الرد", count: awaitingCount },
    { id: "on_it", en: "In Progress", ar: "قيد التنفيذ", count: inProgressCount },
    { id: "done", en: "Completed", ar: "منجزة", count: doneCount },
    { id: "escalated", en: "Escalated", ar: "مرفوعة", count: escalatedCount },
  ];

  const statusBadgeStyle = (status: MajedTask["status"]) => {
    if (status === "done") return { bg: "var(--verified-tint)", color: "var(--verified)", border: "var(--verified-border)" };
    if (status === "on_it") return { bg: "var(--accent-tint)", color: "var(--accent)", border: "var(--accent)" };
    if (status === "escalated" || status === "reassigned")
      return { bg: "var(--caution-tint)", color: "var(--caution)", border: "var(--caution-border)" };
    return { bg: "var(--surface)", color: "var(--ink-muted)", border: "var(--hairline-strong)" };
  };

  return (
    <div className="space-y-6" data-testid="view-actions-queue">
      {/* Header & Summary Strip */}
      <section className="surface-card grid grid-cols-2 divide-y md:grid-cols-4 md:divide-x md:divide-y-0">
        <div className="p-5">
          <div className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
            {t(locale, "Open Actions", "التكليفات المفتوحة")}
          </div>
          <div className="font-mono-num mt-1.5 text-2xl font-semibold" style={{ color: "var(--ink)" }}>
            {openCount}
          </div>
          <div className="mt-1 text-[11px]" style={{ color: "var(--ink-subtle)" }}>
            {t(locale, "Active contract obligations", "التزامات قيد المتابعة")}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
            {t(locale, "Awaiting Response", "بانتظار الرد")}
          </div>
          <div className="font-mono-num mt-1.5 text-2xl font-semibold" style={{ color: "var(--caution)" }}>
            {awaitingCount}
          </div>
          <div className="mt-1 text-[11px]" style={{ color: "var(--ink-subtle)" }}>
            {t(locale, "Pending owner confirmation", "لم يُحدّثها المسؤول بعد")}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
            {t(locale, "In Progress", "قيد التنفيذ")}
          </div>
          <div className="font-mono-num mt-1.5 text-2xl font-semibold" style={{ color: "var(--accent)" }}>
            {inProgressCount}
          </div>
          <div className="mt-1 text-[11px]" style={{ color: "var(--ink-subtle)" }}>
            {t(locale, "Acknowledged by owners", "باشر المسؤولون تنفيذها")}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
            {t(locale, "Completed", "منجزة")}
          </div>
          <div className="font-mono-num mt-1.5 text-2xl font-semibold" style={{ color: "var(--verified)" }}>
            {doneCount}
          </div>
          <div className="mt-1 text-[11px]" style={{ color: "var(--ink-subtle)" }}>
            {t(locale, "Closed & recorded in audit log", "مكتملة وموثّقة في السجل")}
          </div>
        </div>
      </section>

      {/* Toolbar: Status Filters + Search + Create Action CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg border p-1 text-xs"
          style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline-strong)" }}
        >
          {filterTabs.map((tb) => {
            const active = statusFilter === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setStatusFilter(tb.id)}
                className="flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium"
                style={{
                  backgroundColor: active ? "var(--rail-bg)" : "transparent",
                  color: active ? "#FFFFFF" : "var(--ink-muted)",
                }}
              >
                <span>{t(locale, tb.en, tb.ar)}</span>
                <span dir="ltr" className="font-mono-num text-[10.5px] opacity-75">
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
              placeholder={t(locale, "Search actions or owners...", "ابحث في التكليفات أو المسؤولين...")}
              className="w-48 bg-transparent outline-none"
            />
          </div>
          <button
            type="button"
            data-testid="new-action-btn"
            onClick={onOpenCreateAction}
            className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: "var(--rail-bg)" }}
          >
            <Plus size={14} strokeWidth={1.8} />
            {t(locale, "New Action", "تكليف جديد")}
          </button>
        </div>
      </div>

      {/* Full-Width Institutional Actions List */}
      <section className="surface-card overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs" style={{ color: "var(--ink-muted)" }}>
            <ClipboardCheck size={24} strokeWidth={1.5} className="mx-auto mb-2 opacity-40" />
            <div>{t(locale, "No actions match the selected filter.", "لا توجد تكليفات مطابقة للتصفية الحالية.")}</div>
          </div>
        ) : (
          <div className="divide-y">
            {filteredTasks.map((task, idx) => {
              const targetContract = contracts.find((c) => c.id === task.contractId);
              const displayName = task.assigneeName || t(locale, "Majed Al-Saeed", "ماجد السعيد");
              const displayRole = task.assigneeRole || t(locale, "IT Operations", "عمليات تقنية المعلومات");
              const isEmailChannel = task.dispatchChannel === "email";
              const showForm = assignFormTaskId === task.id;
              const feedback = dispatchFeedback?.taskId === task.id ? dispatchFeedback : null;
              const badge = statusBadgeStyle(task.status);

              return (
                <div key={task.id} data-testid={`majed-card-${task.id}`} className="p-5 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    {/* Main Obligation Details */}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          data-testid={`majed-status-${task.id}`}
                          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                          style={{ backgroundColor: badge.bg, color: badge.color, borderColor: badge.border }}
                        >
                          {task.status === "done" && <CheckCircle2 size={11} strokeWidth={1.8} />}
                          {formatTaskStatus(task.status, locale)}
                        </span>
                        {targetContract && (
                          <button
                            type="button"
                            onClick={() => onOpenClauseViewer(targetContract, task.clauseNumber)}
                            className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium hover:bg-[var(--ground)]"
                            style={{ borderColor: "var(--hairline-strong)", color: "var(--accent)" }}
                          >
                            <FileText size={11} strokeWidth={1.6} />
                            <span>{t(locale, targetContract.counterparty.en, targetContract.counterparty.ar)}</span>
                            {task.clauseNumber && task.clauseNumber !== "General" && (
                              <span style={{ color: "var(--ink-subtle)" }}>· {formatClauseRef(task.clauseNumber, locale)}</span>
                            )}
                          </button>
                        )}
                        {typeof task.amountSar === "number" && task.amountSar > 0 && (
                          <span className="font-semibold" style={{ color: "var(--risk)" }}>
                            <SarAmount amount={task.amountSar} locale={locale} />
                          </span>
                        )}
                      </div>

                      <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                        {t(locale, task.title.en, task.title.ar)}
                      </div>
                      <p className="leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                        <RichRiyalText text={t(locale, task.body.en, task.body.ar)} />
                      </p>

                      {/* Metadata row: Owner + Email + Due Date */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11.5px]" style={{ color: "var(--ink-subtle)" }}>
                        <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: "var(--ink)" }}>
                          {isEmailChannel ? (
                            <Mail size={12} strokeWidth={1.7} style={{ color: "var(--accent)" }} />
                          ) : (
                            <ClipboardCheck size={12} strokeWidth={1.7} style={{ color: "var(--ink-muted)" }} />
                          )}
                          <span>{displayName}</span>
                          <span className="font-normal" style={{ color: "var(--ink-muted)" }}>· {displayRole}</span>
                        </span>
                        {task.assigneeEmail && (
                          <span dir="ltr" className="font-mono-num">{task.assigneeEmail}</span>
                        )}
                        <span className="inline-flex items-center gap-1 font-medium" style={{ color: task.daysLeft <= 14 ? "var(--risk)" : "var(--ink-muted)" }}>
                          <Clock size={12} strokeWidth={1.6} />
                          <span>{t(locale, "Due", "الموعد")}:</span>
                          <span dir="ltr" className="font-mono-num">{task.dueDate}</span>
                          <span>
                            ({locale === "ar" ? `متبقي ${task.daysLeft} يوماً` : `${task.daysLeft}d left`})
                          </span>
                        </span>
                        <span>
                          {isEmailChannel
                            ? task.status === "pending"
                              ? t(locale, `Awaiting reply from ${displayName} via Email`, `بانتظار رد ${displayName} عبر البريد الإلكتروني`)
                              : t(locale, "Synced via Email", "مرتبط بالبريد الإلكتروني (تحديث تلقائي)")
                            : t(locale, "Channel: Workspace tracker", "القناة: سجل المتابعة الداخلي")}
                        </span>
                      </div>
                    </div>

                    {/* Action Controls — Manager follows up / reassigns; status is updated by assignee via email (or discreet manual override) */}
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {isEmailChannel && task.assigneeEmail && task.status !== "done" && (
                          <button
                            type="button"
                            disabled={reminderBusyId === task.id}
                            data-testid={`request-update-${task.id}`}
                            onClick={() => void handleRequestUpdate(task)}
                            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                            style={{ backgroundColor: "var(--rail-bg)" }}
                          >
                            {reminderBusyId === task.id ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <BellRing size={13} strokeWidth={1.6} />
                            )}
                            {t(locale, "Request Update", "إرسال متابعة")}
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid={idx === 0 ? "toggle-assign-email" : `toggle-assign-email-${task.id}`}
                          onClick={() => {
                            setAssignFormTaskId((cur) => (cur === task.id ? null : task.id));
                            setAssigneeName(task.assigneeName ?? "");
                            setAssigneeRole(task.assigneeRole ?? "");
                            setAssigneeEmail(task.assigneeEmail ?? "");
                            setDispatchError(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--ground)]"
                          style={{ borderColor: "var(--hairline-strong)", color: "var(--accent)" }}
                        >
                          <UserPlus size={13} strokeWidth={1.6} />
                          {isEmailChannel
                            ? t(locale, "Reassign Owner", "تغيير المسؤول")
                            : t(locale, "Assign & Email Owner", "تعيين وإرسال بالبريد")}
                        </button>
                      </div>

                      {/* Discreet Manual Status Override (for offline / internal updates) */}
                      <label className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: "var(--ink-subtle)" }}>
                        <span>{isEmailChannel ? t(locale, "Manual override:", "تحديث يدوي:") : t(locale, "Status:", "الحالة:")}</span>
                        <select
                          aria-label={t(locale, "Update action status", "تحديث حالة التكليف")}
                          data-testid={`majed-status-select-${task.id}`}
                          value={task.status}
                          onChange={(e) => updateMajedTaskStatus(task.id, e.target.value as MajedTask["status"])}
                          className="rounded border px-2 py-0.5 text-[11px] font-medium outline-none focus:border-[var(--accent)]"
                          style={{
                            borderColor: "var(--hairline-strong)",
                            backgroundColor: "var(--sheet)",
                            color: "var(--ink)",
                          }}
                        >
                          <option value="pending">{formatTaskStatus("pending", locale)}</option>
                          <option value="on_it">{formatTaskStatus("on_it", locale)}</option>
                          <option value="done">{formatTaskStatus("done", locale)}</option>
                          <option value="escalated">{formatTaskStatus("escalated", locale)}</option>
                        </select>
                      </label>
                    </div>
                  </div>

                  {/* Inline Email Dispatch Form */}
                  {showForm && (
                    <form
                      onSubmit={(e) => void handleSendEmailDispatch(e, task)}
                      data-testid="assign-email-form"
                      className="mt-4 space-y-2.5 rounded-lg border p-4"
                      style={{ backgroundColor: "var(--ground)", borderColor: "var(--accent)" }}
                    >
                      <div className="text-xs font-semibold" style={{ color: "var(--ink)" }}>
                        {t(
                          locale,
                          "Send interactive action email (owner updates status in one click from inbox):",
                          "إرسال التكليف بالبريد الإلكتروني (يحدّث المسؤول الحالة بضغطة واحدة من البريد):"
                        )}
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="text"
                          required
                          value={assigneeName}
                          data-testid="dispatch-name-input"
                          onChange={(e) => setAssigneeName(e.target.value)}
                          placeholder={t(locale, "Owner name", "اسم المسؤول")}
                          className="rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                          style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                        />
                        <input
                          type="text"
                          required
                          value={assigneeRole}
                          data-testid="dispatch-role-input"
                          onChange={(e) => setAssigneeRole(e.target.value)}
                          placeholder={t(locale, "Role / Department", "الوظيفة أو الإدارة")}
                          className="rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                          style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                        />
                        <input
                          type="email"
                          required
                          dir="ltr"
                          value={assigneeEmail}
                          data-testid="dispatch-email-input"
                          onChange={(e) => setAssigneeEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                          style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                        />
                      </div>
                      {dispatchError && (
                        <div className="text-[11px] font-medium" style={{ color: "var(--risk)" }}>
                          {dispatchError}
                        </div>
                      )}
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAssignFormTaskId(null)}
                          className="px-3 py-1.5 text-xs font-medium hover:underline"
                          style={{ color: "var(--ink-muted)" }}
                        >
                          {t(locale, "Cancel", "إلغاء")}
                        </button>
                        <button
                          type="submit"
                          disabled={dispatchBusy}
                          data-testid="dispatch-send-btn"
                          className="inline-flex items-center gap-1.5 rounded-md px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                          style={{ backgroundColor: "var(--rail-bg)" }}
                        >
                          {dispatchBusy ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} strokeWidth={1.6} />}
                          {t(locale, "Send Action Email", "إرسال التكليف بالبريد")}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Delivery Feedback Banner */}
                  {feedback && (
                    <div
                      data-testid="dispatch-feedback-banner"
                      className="mt-3 rounded-md border p-3 text-[11.5px]"
                      style={{
                        borderColor: feedback.delivered ? "var(--verified-border)" : "var(--caution-border)",
                        backgroundColor: feedback.delivered ? "var(--verified-tint)" : "var(--caution-tint)",
                        color: feedback.delivered ? "var(--verified)" : "var(--caution)",
                      }}
                    >
                      <div className="font-semibold">
                        {feedback.delivered
                          ? feedback.isReminder
                            ? t(
                                locale,
                                `Follow-up reminder sent to ${feedback.email} — awaiting status reply.`,
                                `تم إرسال تذكير المتابعة بنجاح إلى ${feedback.email} — بانتظار تحديث الحالة.`
                              )
                            : t(
                                locale,
                                `Action email sent to ${feedback.email} — live status sync active.`,
                                `تم إرسال التكليف إلى ${feedback.email} — المزامنة التلقائية للحالة مفعّلة.`
                              )
                          : t(locale, feedback.noticeEn || "", feedback.noticeAr || "")}
                      </div>
                      {!feedback.delivered && feedback.respondUrl && (
                        <a
                          href={feedback.respondUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center gap-1 font-semibold underline"
                        >
                          <span>{t(locale, "Open response link", "فتح رابط الاستجابة المباشر")}</span>
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
