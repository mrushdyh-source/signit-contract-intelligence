"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  AmbiguousReading,
  AuditEvent,
  Contract,
  ContractLink,
  FilterChip,
  Locale,
  MajedTask,
  PersonaId,
  PinnedWatch,
  RescanRequestStatus,
  TODAY_ISO,
} from "@/types/domain";
import {
  INITIAL_AMBIGUOUS_READING,
  INITIAL_CONTRACTS,
  INITIAL_LINKS,
  INITIAL_MAJED_TASKS,
  INITIAL_WATCHES,
} from "@/data/contracts";
import { suggestLinksForContract } from "@/engines/linkMatcher";
import { formatTaskStatus } from "@/lib/formatters";

/** An archived contract keeps its dependency links, so restoring it brings everything back. */
export interface ArchivedContract {
  contract: Contract;
  links: ContractLink[];
  archivedAt: string;
}

// ponytail: the Today decisions and the outage numbers are built on these two contracts; a real build would
// derive the anchors from the open decisions instead of naming them.
const SCENARIO_ANCHORS = ["CNT-01", "CNT-02"];

/** Why a contract cannot be archived right now, or null when it can. */
export function archiveBlock(contract: Contract, majedTasks: MajedTask[]): { en: string; ar: string } | null {
  if (SCENARIO_ANCHORS.includes(contract.id)) {
    return { en: "Part of today's open decisions", ar: "جزء من قرارات اليوم المفتوحة" };
  }
  const open = majedTasks.filter((tk) => tk.contractId === contract.id && tk.status !== "done").length;
  if (open > 0) {
    return { en: `Has ${open} open follow-up${open === 1 ? "" : "s"}`, ar: `عليه ${open === 1 ? "تكليف مفتوح" : `${open} تكليفات مفتوحة`}` };
  }
  return null;
}

const normName = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\b(co|company|ltd|llc|inc|the)\b/g, "").trim();

/** The older contract this one most likely repeats: same counterparty, and the same value or the same title. */
export function duplicateOf(contract: Contract, contracts: Contract[]): Contract | undefined {
  const name = normName(contract.counterparty.en);
  return contracts.find(
    (o) =>
      o.id !== contract.id &&
      !o.amendsContractId &&
      !contract.amendsContractId &&
      normName(o.counterparty.en) === name &&
      (o.annualSar === contract.annualSar || normName(o.title.en) === normName(contract.title.en))
  );
}

export interface AppState {
  locale: Locale;
  activePersona: PersonaId | null;
  scrubDayOffset: number;
  selectedOutageHours: 4 | 9 | 24;
  contracts: Contract[];
  links: ContractLink[];
  archived: ArchivedContract[];
  ambiguousReading: AmbiguousReading;
  majedTasks: MajedTask[];
  watches: PinnedWatch[];
  recentQueries: Array<{ query: string; chips: FilterChip[] }>;
  protectiveNoticesPrepared: Record<string, string>; // contractId -> timestamp
  auditLog: AuditEvent[];
  tourRailOpen: boolean;

