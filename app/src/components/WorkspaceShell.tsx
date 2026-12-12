"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSearch,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LogOut,
  Pin,
  RotateCcw,
  Search,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { runClauseSearch } from "@/engines/clauseSearch";
import { PERSONAS, t } from "@/lib/i18n";
import { Contract, FilterChip, PersonaId, TODAY_HIJRI, TODAY_HIJRI_AR, TODAY_ISO } from "@/types/domain";
import { LoginView } from "./LoginView";
import { LandingView } from "./LandingView";
import { OverviewView } from "./OverviewView";
import { PortfolioTimeView, type RenewalTableFilter } from "./PortfolioTimeView";
import { HandoverStressView } from "./HandoverStressView";
import { ContractsVaultView } from "./ContractsVaultView";
import { ClauseLineUpView, type ClauseSearchIntent } from "./ClauseLineUpView";
import { ClauseViewerDrawer } from "./ClauseViewerDrawer";
import { ImportVaultModal } from "./ImportVaultModal";
import { RescanRequestModal } from "./RescanRequestModal";
import { ActionsQueueView } from "./ActionsQueueView";
import { CreateActionModal, type ActionDraft } from "./CreateActionModal";
import { RichRiyalText } from "./SarCurrency";

export type ActiveTab = "overview" | "portfolio" | "handover" | "contracts" | "actions" | "clauses";
export type HandoverSubTab = "dependencies" | "outage" | "triage";