  // Actions
  setLocale: (locale: Locale) => void;
  loginAs: (persona: PersonaId) => void;
  logout: () => void;
  setScrubDayOffset: (days: number) => void;
  setOutageHours: (hours: 4 | 9 | 24) => void;
  verifyContract: (contractId: string) => void;
  requestScanReupload: (
    contractId: string,
    recipient?: { name: string; role: string; email?: string; dispatchId?: string }
  ) => void;
  resolveExcludedScan: (contractId: string, resolvedByName?: string) => void;
  syncRescanFromChannel: (
    contractId: string,
    status: Exclude<RescanRequestStatus, "sent">,
    actorName: string,
    role?: string,
    email?: string
  ) => void;
  decideLink: (linkId: string, decision: "confirmed" | "rejected") => void;
  selectReading: (reading: "A" | "B", rationale: string) => void;
  updateMajedTaskStatus: (taskId: string, status: MajedTask["status"]) => void;
  createActionTask: (input: {
    contractId: string;
    clauseNumber: string;
    kind: MajedTask["kind"];
    titleEn: string;
    titleAr: string;
    bodyEn: string;
    bodyAr: string;
    explainerEn?: string;
    explainerAr?: string;
    amountSar?: number;
    dueDate: string;
    assigneeName?: string;
    assigneeRole?: string;
    assigneeEmail?: string;
    dispatchId?: string;
    dispatchChannel?: "email" | "teams";
  }) => MajedTask;
  assignTaskRecipient: (
    taskId: string,
    recipient: { name: string; role: string; email: string; dispatchId: string; channel: "email" | "teams" }
  ) => void;
  recordActionReminder: (taskId: string, dispatchId: string) => void;
  syncTaskFromChannel: (
    taskId: string,
    status: MajedTask["status"],
    actorName: string,
    channel: "email" | "teams",
    role?: string,
    email?: string
  ) => void;
  prepareProtectiveNotice: (contractId: string) => void;
  importContract: (contract: Contract) => { suggestedLinks: ContractLink[] };
  archiveContract: (contractId: string) => void;
  restoreContract: (contractId: string) => void;
  deleteArchivedContract: (contractId: string) => void;
  pinWatch: (title: string, query: string, chips: FilterChip[]) => void;
  removeWatch: (watchId: string) => void;
  recordQuery: (query: string, chips: FilterChip[]) => void;
  setTourRailOpen: (open: boolean) => void;
  resetDemoData: () => void;
  /** Today-screen decisions finished, and by whom: how one role's decision reaches the next role. */
  todayDone: Record<string, PersonaId>;
  markTodayDone: (id: string) => void;
}

function makeInitialData() {
  return {
    locale: "ar" as Locale, // Arabic first: the product is for Saudi teams
    activePersona: null as PersonaId | null,
    scrubDayOffset: 0,
    selectedOutageHours: 9 as 4 | 9 | 24,
    contracts: structuredClone(INITIAL_CONTRACTS),
    links: structuredClone(INITIAL_LINKS),
    archived: [] as ArchivedContract[],
    ambiguousReading: structuredClone(INITIAL_AMBIGUOUS_READING),
    majedTasks: structuredClone(INITIAL_MAJED_TASKS),
    watches: structuredClone(INITIAL_WATCHES),
    recentQueries: [] as Array<{ query: string; chips: FilterChip[] }>,
    protectiveNoticesPrepared: {} as Record<string, string>,
    auditLog: [
      {
        id: "AUD-00",
        timestamp: `${TODAY_ISO}T08:00:00Z`,
        actor: "system" as const,
        action: "PORTFOLIO_INDEXED",
        detail: "15 of 16 contracts active (SAR 17.44M). 1 unreadable scan flagged for manual review.",
        detailAr: "15 من أصل 16 عقداً نشطاً (17,440,000 ر.س) مع استبعاد ملف غير واضح للمراجعة اليدوية.",
      },
    ] as AuditEvent[],
    tourRailOpen: false,
    todayDone: {} as Record<string, PersonaId>,
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...makeInitialData(),

      setLocale: (locale) => set({ locale }),

      loginAs: (persona) =>
        set((s) => ({
          activePersona: persona,
          auditLog: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: persona,
              action: "SIGN_IN",
              detail: "Signed in to workspace.",
              detailAr: "تم تسجيل الدخول إلى مساحة العمل.",
            },
            ...s.auditLog,
          ].slice(0, 50),
        })),

      logout: () => set({ activePersona: null }),

      setScrubDayOffset: (days) => set({ scrubDayOffset: Math.max(0, Math.min(180, days)) }),

      setOutageHours: (hours) => set({ selectedOutageHours: hours }),

      verifyContract: (contractId) =>
        set((s) => {
          const target = s.contracts.find((c) => c.id === contractId);
          const label = target ? target.counterparty.en : contractId;
          const labelAr = target ? target.counterparty.ar : contractId;
          return {
            contracts: s.contracts.map((c) =>
              c.id === contractId
                ? {
                    ...c,
                    verificationState: "verified",
                    clauses: c.clauses.map((cl) => ({ ...cl, flaggedForLegal: false })),
                  }
                : c
            ),
            auditLog: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: new Date().toISOString(),
                actor: s.activePersona ?? "noura",
                action: "CONTRACT_VERIFIED",
                detail: `Confirmed extracted data for ${label} — CFO uncertainty range narrowed.`,
                detailAr: `تم تأكيد صحة البيانات المستخرجة لعقد ${labelAr} وتحديث أرقام المالية.`,
              },
              ...s.auditLog,
            ].slice(0, 50),
          };
        }),

      requestScanReupload: (contractId, recipient) =>
        set((s) => {
          const target = s.contracts.find((c) => c.id === contractId);
          const label = target ? target.counterparty.en : contractId;
          const labelAr = target ? target.counterparty.ar : contractId;
          const now = new Date().toISOString();
          const detailEn = recipient?.email
            ? `Sent clean scan request for ${label} to ${recipient.name} (${recipient.email}).`
            : `Requested clean re-scan for ${label}.`;
          const detailAr = recipient?.email
            ? `تم إرسال طلب نسخة واضحة لعقد ${labelAr} إلى ${recipient.name} (${recipient.email}).`
            : `تم طلب رفع نسخة واضحة لعقد ${labelAr}.`;
          return {
            contracts: s.contracts.map((c) =>
              c.id === contractId
                ? {
                    ...c,
                    reScanRequested: true,
                    reScanRequestedTo: recipient
                      ? {
                          name: recipient.name,
                          role: recipient.role,
                          email: recipient.email,
                          dispatchId: recipient.dispatchId,
                          status: "sent" as RescanRequestStatus,
                          requestedAt: now,
                          updatedAt: now,
                        }
                      : c.reScanRequestedTo,
                  }
                : c
            ),
            auditLog: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: now,
                actor: s.activePersona ?? "noura",
                action: "RESCAN_REQUESTED",
                detail: detailEn,
                detailAr,
              },
              ...s.auditLog,
            ].slice(0, 50),
          };
        }),

      resolveExcludedScan: (contractId, resolvedByName) =>
        set((s) => {
          const target = s.contracts.find((c) => c.id === contractId);
          if (!target || target.verificationState !== "excluded_scan") return s;
          const recoveredSar = target.excludedMaterialitySar ?? (target.annualSar || 420_000);
          const label = target.counterparty.en;
          const labelAr = target.counterparty.ar;
          const now = new Date().toISOString();
          return {
            contracts: s.contracts.map((c) =>
              c.id === contractId
                ? {
                    ...c,
                    verificationState: "verified",
                    annualSar: recoveredSar,
                    monthlySar: Math.round(recoveredSar / 12),
                    excludedMaterialitySar: undefined,
                    ocrConfidence: 0.98,
                    reScanRequested: false,
                    reScanRequestedTo: c.reScanRequestedTo
                      ? { ...c.reScanRequestedTo, status: "uploaded_clean" as RescanRequestStatus, updatedAt: now }
                      : undefined,
                    governingLang: "ar",
                    precedenceClause: "Clause 14.1",
                    noticeDaysGoverning: 60,
                    noticeCutoffDate: "2027-04-30",
                    deliveryMethod: "courier_or_email",
                    deliveryClauseRef: "Clause 12.1",
                    dataResidency: "na",
                    residencyDetail: {
                      en: "On-site generator & HVAC hardware maintenance (no data processing).",
                      ar: "صيانة ميدانية لمولدات الطاقة وأنظمة التبريد (دون معالجة بيانات).",
                    },
                    title: {
                      en: c.title.en.replace(/\s*\(unreadable scan\)/i, ""),
                      ar: c.title.ar.replace(/\s*\(مسح ضوئي غير مقروء\)/, ""),
                    },
                    clauses: [
                      {
                        id: `${c.id}-CL-5.1`,
                        clauseNumber: "Clause 5.1",
                        topic: "sla",
                        title: {
                          en: "Preventive Maintenance & 4-Hour Emergency Response",
                          ar: "الصيانة الوقائية والاستجابة الطارئة خلال 4 ساعات",
                        },
                        textAr:
                          "يلتزم المورّد بإجراء الصيانة الدورية لمولدات الطاقة وأنظمة التبريد شهرياً، والاستجابة الميدانية لأعطال الطوارئ خلال أربع (4) ساعات كحد أقصى.",
                        textEn:
                          "Vendor shall perform monthly preventive maintenance for backup generators and cooling units and provide on-site emergency response within four (4) hours.",
                        governingLang: "ar",
                        precedenceClauseRef: "Clause 14.1",
                        confidence: 0.98,
                        flaggedForLegal: false,
                      },
                      {
                        id: `${c.id}-CL-12.1`,
                        clauseNumber: "Clause 12.1",
                        topic: "notice",
                        title: {
                          en: "Renewal & 60-Day Written Notice",
                          ar: "التجديد وإشعار عدم التجديد قبل 60 يوماً",
                        },
                        textAr:
                          "يتجدد العقد لمدة سنة واحدة ما لم يوجّه أحد الطرفين إشعاراً خطياً بالبريد المسجل أو البريد الإلكتروني الرسمي قبل ستين (60) يوماً من تاريخ الانتهاء.",
                        textEn:
                          "This agreement renews for one (1) year unless either party delivers written notice via courier or official email at least sixty (60) days prior to expiry.",
                        governingLang: "ar",
                        precedenceClauseRef: "Clause 14.1",
                        confidence: 0.98,
                        flaggedForLegal: false,
                      },
                    ],
                  }
                : c
            ),
            auditLog: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: now,
                actor: s.activePersona ?? "noura",
                action: "RESCAN_RESOLVED",
                detail: resolvedByName
                  ? `${resolvedByName} attached the clean Signit Vault copy for ${label} via Email (OCR 98%) — SAR ${recoveredSar.toLocaleString("en-US")} added to active totals.`
                  : `Replaced ${label} with clean Signit Vault copy (OCR 98%) and added SAR ${recoveredSar.toLocaleString("en-US")} to active totals.`,
                detailAr: resolvedByName
                  ? `اعتمد ${resolvedByName} النسخة الواضحة لعقد ${labelAr} عبر البريد الإلكتروني (دقة 98%) وأُدرجت قيمته في إجمالي المحفظة.`
                  : `تم استبدال عقد ${labelAr} بنسخة واضحة من خزينة Signit (دقة 98%) وإدراج قيمته في إجمالي المحفظة.`,
              },
              ...s.auditLog,
            ].slice(0, 50),
          };
        }),

      syncRescanFromChannel: (contractId, status, actorName, role, email) => {
        if (status === "uploaded_clean") {
          get().resolveExcludedScan(contractId, actorName);
          return;
        }
        set((s) => {
          const target = s.contracts.find((c) => c.id === contractId);
          if (!target || target.verificationState !== "excluded_scan") return s;
          if (target.reScanRequestedTo?.status === status) return s;
          const now = new Date().toISOString();
          const label = target.counterparty.en;
          const labelAr = target.counterparty.ar;
          const detailEn =
            status === "in_progress"
              ? `${actorName} replied via Email: sourcing a clean signed copy for ${label}.`
              : `${actorName} reported via Email that a clean copy for ${label} is unavailable — escalated to Legal.`;
          const detailAr =
            status === "in_progress"
              ? `أفاد ${actorName} عبر البريد الإلكتروني بأنه جارٍ تجهيز النسخة الواضحة لعقد ${labelAr}.`
              : `أبلغ ${actorName} عبر البريد الإلكتروني بعدم توفر النسخة الواضحة لعقد ${labelAr} — تم رفع الحالة للإدارة القانونية.`;
          return {
            contracts: s.contracts.map((c) =>
              c.id === contractId
                ? {
                    ...c,
                    reScanRequested: true,
                    reScanRequestedTo: {
                      name: actorName || c.reScanRequestedTo?.name || "Contact",
                      role: role || c.reScanRequestedTo?.role || "Procurement",
                      email: email || c.reScanRequestedTo?.email,
                      dispatchId: c.reScanRequestedTo?.dispatchId,
                      requestedAt: c.reScanRequestedTo?.requestedAt ?? now,
                      status,
                      updatedAt: now,
                    },
                  }
                : c
            ),
            auditLog: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: now,
                actor: s.activePersona ?? "noura",
                action: `RESCAN_${status.toUpperCase()}`,
                detail: detailEn,
                detailAr,
              },
              ...s.auditLog,
            ].slice(0, 50),
          };
        });
      },

      decideLink: (linkId, decision) =>
        set((s) => {
          const lnk = s.links.find((l) => l.id === linkId);
          const custObj = lnk ? s.contracts.find((c) => c.id === lnk.downstreamContractId) : undefined;
          const vendObj = lnk ? s.contracts.find((c) => c.id === lnk.upstreamContractId) : undefined;
          const pairLabel = custObj && vendObj ? `${custObj.counterparty.en} ↔ ${vendObj.counterparty.en}` : linkId;
          const pairLabelAr = custObj && vendObj ? `${custObj.counterparty.ar} مع ${vendObj.counterparty.ar}` : linkId;
          return {
            links: s.links.map((l) =>
              l.id === linkId
                ? { ...l, status: decision, confirmedBy: decision === "confirmed" ? "Noura Al-Qahtani" : undefined }
                : l
            ),
            auditLog: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: new Date().toISOString(),
                actor: s.activePersona ?? "noura",
                action: `LINK_${decision.toUpperCase()}`,
                detail: `${pairLabel} dependency ${decision}.`,
                detailAr:
                  decision === "confirmed"
                    ? `تم اعتماد ارتباط ${pairLabelAr}.`
                    : `تم استبعاد ارتباط ${pairLabelAr}.`,
              },
              ...s.auditLog,
            ].slice(0, 50),
          };
        }),

      selectReading: (reading, rationale) =>
        set((s) => ({
          ambiguousReading: {
            ...s.ambiguousReading,
            selectedReading: reading,
            legalRationale: rationale,
            decidedBy: "Noura Al-Qahtani",
            decidedAt: new Date().toISOString(),
          },
          auditLog: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: s.activePersona ?? "noura",
              action: `READING_${reading}_SELECTED`,
              detail: `Clause 11.4 set to Reading ${reading}. Outage recovery updated across workspace.`,
              detailAr: `تم اختيار ${reading === "A" ? "التفسير الأول" : "التفسير الثاني"} للبند 11.4 وتحديث قيمة التعويض.`,
            },
            ...s.auditLog,
          ].slice(0, 50),
        })),

      updateMajedTaskStatus: (taskId, status) =>
        set((s) => {
          const target = s.majedTasks.find((t) => t.id === taskId);
          const actorEn = target?.assigneeName || "Majed Al-Saeed";
          const actorAr = target?.assigneeName || "ماجد السعيد";
          const channelLabelEn = target?.dispatchChannel === "email" ? "Email" : "Workspace";
          const channelLabelAr = target?.dispatchChannel === "email" ? "البريد الإلكتروني" : "لوحة المتابعة";
          return {
            majedTasks: s.majedTasks.map((t) =>
              t.id === taskId ? { ...t, status, updatedAt: new Date().toISOString() } : t
            ),
            auditLog: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: new Date().toISOString(),
                actor: (s.activePersona ?? "majed") as AuditEvent["actor"],
                action: `MAJED_TASK_${status.toUpperCase()}`,
                detail: `${actorEn} marked action as ${formatTaskStatus(status, "en")} via ${channelLabelEn}.`,
                detailAr: `تم تحديث حالة التكليف (${actorAr}) إلى «${formatTaskStatus(status, "ar")}» عبر ${channelLabelAr}.`,
              },
              ...s.auditLog,
            ].slice(0, 50),
          };
        }),

      createActionTask: (input) => {
        const nowIso = new Date().toISOString();
        const todayMs = new Date(`${TODAY_ISO}T00:00:00Z`).getTime();
        const dueMs = new Date(`${input.dueDate}T00:00:00Z`).getTime();
        const daysLeft = Number.isFinite(dueMs)
          ? Math.max(0, Math.round((dueMs - todayMs) / (1000 * 60 * 60 * 24)))
          : 14;
        const newTask: MajedTask = {
          id: `ACT-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          contractId: input.contractId,
          clauseNumber: input.clauseNumber || "General",
          kind: input.kind,
          title: { en: input.titleEn, ar: input.titleAr },
          body: { en: input.bodyEn, ar: input.bodyAr },
          plainCreditExplainer: {
            en: input.explainerEn || input.bodyEn,
            ar: input.explainerAr || input.bodyAr,
          },
          amountSar: input.amountSar,
          dueDate: input.dueDate,
          daysLeft,
          verifiedByLegal: get().activePersona === "noura",
          status: "pending",
          assigneeName: input.assigneeName,
          assigneeRole: input.assigneeRole,
          assigneeEmail: input.assigneeEmail,
          dispatchId: input.dispatchId,
          dispatchChannel: input.dispatchChannel,
          dispatchedAt: input.dispatchChannel === "email" ? nowIso : undefined,
          updatedAt: nowIso,
        };
        set((s) => ({
          majedTasks: [newTask, ...s.majedTasks],
          auditLog: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowIso,
              actor: s.activePersona ?? "noura",
              action: "ACTION_CREATED",
              detail: input.assigneeName
                ? `Created action "${input.titleEn}" assigned to ${input.assigneeName}.`
                : `Created action "${input.titleEn}" in Actions Queue.`,
              detailAr: input.assigneeName
                ? `تم إنشاء تكليف «${input.titleAr}» وتوجيهه إلى ${input.assigneeName}.`
                : `تم إنشاء تكليف جديد «${input.titleAr}» في سجل التكليفات والمتابعة.`,
            },
            ...s.auditLog,
          ].slice(0, 50),
        }));
        return newTask;
      },

      assignTaskRecipient: (taskId, recipient) =>
        set((s) => ({
          majedTasks: s.majedTasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  assigneeName: recipient.name,
                  assigneeRole: recipient.role,
                  assigneeEmail: recipient.email,
                  dispatchId: recipient.dispatchId,
                  dispatchChannel: recipient.channel,
                  dispatchedAt: new Date().toISOString(),
                  status: "pending",
                }
              : t
          ),
            auditLog: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: new Date().toISOString(),
                actor: s.activePersona ?? "noura",
                action: "OBLIGATION_DISPATCHED",
                detail: `Dispatched obligation to ${recipient.name} (${recipient.role}) at ${recipient.email}.`,
                detailAr: `تم إرسال التكليف التنفيذي إلى ${recipient.name} (${recipient.role}) على ${recipient.email}.`,
              },
              ...s.auditLog,
            ].slice(0, 50),
          })),

      recordActionReminder: (taskId, dispatchId) =>
        set((s) => {
          const target = s.majedTasks.find((t) => t.id === taskId);
          if (!target) return s;
          const now = new Date().toISOString();
          const owner = target.assigneeName || "Owner";
          const email = target.assigneeEmail || "";
          return {
            majedTasks: s.majedTasks.map((t) =>
              t.id === taskId ? { ...t, dispatchId, dispatchedAt: now } : t
            ),
            auditLog: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: now,
                actor: s.activePersona ?? "noura",
                action: "ACTION_REMINDER_SENT",
                detail: `Sent follow-up status reminder to ${owner}${email ? ` (${email})` : ""}.`,
                detailAr: `تم إرسال تذكير متابعة إلى ${owner}${email ? ` (${email})` : ""} لتحديث حالة التكليف.`,
              },
              ...s.auditLog,
            ].slice(0, 50),
          };
        }),

      syncTaskFromChannel: (taskId, status, actorName, channel, role, email) =>
        set((s) => {
          const existing = s.majedTasks.find((t) => t.id === taskId);
          if (existing && existing.status === status && existing.dispatchChannel === channel) {
            return s;
          }
          const chEn = channel === "email" ? "Email" : "Teams";
          const chAr = channel === "email" ? "البريد الإلكتروني" : "Teams";
          return {
            majedTasks: s.majedTasks.map((t) =>
              t.id === taskId
                ? {
                    ...t,
                    status,
                    assigneeName: actorName || t.assigneeName,
                    assigneeRole: role || t.assigneeRole,
                    assigneeEmail: email || t.assigneeEmail,
                    dispatchChannel: channel,
                    updatedAt: new Date().toISOString(),
                  }
                : t
            ),
            auditLog: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: new Date().toISOString(),
                actor: "majed" as const,
                action: `MAJED_TASK_${status.toUpperCase()}`,
                detail: `${actorName} responded "${formatTaskStatus(status, "en")}" directly from ${chEn}.`,
                detailAr: `استجاب ${actorName} بحالة «${formatTaskStatus(status, "ar")}» مباشرة من ${chAr}.`,
              },
              ...s.auditLog,
            ].slice(0, 50),
          };
        }),

      prepareProtectiveNotice: (contractId) =>
        set((s) => {
          const target = s.contracts.find((c) => c.id === contractId);
          const label = target ? target.counterparty.en : contractId;
          const labelAr = target ? target.counterparty.ar : contractId;
          return {
            protectiveNoticesPrepared: {
              ...s.protectiveNoticesPrepared,
              [contractId]: new Date().toISOString(),
            },
            auditLog: [
              {
                id: `AUD-${Date.now()}`,
                timestamp: new Date().toISOString(),
                actor: s.activePersona ?? "khalid",
                action: "PROTECTIVE_NOTICE_PACK_PREPARED",
                detail: `Prepared protective non-renewal notice pack for ${label}.`,
                detailAr: `تم تجهيز مسودة إشعار عدم التجديد لعقد ${labelAr}.`,
              },
              ...s.auditLog,
            ].slice(0, 50),
          };
        }),

      importContract: (contract) => {
        const state = get();
        const exists = state.contracts.some((c) => c.id === contract.id);
        const nextContracts = exists
          ? state.contracts.map((c) => (c.id === contract.id ? contract : c))
          : [contract, ...state.contracts];

        const suggestedLinks = suggestLinksForContract(contract, state.contracts, state.links);
        const nextLinks = [
          ...suggestedLinks.filter((sl) => !state.links.some((el) => el.id === sl.id)),
          ...state.links,
        ];

        const extraMajedTasks: MajedTask[] =
          contract.id === "IMP-01" && !state.majedTasks.some((t) => t.id === "MJD-IMP-01")
            ? [
                {
                  id: "MJD-IMP-01",
                  contractId: "IMP-01",
                  clauseNumber: "Clause 3.1 & 4.1",
                  kind: "day1_setup",
                  title: {
                    ar: "إعداد ما بعد التوقيع: تفعيل تنبيهات الحوادث خلال 4 ساعات وخطة النسخ داخل المملكة",
                    en: "Day-0 Setup: Configure 4h SAMA incident alerting & KSA-only DR plan",
                  },
                  body: {
                    ar: "تم توقيع ملحق مصرف الرمال اليوم — يرجى ضبط تنبيهات الحوادث الحرجة على 4 ساعات ومراجعة خيار النسخ الاحتياطي داخل المملكة مع فريق البنية التحتية.",
                    en: "Masraf Al-Rimal SAMA Addendum signed today — configure 4h critical cyber-incident escalation and review KSA-only DR migration options.",
                  },
                  plainCreditExplainer: {
                    ar: "مهمة تفعيل فورية بعد التوقيع لضمان الالتزام بضوابط البنك المركزي منذ اليوم الأول.",
                    en: "Day-1 operational setup task (not a credit claim) to prevent addendum breach.",
                  },
                  dueDate: "2026-12-17",
                  daysLeft: 7,
                  verifiedByLegal: false,
                  status: "pending",
                },
              ]
            : [];

        set({
          contracts: nextContracts,
          links: nextLinks,
          majedTasks: [...extraMajedTasks, ...state.majedTasks],
          auditLog: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: state.activePersona ?? "noura",
              action: "CONTRACT_IMPORTED",
              detail: `Imported ${contract.counterparty.en} (${suggestedLinks.length} suggested dependency link${suggestedLinks.length === 1 ? "" : "s"}).`,
              detailAr: `تم استيراد عقد ${contract.counterparty.ar}${suggestedLinks.length > 0 ? " واقتراح ارتباط بمورّد" : ""}.`,
            },
            ...state.auditLog,
          ].slice(0, 50),
        });

        return { suggestedLinks };
      },

      archiveContract: (contractId) => {
        const s = get();
        const contract = s.contracts.find((c) => c.id === contractId);
        if (!contract || archiveBlock(contract, s.majedTasks)) return;
        const own = (l: ContractLink) => l.upstreamContractId === contractId || l.downstreamContractId === contractId;
        set({
          contracts: s.contracts.filter((c) => c.id !== contractId),
          links: s.links.filter((l) => !own(l)),
          archived: [{ contract, links: s.links.filter(own), archivedAt: TODAY_ISO }, ...s.archived], // the workspace runs on its own "today"
          auditLog: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: s.activePersona ?? "noura",
              action: "CONTRACT_ARCHIVED",
              detail: `Archived ${contract.counterparty.en} (${contract.id}); it no longer counts in totals.`,
              detailAr: `أُرشف عقد ${contract.counterparty.ar} (${contract.id}) ولم يعد يُحتسب في المجاميع.`,
            },
            ...s.auditLog,
          ].slice(0, 50),
        });
      },

      restoreContract: (contractId) => {
        const s = get();
        const entry = s.archived.find((a) => a.contract.id === contractId);
        if (!entry) return;
        set({
          contracts: [entry.contract, ...s.contracts.filter((c) => c.id !== contractId)],
          links: [...entry.links.filter((l) => !s.links.some((x) => x.id === l.id)), ...s.links],
          archived: s.archived.filter((a) => a.contract.id !== contractId),
          auditLog: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: s.activePersona ?? "noura",
              action: "CONTRACT_RESTORED",
              detail: `Restored ${entry.contract.counterparty.en} (${contractId}).`,
              detailAr: `استُعيد عقد ${entry.contract.counterparty.ar} (${contractId}).`,
            },
            ...s.auditLog,
          ].slice(0, 50),
        });
      },

      deleteArchivedContract: (contractId) => {
        const s = get();
        const entry = s.archived.find((a) => a.contract.id === contractId);
        if (!entry) return;
        set({
          archived: s.archived.filter((a) => a.contract.id !== contractId),
          auditLog: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: s.activePersona ?? "noura",
              action: "CONTRACT_DELETED",
              detail: `Deleted ${entry.contract.counterparty.en} (${contractId}) for good.`,
              detailAr: `حُذف عقد ${entry.contract.counterparty.ar} (${contractId}) نهائياً.`,
            },
            ...s.auditLog,
          ].slice(0, 50),
        });
      },

      pinWatch: (title, query, chips) =>
        set((s) => ({
          watches: [
            {
              id: `WCH-${Date.now()}`,
              title,
              query,
              chips: structuredClone(chips),
              createdAt: TODAY_ISO,
            },
            ...s.watches,
          ],
        })),

      removeWatch: (watchId) =>
        set((s) => ({
          watches: s.watches.filter((w) => w.id !== watchId),
        })),

      recordQuery: (query, chips) =>
        set((s) => ({
          recentQueries: [
            { query, chips: structuredClone(chips) },
            ...s.recentQueries.filter((r) => r.query !== query),
          ].slice(0, 5),
        })),

      setTourRailOpen: (open) => set({ tourRailOpen: open }),

      markTodayDone: (id) => set((s) => ({ todayDone: { ...s.todayDone, [id]: s.activePersona ?? "noura" } })),

      resetDemoData: () => {
        const currentPersona = get().activePersona;
        const currentLocale = get().locale;
        set({
          ...makeInitialData(),
          activePersona: currentPersona,
          locale: currentLocale,
        });
      },
    }),
    {
      name: "sawari-signit-state-v2",
      version: 2,
    }
  )
);