export function WorkspaceShell() {
  const {
    locale,
    activePersona,
    contracts,
    links,
    majedTasks,
    watches,
    auditLog,
    tourRailOpen,
    setLocale,
    loginAs,
    logout,
    setScrubDayOffset,
    verifyContract,
    importContract,
    syncTaskFromChannel,
    resolveExcludedScan,
    syncRescanFromChannel,
    setTourRailOpen,
    resetDemoData,
  } = useAppStore();

  const [hydrated, setHydrated] = useState(false);
  const [showLoginScreen, setShowLoginScreen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [handoverSubTab, setHandoverSubTab] = useState<HandoverSubTab>("dependencies");
  const [focusVendorId, setFocusVendorId] = useState<string | undefined>(undefined);
  const [portfolioFilter, setPortfolioFilter] = useState<RenewalTableFilter>("all");
  const [searchIntent, setSearchIntent] = useState<ClauseSearchIntent | null>(null);
  const [globalQuery, setGlobalQuery] = useState("");
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [rescanContractId, setRescanContractId] = useState<string | null>(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionDraft, setActionDraft] = useState<ActionDraft | null>(null);
  const [viewerContractId, setViewerContractId] = useState<string | null>(null);
  const [viewerClauseNumber, setViewerClauseNumber] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: string; detail: string } | null>(null);
  const lastSeenAuditId = useRef<string | null>(null);
  const pendingDeepLinkTabRef = useRef<ActiveTab | null>(null);

  useEffect(() => {
    setHydrated(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get("dispatchSync");
      if (raw) {
        const b64 = raw.replace(/-/g, "+").replace(/_/g, "/");
        const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
        const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
        const decoded = JSON.parse(new TextDecoder().decode(bytes)) as {
          taskId?: string;
          status?: "pending" | "on_it" | "done" | "reassigned" | "escalated";
          assigneeName?: string;
          assigneeRole?: string;
          assigneeEmail?: string;
        };
        if (decoded.taskId && decoded.status) {
          syncTaskFromChannel(
            decoded.taskId,
            decoded.status,
            decoded.assigneeName || "Assignee",
            "email",
            decoded.assigneeRole,
            decoded.assigneeEmail
          );
          pendingDeepLinkTabRef.current = "actions";
          if (!useAppStore.getState().activePersona) {
            loginAs("noura");
          }
          setActiveTab("actions");
        }
        window.history.replaceState({}, "", window.location.pathname);
      }

      const rescanSyncRaw = params.get("rescanSync");
      if (rescanSyncRaw) {
        const b64 = rescanSyncRaw.replace(/-/g, "+").replace(/_/g, "/");
        const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
        const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
        const decoded = JSON.parse(new TextDecoder().decode(bytes)) as {
          contractId?: string;
          status?: "uploaded_clean" | "in_progress" | "unavailable";
          recipientName?: string;
          recipientRole?: string;
          recipientEmail?: string;
        };
        if (decoded.contractId && decoded.status) {
          syncRescanFromChannel(
            decoded.contractId,
            decoded.status,
            decoded.recipientName || "Contact",
            decoded.recipientRole,
            decoded.recipientEmail
          );
          pendingDeepLinkTabRef.current = "contracts";
          if (!useAppStore.getState().activePersona) {
            loginAs("khalid");
          }
          setActiveTab("contracts");
        }
        window.history.replaceState({}, "", window.location.pathname);
      }

      const rescanRaw = params.get("rescanResolve");
      if (rescanRaw) {
        const b64 = rescanRaw.replace(/-/g, "+").replace(/_/g, "/");
        const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
        const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
        const decoded = JSON.parse(new TextDecoder().decode(bytes)) as { contractId?: string; uploaderName?: string };
        if (decoded.contractId) {
          resolveExcludedScan(decoded.contractId, decoded.uploaderName);
          pendingDeepLinkTabRef.current = "contracts";
          if (!useAppStore.getState().activePersona) {
            loginAs("khalid");
          }
          setActiveTab("contracts");
        }
        window.history.replaceState({}, "", window.location.pathname);
      }
    } catch {
      // Ignore malformed sync param
    }
  }, [loginAs, resolveExcludedScan, syncRescanFromChannel, syncTaskFromChannel]);

  // Live polling for email-dispatched clean-copy requests
  useEffect(() => {
    const activeRequests = contracts.filter(
      (c) =>
        c.verificationState === "excluded_scan" &&
        c.reScanRequestedTo?.dispatchId &&
        c.reScanRequestedTo.status !== "uploaded_clean"
    );
    if (activeRequests.length === 0) return;

    let cancelled = false;
    async function poll() {
      for (const c of activeRequests) {
        const dispatchId = c.reScanRequestedTo?.dispatchId;
        if (!dispatchId || cancelled) continue;
        try {
          const res = await fetch(`/api/dispatch/rescan/status?dispatchId=${encodeURIComponent(dispatchId)}`);
          if (!res.ok) continue;
          const json = (await res.json()) as {
            ok?: boolean;
            record?: {
              contractId: string;
              status: "sent" | "in_progress" | "uploaded_clean" | "unavailable";
              recipientName: string;
              recipientRole: string;
              recipientEmail: string;
              respondedViaEmail: boolean;
            } | null;
          };
          if (
            json.ok &&
            json.record &&
            json.record.respondedViaEmail &&
            json.record.status !== "sent" &&
            json.record.status !== c.reScanRequestedTo?.status
          ) {
            syncRescanFromChannel(
              json.record.contractId,
              json.record.status,
              json.record.recipientName,
              json.record.recipientRole,
              json.record.recipientEmail
            );
          }
        } catch {
          // Ignore transient poll errors
        }
      }
    }

    const timer = setInterval(() => void poll(), 4000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [contracts, syncRescanFromChannel]);

  // Global live polling for email-dispatched action items (stays active until completed)
  useEffect(() => {
    const activeEmailTasks = majedTasks.filter(
      (tk) => tk.dispatchChannel === "email" && tk.dispatchId && tk.status !== "done"
    );
    if (activeEmailTasks.length === 0) return;

    let cancelled = false;
    async function pollActions() {
      for (const tk of activeEmailTasks) {
        if (!tk.dispatchId || cancelled) continue;
        try {
          const res = await fetch(`/api/dispatch/status?dispatchId=${encodeURIComponent(tk.dispatchId)}`);
          if (!res.ok) continue;
          const json = (await res.json()) as {
            ok: boolean;
            record?: {
              taskId: string;
              status: "pending" | "on_it" | "done" | "reassigned" | "escalated";
              assigneeName: string;
              assigneeRole: string;
              assigneeEmail: string;
              respondedViaEmail: boolean;
            } | null;
          };
          if (json.ok && json.record?.respondedViaEmail) {
            syncTaskFromChannel(
              json.record.taskId,
              json.record.status,
              json.record.assigneeName,
              "email",
              json.record.assigneeRole,
              json.record.assigneeEmail
            );
          }
        } catch {
          // Ignore transient poll errors
        }
      }
    }

    const timer = setInterval(() => void pollActions(), 4000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [majedTasks, syncTaskFromChannel]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  useEffect(() => {
    if (activePersona) {
      if (pendingDeepLinkTabRef.current) {
        setActiveTab(pendingDeepLinkTabRef.current);
        pendingDeepLinkTabRef.current = null;
      } else {
        setActiveTab(PERSONAS[activePersona].defaultView);
      }
    }
  }, [activePersona]);

  // Ctrl+K / Cmd+K global search shortcut + click-outside dropdown close
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchDropdownOpen(true);
      } else if (e.key === "Escape") {
        setSearchDropdownOpen(false);
      }
    }
    function onPointerDown(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchDropdownOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  // Live toast feedback on real state mutations
  useEffect(() => {
    const latest = auditLog[0];
    if (!latest) return;
    if (lastSeenAuditId.current === null) {
      lastSeenAuditId.current = latest.id;
      return;
    }
    if (latest.id !== lastSeenAuditId.current) {
      lastSeenAuditId.current = latest.id;
      if (latest.action !== "SIGN_IN" && latest.action !== "PORTFOLIO_INDEXED") {
        setToast({ id: latest.id, detail: locale === "ar" && latest.detailAr ? latest.detailAr : latest.detail });
        const timer = setTimeout(() => setToast(null), 3200);
        return () => clearTimeout(timer);
      }
    }
  }, [auditLog, locale]);

  if (!hydrated) {
    return <div className="min-h-screen" style={{ backgroundColor: "var(--ground)" }} />;
  }

  if (!activePersona) {
    if (showLoginScreen) {
      return <LoginView onBackToLanding={() => setShowLoginScreen(false)} />;
    }
    return <LandingView onEnterWorkspace={() => setShowLoginScreen(true)} />;
  }

  const persona = PERSONAS[activePersona];
  const viewerContract = viewerContractId ? contracts.find((c) => c.id === viewerContractId) ?? null : null;
  const pendingLinksCount = links.filter((l) => l.status === "pending").length;
  const needsReviewCount = contracts.filter((c) => c.verificationState === "needs_review").length;
  const openActionsCount = majedTasks.filter((tk) => tk.status !== "done").length;

  function openCreateAction(draft: ActionDraft | null = null) {
    setActionDraft(draft);
    setActionModalOpen(true);
  }

  function openClauseViewer(contract: Contract, clauseNumber?: string) {
    setViewerContractId(contract.id);
    setViewerClauseNumber(clauseNumber ?? null);
  }

  function jumpToContract(contractId: string, clauseNumber?: string) {
    setViewerContractId(contractId);
    setViewerClauseNumber(clauseNumber ?? null);
  }

  function handleNavigate(
    tab: ActiveTab,
    subTab?: HandoverSubTab,
    opts?: { portfolioFilter?: RenewalTableFilter; scrubDayOffset?: number }
  ) {
    if (tab === "handover" && subTab) {
      setHandoverSubTab(subTab);
    }
    if (tab === "portfolio") {
      setPortfolioFilter(opts?.portfolioFilter ?? "all");
      if (opts?.scrubDayOffset !== undefined) {
        setScrubDayOffset(opts.scrubDayOffset);
      }
    }
    setActiveTab(tab);
  }

  function handleOpenClauseSearch(opts?: { query?: string; chips?: FilterChip[]; runAi?: boolean }) {
    if (opts) {
      setSearchIntent({
        nonce: Date.now(),
        query: opts.query ?? "",
        chips: opts.chips,
        runAi: opts.runAi,
      });
      if (opts.query) setGlobalQuery(opts.query);
    }
    setSearchDropdownOpen(false);
    setActiveTab("clauses");
  }

  function handleGlobalSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = globalQuery.trim();
    if (!q) {
      handleOpenClauseSearch();
      return;
    }
    handleOpenClauseSearch({ query: q, runAi: true });
  }

  const navItems: Array<{
    id: ActiveTab;
    en: string;
    ar: string;
    icon: typeof Clock;
    badge?: number;
  }> = [
    { id: "overview", en: "Overview", ar: "الرئيسية", icon: LayoutDashboard },
    { id: "portfolio", en: "Renewals & Timeline", ar: "التجديدات والمواعيد", icon: Clock, badge: needsReviewCount },
    { id: "handover", en: "Dependencies & Risk", ar: "ترابط العقود والمخاطر", icon: Activity, badge: pendingLinksCount },
    { id: "contracts", en: "Contracts", ar: "سجل العقود", icon: FolderKanban, badge: contracts.length },
    { id: "actions", en: "Actions & Follow-ups", ar: "التكليفات والمتابعة", icon: ClipboardCheck, badge: openActionsCount },
  ];

  const activeNavMeta =
    navItems.find((n) => n.id === activeTab) ?? {
      id: "clauses" as ActiveTab,
      en: "Clause Search",
      ar: "نتائج البحث في البنود",
      icon: FileSearch,
    };

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: "var(--ground)" }} data-testid="workspace-shell">
      {/* LEFT OBSIDIAN NAVIGATION RAIL (Viewport-pinned, independent of main page scroll) */}
      <aside
        className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col justify-between overflow-y-auto border-e lg:flex"
        style={{ backgroundColor: "var(--rail-bg)", borderColor: "var(--rail-border)", color: "var(--rail-ink)" }}
      >
        <div className="p-4">
          {/* Brand: Clear Product (Signit) vs Customer Tenant (Sawari Workspace) */}
          <div className="px-2 py-2">
            <div className="flex items-center gap-3">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border text-xs font-bold"
                style={{ borderColor: "rgba(45,212,191,0.28)", backgroundColor: "var(--rail-surface)", color: "#2DD4BF" }}
              >
                S
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-semibold text-white">Signit</span>
                  <span
                    className="rounded px-1.5 py-0.5 text-[9.5px] font-semibold"
                    style={{ backgroundColor: "rgba(45,212,191,0.14)", color: "#2DD4BF" }}
                  >
                    {t(locale, "AI", "ذكي")}
                  </span>
                </div>
                <div className="truncate text-[10.5px]" style={{ color: "var(--rail-subtle)" }}>
                  {t(locale, "Post-Signature Intelligence", "ذكاء ما بعد التوقيع")}
                </div>
              </div>
            </div>
            <div
              data-testid="workspace-tenant-badge"
              className="mt-3 rounded-md border px-2.5 py-1.5 text-[10.5px]"
              style={{ borderColor: "var(--rail-border)", backgroundColor: "var(--rail-surface)" }}
            >
              <div className="text-[9.5px] font-medium" style={{ color: "var(--rail-subtle)" }}>
                {t(locale, "Active Workspace", "مساحة العمل")}
              </div>
              <div className="mt-0.5 truncate font-semibold text-slate-100">
                {t(locale, "Sawari Managed Services", "سواري للخدمات المدارة")}
              </div>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav className="mt-6 space-y-1" aria-label="Workspace views">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? "var(--rail-active)" : "transparent",
                    color: active ? "#FFFFFF" : "var(--rail-muted)",
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={15} strokeWidth={1.6} style={{ color: active ? "#2DD4BF" : "var(--rail-subtle)" }} />
                    <span>{t(locale, item.en, item.ar)}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      dir="ltr"
                      className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: active ? "rgba(45,212,191,0.16)" : "rgba(255,255,255,0.06)",
                        color: active ? "#2DD4BF" : "var(--rail-muted)",
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Quiet Date Stamp + Rail Actions */}
        <div className="border-t p-3 text-xs" style={{ borderColor: "var(--rail-border)" }}>
          <div className="mb-2.5 px-3">
            <div className="font-mono-num text-[11px] font-medium text-slate-300">
              {t(locale, "10 Dec 2026", "10 ديسمبر 2026")}
            </div>
            <div className="font-mono-num text-[10.5px] text-teal-400">
              {t(locale, TODAY_HIJRI, TODAY_HIJRI_AR)}
            </div>
          </div>
          <button
            type="button"
            data-testid="tour-rail-toggle"
            onClick={() => setTourRailOpen(!tourRailOpen)}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-start font-medium hover:bg-white/5"
            style={{ color: tourRailOpen ? "#2DD4BF" : "var(--rail-muted)" }}
          >
            <BookOpen size={14} strokeWidth={1.5} />
            <span>{t(locale, "Guided Walkthrough", "جولة سريعة")}</span>
          </button>
          <button
            type="button"
            data-testid="reset-demo-btn"
            onClick={resetDemoData}
            className="mt-0.5 flex w-full items-center gap-2 rounded-md px-3 py-2 text-start font-medium hover:bg-white/5"
            style={{ color: "var(--rail-muted)" }}
          >
            <RotateCcw size={14} strokeWidth={1.5} />
            <span>{t(locale, "Reset Workspace", "إعادة ضبط البيانات")}</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT COLUMN */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Crisp Top Command Header */}
        <header
          className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b px-6 py-3.5"
          style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline)" }}
        >
          <div className="flex shrink-0 items-center gap-4">
            <h1 className="whitespace-nowrap text-base font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
              {t(locale, activeNavMeta.en, activeNavMeta.ar)}
            </h1>
            {/* Mobile compact nav */}
            <div className="flex items-center gap-1 lg:hidden">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className="rounded px-2 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: activeTab === item.id ? "var(--accent-tint)" : "transparent",
                    color: activeTab === item.id ? "var(--accent)" : "var(--ink-muted)",
                  }}
                >
                  {t(locale, item.en.split(" ")[0], item.ar.split(" ")[0])}
                </button>
              ))}
            </div>
          </div>

          {/* Center: Global AI Clause Search Bar (Accessible from EVERY screen via click or Ctrl+K) */}
          <div ref={searchBoxRef} className="relative hidden max-w-lg flex-1 md:block">
            <form
              onSubmit={handleGlobalSearchSubmit}
              className="flex items-center gap-2 rounded-lg border px-3 py-1.5 transition-colors focus-within:border-[var(--accent)]"
              style={{
                backgroundColor: "var(--ground)",
                borderColor: searchDropdownOpen ? "var(--accent)" : "var(--hairline-strong)",
              }}
            >
              <Search size={14} strokeWidth={1.7} className="shrink-0" style={{ color: "var(--ink-subtle)" }} />
              <input
                ref={searchInputRef}
                type="text"
                value={globalQuery}
                data-testid="global-search-input"
                onFocus={() => setSearchDropdownOpen(true)}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder={t(
                  locale,
                  "Search clauses or ask AI (e.g., data outside KSA)...",
                  "ابحث في البنود أو اسأل بالذكاء الاصطناعي (مثال: بيانات خارج المملكة)..."
                )}
                className="w-full bg-transparent text-xs outline-none"
                style={{ color: "var(--ink)" }}
              />
              <kbd
                dir="ltr"
                className="font-mono-num hidden shrink-0 rounded border bg-white px-1.5 py-0.5 text-[10px] font-medium xl:inline-block"
                style={{ borderColor: "var(--hairline-strong)", color: "var(--ink-subtle)" }}
              >
                Ctrl K
              </kbd>
            </form>

            {searchDropdownOpen && (
              <div
                data-testid="global-search-dropdown"
                className="absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-lg border text-xs"
                style={{
                  backgroundColor: "var(--sheet)",
                  borderColor: "var(--hairline-strong)",
                  boxShadow: "var(--shadow-md)",
                }}
              >
                <div className="border-b px-3.5 py-2 text-[11px] font-semibold" style={{ color: "var(--ink-subtle)", backgroundColor: "var(--ground)" }}>
                  {t(locale, "Saved Clause Searches", "عمليات البحث المحفوظة")}
                </div>
                <div className="divide-y" style={{ borderColor: "var(--hairline)" }}>
                  {watches.map((w) => {
                    const hitCount = runClauseSearch(contracts, w.chips).hits.length;
                    const label =
                      w.id === "WCH-01"
                        ? t(locale, "Data outside KSA", "عقود تخزّن بيانات خارج المملكة")
                        : w.id === "WCH-02"
                        ? t(locale, "AR vs EN Notice Mismatch", "اختلاف مهلة الإشعار بين العربي والإنجليزي")
                        : w.title;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() =>
                          handleOpenClauseSearch({
                            query: w.query,
                            chips: w.chips.map((c) => ({ ...c })),
                          })
                        }
                        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-start hover:bg-[var(--row-hover)]"
                      >
                        <span className="flex items-center gap-2 font-medium" style={{ color: "var(--ink)" }}>
                          <Pin size={12} strokeWidth={1.6} style={{ color: "var(--accent)" }} />
                          <span>{label}</span>
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono-num rounded px-1.5 py-0.5 text-[10.5px] font-semibold"
                          style={{ backgroundColor: "var(--ground)", color: "var(--ink-muted)" }}
                        >
                          {hitCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="border-t px-3.5 py-2" style={{ backgroundColor: "var(--ground)", borderColor: "var(--hairline)" }}>
                  <button
                    type="button"
                    data-testid="nav-tab-clauses"
                    onClick={() => handleOpenClauseSearch()}
                    className="flex w-full items-center justify-between text-[11.5px] font-semibold hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    <span className="flex items-center gap-1.5">
                      <FileSearch size={13} strokeWidth={1.6} />
                      {t(locale, "Open Full Clause Search & Board Report", "فتح صفحة البحث في البنود وتقرير الإدارة")}
                    </span>
                    <span aria-hidden="true">{locale === "ar" ? "←" : "→"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <button
              type="button"
              data-testid="locale-toggle"
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium hover:bg-[var(--ground)]"
              style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
            >
              <Globe size={13} strokeWidth={1.5} />
              {locale === "en" ? "عربي" : "EN"}
            </button>

            {/* Real Profile Account Menu */}
            <div className="relative">
              <button
                type="button"
                data-testid="profile-menu-btn"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-md border px-2.5 py-1.5 hover:bg-[var(--ground)]"
                style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
              >
                <span
                  className="font-mono-num flex h-6 w-6 items-center justify-center rounded text-[10px] font-semibold text-white"
                  style={{ backgroundColor: "var(--rail-bg)" }}
                >
                  {persona.monogram}
                </span>
                <div className="hidden text-start sm:block">
                  <div className="text-xs font-semibold leading-none">{t(locale, persona.nameEn, persona.nameAr)}</div>
                  <div className="mt-0.5 text-[10px] leading-none" style={{ color: "var(--ink-subtle)" }}>
                    {t(locale, persona.roleEn, persona.roleAr)}
                  </div>
                </div>
              </button>

              {profileMenuOpen && (
                <div
                  className="absolute end-0 top-full z-40 mt-2 w-64 rounded-lg border p-2 text-xs"
                  style={{
                    backgroundColor: "var(--sheet)",
                    borderColor: "var(--hairline-strong)",
                    boxShadow: "var(--shadow-sm)",
                  }}
                >
                  <div className="border-b px-2.5 py-2">
                    <div className="font-semibold">{t(locale, persona.nameEn, persona.nameAr)}</div>
                    <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                      {persona.email}
                    </div>
                  </div>
                  <div className="py-1.5">
                    <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
                      {t(locale, "Switch Account", "تغيير الحساب")}
                    </div>
                    {(["noura", "khalid", "faisal"] as PersonaId[]).map((pid) => {
                      const p = PERSONAS[pid];
                      return (
                        <button
                          key={pid}
                          type="button"
                          data-testid={`switch-account-${pid}`}
                          onClick={() => {
                            loginAs(pid);
                            setProfileMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-start hover:bg-[var(--ground)]"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <User size={12} strokeWidth={1.5} />
                            {t(locale, p.nameEn, p.nameAr)}
                          </span>
                          <span className="text-[10px]" style={{ color: "var(--ink-subtle)" }}>
                            {pid === "noura"
                              ? t(locale, "Legal", "قانونية")
                              : pid === "khalid"
                              ? t(locale, "Ops", "مشتريات")
                              : t(locale, "CFO", "مالية")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="border-t pt-1.5">
                    <button
                      type="button"
                      data-testid="sign-out-btn"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setShowLoginScreen(true);
                        logout();
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-start font-medium hover:bg-[var(--risk-tint)]"
                      style={{ color: "var(--risk)" }}
                    >
                      <LogOut size={12} strokeWidth={1.5} />
                      {t(locale, "Sign out", "تسجيل الخروج")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Optional Collapsible Product Walkthrough Rail */}
        {tourRailOpen && (
          <div
            className="border-b px-6 py-2.5 text-xs"
            style={{ backgroundColor: "var(--accent-tint)", borderColor: "var(--hairline-strong)" }}
            data-testid="guided-tour-rail"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold" style={{ color: "var(--accent)" }}>
                  {t(locale, "Key Workflows:", "أهم المسارات:")}
                </span>
                <button type="button" onClick={() => handleNavigate("handover", "dependencies")} className="underline">
                  1. {t(locale, "Confirm Vendor Dependencies", "مراجعة ارتباطات الموردين")}
                </button>
                <span>→</span>
                <button type="button" onClick={() => handleNavigate("handover", "outage")} className="underline">
                  2. {t(locale, "Outage Claim & Legal Position", "مطالبة التعويض والتفسير القانوني")}
                </button>
                <span>→</span>
                <button type="button" onClick={() => handleNavigate("portfolio")} className="underline">
                  3. {t(locale, "Renewal Timeline & Notice Readiness", "مواعيد التجديد وتجهيز الإشعارات")}
                </button>
                <span>→</span>
                <button type="button" onClick={() => handleNavigate("clauses")} className="underline">
                  4. {t(locale, "Clause Search & Board Pack", "البحث في البنود وتقرير المجلس")}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setTourRailOpen(false)}
                className="font-semibold underline"
                style={{ color: "var(--ink-muted)" }}
              >
                {t(locale, "Hide", "إخفاء")}
              </button>
            </div>
          </div>
        )}

        {/* Spacious Main Workspace Canvas */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8 lg:px-8">
          {activeTab === "overview" && (
            <OverviewView
              onNavigate={handleNavigate}
              onOpenClauseViewer={openClauseViewer}
              onOpenImport={() => setImportOpen(true)}
              onOpenRescan={(c) => setRescanContractId(c.id)}
              onCreateAction={(draft) => openCreateAction(draft)}
              onOpenClauseSearch={handleOpenClauseSearch}
            />
          )}
          {activeTab === "portfolio" && (
            <PortfolioTimeView
              initialTableFilter={portfolioFilter}
              onOpenClauseViewer={openClauseViewer}
              onNavigateToRisk={() => handleNavigate("handover", "outage")}
              onNavigateToActions={() => handleNavigate("actions")}
              onCreateAction={(draft) => openCreateAction(draft)}
              onOpenRescan={(c) => setRescanContractId(c.id)}
            />
          )}
          {activeTab === "handover" && (
            <HandoverStressView
              initialSubTab={handoverSubTab}
              focusVendorId={focusVendorId}
              onOpenClauseViewer={openClauseViewer}
              onOpenImport={() => setImportOpen(true)}
              onCreateAction={(draft) => openCreateAction(draft)}
            />
          )}
          {activeTab === "contracts" && (
            <ContractsVaultView
              onOpenClauseViewer={openClauseViewer}
              onOpenImport={() => setImportOpen(true)}
              onOpenRescan={(c) => setRescanContractId(c.id)}
            />
          )}
          {activeTab === "actions" && (
            <ActionsQueueView
              onOpenClauseViewer={openClauseViewer}
              onOpenCreateAction={() => openCreateAction(null)}
            />
          )}
          {activeTab === "clauses" && (
            <ClauseLineUpView searchIntent={searchIntent} onOpenClauseViewer={openClauseViewer} />
          )}
        </main>

        {/* Clean Institutional Footer */}
        <footer
          className="border-t px-6 py-3 text-[11px]"
          style={{ backgroundColor: "var(--sheet)", color: "var(--ink-subtle)" }}
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={13} strokeWidth={1.5} style={{ color: "var(--verified)" }} />
              {t(
                locale,
                "In-Kingdom KSA Deployment · Zero-Retention AI · Sawari Contract Intelligence",
                "استضافة سحابية داخل المملكة · معالجة ذكية دون تخزين بيانات العقود · منصة سواري"
              )}
            </span>
            <span dir="ltr" className="font-mono-num">
              {t(locale, `Sawari Managed Services · ${TODAY_ISO}`, `سواري للخدمات المدارة · ${TODAY_ISO}`)}
            </span>
          </div>
        </footer>
      </div>

      {/* Live Toast Feedback (Sits cleanly just below Top Bar so it never covers Global Search or content) */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-[68px] z-40 flex justify-center px-4">
          <div
            key={toast.id}
            className="toast-enter pointer-events-auto flex items-center gap-2.5 rounded-lg border px-4 py-2 text-xs font-medium text-white"
            style={{ backgroundColor: "var(--rail-bg)", borderColor: "rgba(255,255,255,0.14)", boxShadow: "var(--shadow-md)" }}
          >
            <CheckCircle2 size={15} strokeWidth={1.7} className="shrink-0 text-emerald-400" />
            <span>
              <RichRiyalText text={toast.detail} />
            </span>
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      <ImportVaultModal
        open={importOpen}
        locale={locale}
        importedIds={contracts.map((c) => c.id)}
        onImportComplete={(c) => importContract(c)}
        onOpen={() => setImportOpen(true)}
        onOpenDependencies={(vendorId) => {
          setFocusVendorId(vendorId);
          handleNavigate("handover", "dependencies");
        }}
        onClose={() => setImportOpen(false)}
      />

      <ClauseViewerDrawer
        contract={viewerContract}
        highlightClauseNumber={viewerClauseNumber}
        locale={locale}
        onClose={() => {
          setViewerContractId(null);
          setViewerClauseNumber(null);
        }}
        onVerifyContract={verifyContract}
        onJumpToContract={jumpToContract}
        onOpenRescan={(c) => setRescanContractId(c.id)}
      />

      <RescanRequestModal
        contract={rescanContractId ? contracts.find((c) => c.id === rescanContractId) ?? null : null}
        onClose={() => setRescanContractId(null)}
        onResolvedOpenClauses={(id) => {
          const updated = useAppStore.getState().contracts.find((c) => c.id === id);
          if (updated) openClauseViewer(updated, updated.clauses[0]?.clauseNumber);
        }}
      />

      <CreateActionModal
        open={actionModalOpen}
        draft={actionDraft}
        onClose={() => {
          setActionModalOpen(false);
          setActionDraft(null);
        }}
        onCreated={(goToActions) => {
          if (goToActions) setActiveTab("actions");
        }}
      />
    </div>
  );
}
