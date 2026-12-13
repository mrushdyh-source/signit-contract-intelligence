"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  FolderPlus,
  Loader2,
  Scale,
  Search,
  UserPlus,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { computeOutageStressTest } from "@/engines/slaCredit";
import {
  computeLiabilityGaps,
  computeRenewalRows,
  detectPortfolioRisks,
  getLiabilityContracts,
  getSlaVendors,
  suggestScenarios,
} from "@/engines/riskLenses";
import { ApiEnvelope, WhatIfScanOutput } from "@/ai/types";
import { Contract, ContractLink } from "@/types/domain";
import { t } from "@/lib/i18n";
import { arCount, formatClauseRef } from "@/lib/formatters";
import type { HandoverSubTab } from "./WorkspaceShell";
import type { ActionDraft } from "./CreateActionModal";
import { RichRiyalText, SarAmount, SarRange } from "./SarCurrency";

function getReviewReason(c: Contract, locale: "en" | "ar"): string {
  if (c.clauses.some((cl) => cl.hasArEnMismatch)) {
    return locale === "ar"
      ? `اختلاف مهلة الإشعار: ${c.noticeDaysGoverning ?? 90} يوماً في النص العربي مقابل ${c.noticeDaysAlternate ?? 60} يوماً في الإنجليزي`
      : `Notice mismatch: ${c.noticeDaysGoverning ?? 90}d Arabic vs ${c.noticeDaysAlternate ?? 60}d English`;
  }
  if (c.noticeCutoffHijri) {
    return locale === "ar"
      ? `تاريخ إشعار هجري (${c.noticeCutoffHijri}) — يسبق التقويم الميلادي بـ 32 يوماً`
      : `Hijri notice cutoff (${c.noticeCutoffHijri}) — 32 days earlier than Gregorian`;
  }
  if (c.dataResidency === "outside_ksa") {
    return locale === "ar"
      ? `بيانات خارج المملكة: ${c.residencyDetail.ar}`
      : `Data outside KSA: ${c.residencyDetail.en}`;
  }
  return locale === "ar"
    ? "بنود مستخرجة حديثاً تحتاج مراجعة وتأكيد الإدارة القانونية"
    : "Newly extracted terms awaiting Legal confirmation";
}

function computeLinkGapFlags(link: ContractLink, downstream: Contract | undefined, vendor: Contract) {
  const custSla = downstream?.slaUptimePct;
  const vendSla = vendor.slaUptimePct;
  const slaGap = typeof custSla === "number" && typeof vendSla === "number" && custSla > vendSla;
  const resGap = downstream?.dataResidency === "ksa_only" && vendor.dataResidency === "outside_ksa";
  const breachGap =
    typeof downstream?.breachNoticeHours === "number" &&
    typeof vendor.breachNoticeHours === "number" &&
    vendor.breachNoticeHours > downstream.breachNoticeHours;
  const liabilityGap =
    typeof downstream?.liabilityCapSar === "number" &&
    typeof vendor.liabilityCapSar === "number" &&
    downstream.liabilityCapSar > vendor.liabilityCapSar;
  const noticeGap =
    typeof downstream?.noticeDaysGoverning === "number" &&
    typeof vendor.noticeDaysGoverning === "number" &&
    vendor.noticeDaysGoverning > downstream.noticeDaysGoverning;
  const hasAnyGap = link.gaps.length > 0 || slaGap || resGap || breachGap || liabilityGap || noticeGap;
  const hasSla = typeof custSla === "number" || typeof vendSla === "number";
  const hasData =
    downstream?.dataResidency === "ksa_only" ||
    downstream?.dataResidency === "outside_ksa" ||
    vendor.dataResidency === "ksa_only" ||
    vendor.dataResidency === "outside_ksa";
  const hasLiability = typeof downstream?.liabilityCapSar === "number" && typeof vendor.liabilityCapSar === "number";
  const hasNotice =
    typeof downstream?.noticeDaysGoverning === "number" && typeof vendor.noticeDaysGoverning === "number";
  return { slaGap, resGap, breachGap, liabilityGap, noticeGap, hasAnyGap, hasSla, hasData, hasLiability, hasNotice };
}

type CellState = "gap" | "ok" | "na";
interface PromiseCell {
  key: string;
  label: string;
  promised: string;
  backed: string;
  state: CellState;
  tip: string;
}

const compactSar = (n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(2)}M` : n >= 1_000 ? `${Math.round(n / 1_000)}K` : String(n));

// Five fixed boxes per customer: what you promised -> what the vendor backs. Same five for every case, so many cases read the same way.
function buildCells(downstream: Contract | undefined, vendor: Contract, locale: "en" | "ar"): PromiseCell[] {
  const d = downstream;
  const f = computeLinkGapFlags({ gaps: [] } as unknown as ContractLink, d, vendor);
  const both = (a?: number | null, b?: number | null) => typeof a === "number" && typeof b === "number";
  const num = (v: number | null | undefined, fmt: (n: number) => string) => (typeof v === "number" ? fmt(v) : "—");
  const state = (gap: boolean, known: boolean): CellState => (gap ? "gap" : known ? "ok" : "na");
  const ksa = (r?: string) => (r === "ksa_only" ? t(locale, "KSA only", "داخل المملكة") : r === "outside_ksa" ? t(locale, "Outside KSA", "خارج المملكة") : "—");
  return [
    {
      key: "sla", label: t(locale, "Uptime", "التوافر"),
      promised: num(d?.slaUptimePct, (n) => `${n}%`), backed: num(vendor.slaUptimePct, (n) => `${n}%`),
      state: state(f.slaGap, both(d?.slaUptimePct, vendor.slaUptimePct)),
      tip: t(locale, "Uptime you promised the customer vs uptime the vendor guarantees you.", "نسبة التوافر التي وعدتَ بها العميل مقابل ما يضمنه لك المورّد."),
    },
    {
      key: "data", label: t(locale, "Data location", "موقع البيانات"),
      promised: ksa(d?.dataResidency), backed: ksa(vendor.dataResidency),
      state: state(f.resGap, d?.dataResidency === "ksa_only" && vendor.dataResidency === "ksa_only"),
      tip: t(locale, vendor.residencyDetail.en, vendor.residencyDetail.ar),
    },
    {
      key: "breach", label: t(locale, "Incident notice", "مهلة الإبلاغ"),
      promised: num(d?.breachNoticeHours, (n) => `${n}${t(locale, "h", " ساعة")}`), backed: num(vendor.breachNoticeHours, (n) => `${n}${t(locale, "h", " ساعة")}`),
      state: state(f.breachGap, both(d?.breachNoticeHours, vendor.breachNoticeHours)),
      tip: t(locale, "Hours you must tell the customer about an incident vs hours the vendor takes to tell you.", "الساعات المسموحة لإبلاغ العميل بحادثة مقابل الساعات التي يستغرقها المورّد لإبلاغك."),
    },
    {
      key: "cap", label: t(locale, "Liability cap", "سقف المسؤولية"),
      promised: num(d?.liabilityCapSar, (n) => `${t(locale, "SAR", "ريال")} ${compactSar(n)}`), backed: num(vendor.liabilityCapSar, (n) => `${t(locale, "SAR", "ريال")} ${compactSar(n)}`),
      state: state(f.liabilityGap, both(d?.liabilityCapSar, vendor.liabilityCapSar)),
      tip: t(locale, "What you could owe the customer vs the most the vendor would pay you.", "ما قد تدين به للعميل مقابل أقصى ما سيدفعه لك المورّد."),
    },
    {
      key: "notice", label: t(locale, "Exit notice", "مهلة الإشعار"),
      promised: num(d?.noticeDaysGoverning, (n) => `${n}${t(locale, "d", " يوم")}`), backed: num(vendor.noticeDaysGoverning, (n) => `${n}${t(locale, "d", " يوم")}`),
      state: state(f.noticeGap, both(d?.noticeDaysGoverning, vendor.noticeDaysGoverning)),
      tip: t(locale, "Notice days the customer needs vs notice days the vendor demands.", "أيام الإشعار التي يحتاجها العميل مقابل ما يشترطه المورّد."),
    },
  ];
}

function PromiseBox({ cell, locale }: { cell: PromiseCell; locale: "en" | "ar" }) {
  const gap = cell.state === "gap";
  return (
    <div
      title={cell.tip}
      className="rounded-md border px-2.5 py-2"
      style={{
        borderColor: gap ? "var(--risk)" : "var(--hairline)",
        backgroundColor: gap ? "var(--risk-tint)" : cell.state === "ok" ? "#FFFFFF" : "var(--ground)",
      }}
    >
      <div className="flex items-center justify-between gap-1 text-[11.5px] font-semibold" style={{ color: gap ? "var(--risk)" : "var(--ink-subtle)" }}>
        <span>{cell.label}</span>
        {gap && <AlertTriangle size={11} strokeWidth={2} />}
        {cell.state === "ok" && <CheckCircle2 size={11} strokeWidth={1.8} style={{ color: "var(--verified)" }} />}
      </div>
      {cell.state === "na" ? (
        <div className="mt-1 text-[12px]" style={{ color: "var(--ink-subtle)" }}>
          {t(locale, "Not stated", "غير مذكور")}
        </div>
      ) : (
        <div className="font-mono-num mt-1 flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: gap ? "var(--risk)" : "var(--ink)" }}>
          <bdi>{cell.promised}</bdi>
          <ArrowRight size={11} className="opacity-60 rtl:scale-x-[-1]" />
          <bdi>{cell.backed}</bdi>
        </div>
      )}
    </div>
  );
}

interface Props {
  initialSubTab?: HandoverSubTab;
  focusVendorId?: string;
  onOpenClauseViewer: (contract: Contract, clauseNumber?: string) => void;
  onOpenImport: () => void;
  onCreateAction: (draft: ActionDraft) => void;
}

export function HandoverStressView({ initialSubTab = "dependencies", focusVendorId, onOpenClauseViewer, onOpenImport, onCreateAction }: Props) {
  const {
    locale,
    contracts,
    links,
    ambiguousReading,
    selectedOutageHours,
    setOutageHours,
    decideLink,
    selectReading,
    verifyContract,
  } = useAppStore();

  const [subTab, setSubTab] = useState<HandoverSubTab>(initialSubTab);
  useEffect(() => {
    if (focusVendorId) setSelectedVendorId(focusVendorId);
  }, [focusVendorId]);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const [selectedVendorId, setSelectedVendorId] = useState<string>(focusVendorId ?? "CNT-01");
  const [depSearch, setDepSearch] = useState("");
  const [gapsOnly, setGapsOnly] = useState(false);
  const [showAllVendors, setShowAllVendors] = useState(false);

  const [stressTabRaw, setStressTab] = useState<string>("sla");
  const [stressVendorId, setStressVendorId] = useState<string>("CNT-01");
  const [rationaleDraft, setRationaleDraft] = useState(
    ambiguousReading.legalRationale ||
      (locale === "ar"
        ? "المادة 125 من نظام المعاملات المدنية: يتحمّل المورّد مسؤولية مقاولي الباطن التابعين له."
        : "CTL Art. 125: Retained sub-contractors remain within WadiGrid's performance sphere.")
  );
  useEffect(() => {
    if (!ambiguousReading.legalRationale) {
      setRationaleDraft(
        locale === "ar"
          ? "المادة 125 من نظام المعاملات المدنية: يتحمّل المورّد مسؤولية مقاولي الباطن التابعين له."
          : "CTL Art. 125: Retained sub-contractors remain within WadiGrid's performance sphere."
      );
    }
  }, [locale, ambiguousReading.legalRationale]);
  const [customScenario, setCustomScenario] = useState("");
  const [customBusy, setCustomBusy] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);
  const [customResult, setCustomResult] = useState<ApiEnvelope<WhatIfScanOutput> | null>(null);

  // Portfolio-driven risk discovery: lenses, vendors and scenario chips are derived from the live contracts
  const riskLenses = detectPortfolioRisks(contracts, links);
  const slaVendors = getSlaVendors(contracts, links);
  const stressVendor = slaVendors.find((v) => v.id === stressVendorId) ?? slaVendors[0] ?? null;
  const tierHours = (stressVendor?.slaTiers ?? []).map((tr) => tr.outageHours);
  const effectiveTierHours: Array<4 | 9 | 24> = tierHours.length > 0 ? tierHours : [4, 9, 24];
  const effectiveHours: 4 | 9 | 24 = effectiveTierHours.includes(selectedOutageHours)
    ? selectedOutageHours
    : effectiveTierHours[0];
  const stress = computeOutageStressTest(
    contracts,
    links,
    ambiguousReading,
    effectiveHours,
    stressVendor?.id ?? "CNT-01"
  );
  const wadiContract = contracts.find((c) => c.id === "CNT-01") ?? contracts[0];
  const readingContract = contracts.find((c) => c.id === ambiguousReading.contractId) ?? wadiContract;
  const showReadings = Boolean(stressVendor) && stressVendor?.id === ambiguousReading.contractId;
  const stressTabs: string[] = [...riskLenses.map((l) => l.id as string), "custom"];
  const stressTab = stressTabs.includes(stressTabRaw) ? stressTabRaw : stressTabs[0];
  const stressTabLabel = (id: string) => {
    if (id === "custom") return t(locale, "Custom Scenario", "سيناريو مخصص");
    const lens = riskLenses.find((l) => l.id === id);
    return lens ? t(locale, lens.titleEn, lens.titleAr) : id;
  };
  const vendorNameEn = stressVendor?.counterparty.en ?? "vendor";
  const vendorNameAr = stressVendor?.counterparty.ar ?? "المورّد";
  const renewalRows = computeRenewalRows(contracts);
  const liabilityGaps = computeLiabilityGaps(contracts, links);
  const liabilityContracts = getLiabilityContracts(contracts).sort(
    (a, b) => (b.liabilityCapSar ?? 0) - (a.liabilityCapSar ?? 0)
  );
  const scenarioSuggestions = suggestScenarios(contracts, links);

  const linkedUpstreamIds = new Set(links.map((l) => l.upstreamContractId));
  const infrastructureVendors = contracts.filter(
    (c) =>
      c.direction === "expense" &&
      c.verificationState !== "excluded_scan" &&
      (linkedUpstreamIds.has(c.id) || (c.slaTiers && c.slaTiers.length > 0))
  );
  const activeVendor = contracts.find((c) => c.id === selectedVendorId) ?? wadiContract;

  const vendorLinksAll = links.filter((l) => l.upstreamContractId === activeVendor.id);
  const totalRevenueAll = contracts
    .filter((c) => c.direction === "revenue" && c.verificationState !== "excluded_scan")
    .reduce((s, c) => s + c.annualSar, 0);

  const vendorExposureSar = vendorLinksAll
    .filter((l) => l.status !== "rejected")
    .reduce((s, l) => {
      const cust = contracts.find((c) => c.id === l.downstreamContractId);
      return s + (cust?.annualSar ?? 0);
    }, 0);
  const concentrationPct = totalRevenueAll > 0 ? ((vendorExposureSar / totalRevenueAll) * 100).toFixed(1) : "0.0";

  const allRows = vendorLinksAll.map((link) => {
    const downstream = contracts.find((c) => c.id === link.downstreamContractId);
    const cells = buildCells(downstream, activeVendor, locale);
    const gapCount = Math.max(cells.filter((c) => c.state === "gap").length, link.gaps.length > 0 ? 1 : 0);
    return { link, downstream, cells, gapCount };
  });
  const liveLinks = allRows.filter((r) => r.link.status !== "rejected");
  const gapRows = liveLinks.filter((r) => r.gapCount > 0);
  // Worst first, then biggest customer; the same list feeds the search and the Gaps Only toggle.
  const filteredRows = allRows
    .filter(({ downstream, link, gapCount }) => {
      if (gapsOnly && gapCount === 0) return false;
      if (depSearch.trim()) {
        const q = depSearch.toLowerCase();
        const hay = `${link.downstreamContractId} ${downstream?.counterparty.en ?? ""} ${downstream?.counterparty.ar ?? ""} ${downstream?.title.en ?? ""}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    })
    .sort((a, b) => b.gapCount - a.gapCount || (b.downstream?.annualSar ?? 0) - (a.downstream?.annualSar ?? 0));

  // Vendor picker: riskiest first. ponytail: top 5 + the active one; "+N more" expands. Search-by-vendor is the upgrade at 50+ vendors.
  const vendorStats = infrastructureVendors
    .map((v) => {
      const rows = links
        .filter((l) => l.upstreamContractId === v.id && l.status !== "rejected")
        .map((l) => buildCells(contracts.find((c) => c.id === l.downstreamContractId), v, locale).some((c) => c.state === "gap") || l.gaps.length > 0);
      return { v, count: rows.length, gaps: rows.filter(Boolean).length };
    })
    .sort((a, b) => b.gaps - a.gaps || b.count - a.count);
  const VENDOR_CAP = 5;
  const shownVendors = showAllVendors
    ? vendorStats
    : vendorStats.filter((s, i) => i < VENDOR_CAP || s.v.id === activeVendor.id);
  const hiddenVendorCount = vendorStats.length - shownVendors.length;

  const residencyGroups = {
    outside: contracts.filter((c) => c.dataResidency === "outside_ksa"),
    ksaOnly: contracts.filter((c) => c.dataResidency === "ksa_only"),
    silentOrNa: contracts.filter((c) => c.dataResidency === "silent" || c.dataResidency === "na"),
    unreadable: contracts.filter((c) => c.dataResidency === "unreadable"),
  };

  const needsReviewContracts = contracts.filter((c) => c.verificationState === "needs_review");
  const pendingLinkCount = links.filter((l) => l.status === "pending").length;
  const bankLinkConfirmed = links.some((l) => l.id === "LNK-01" && l.status === "confirmed");

  async function executeCustomScenario(scenarioText: string) {
    const trimmed = scenarioText.trim();
    if (!trimmed) return;
    setCustomBusy(true);
    setCustomError(null);
    try {
      const res = await fetch("/api/ai/whatif", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario: trimmed, contracts }),
      });
      const json = (await res.json()) as ApiEnvelope<WhatIfScanOutput> & { error?: string };
      if (!res.ok || !json.ok) {
        setCustomError(
          json.error ||
            t(locale, "Could not run the scenario scan. Please try again.", "تعذر تنفيذ فحص السيناريو. يُرجى المحاولة مجدداً.")
        );
        return;
      }
      setCustomResult(json);
    } catch {
      setCustomError(
        t(locale, "Network error while scanning clauses. Please try again.", "حدث خطأ في الاتصال أثناء فحص البنود. يُرجى المحاولة مجدداً.")
      );
    } finally {
      setCustomBusy(false);
    }
  }

  async function runCustomScenario(e: React.FormEvent) {
    e.preventDefault();
    await executeCustomScenario(customScenario);
  }

  return (
    <div className="space-y-6" data-testid="view-handover-stress">
      {/* Focused Sub-Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex rounded-lg border p-1 text-xs"
          style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline-strong)" }}
        >
          <button
            type="button"
            data-testid="risk-subtab-dependencies"
            onClick={() => setSubTab("dependencies")}
            className="flex items-center gap-2 rounded-md px-4 py-2 font-semibold transition-colors"
            style={{
              backgroundColor: subTab === "dependencies" ? "var(--teal)" : "transparent",
              color: subTab === "dependencies" ? "#FFFFFF" : "var(--ink-muted)",
            }}
          >
            <span>{t(locale, "Vendor Dependencies", "ارتباطات الموردين")}</span>
            {pendingLinkCount > 0 && (
              <span
                dir="ltr"
                className="font-mono-num rounded px-1.5 py-0.5 text-[11px]"
                style={{
                  backgroundColor: subTab === "dependencies" ? "rgba(255,255,255,0.16)" : "var(--caution-tint)",
                  color: subTab === "dependencies" ? "#FFFFFF" : "var(--caution)",
                }}
              >
                {pendingLinkCount}
              </span>
            )}
          </button>

          <button
            type="button"
            data-testid="risk-subtab-outage"
            onClick={() => setSubTab("outage")}
            className="rounded-md px-4 py-2 font-semibold transition-colors"
            style={{
              backgroundColor: subTab === "outage" ? "var(--teal)" : "transparent",
              color: subTab === "outage" ? "#FFFFFF" : "var(--ink-muted)",
            }}
          >
            {t(locale, "Risk & Scenarios", "تحليل المخاطر والسيناريوهات")}
          </button>

          <button
            type="button"
            data-testid="risk-subtab-triage"
            onClick={() => setSubTab("triage")}
            className="flex items-center gap-2 rounded-md px-4 py-2 font-semibold transition-colors"
            style={{
              backgroundColor: subTab === "triage" ? "var(--teal)" : "transparent",
              color: subTab === "triage" ? "#FFFFFF" : "var(--ink-muted)",
            }}
          >
            <span>{t(locale, "Legal Review Queue", "قائمة المراجعة القانونية")}</span>
            {needsReviewContracts.length > 0 && (
              <span
                dir="ltr"
                className="font-mono-num rounded px-1.5 py-0.5 text-[11px]"
                style={{
                  backgroundColor: subTab === "triage" ? "rgba(255,255,255,0.16)" : "var(--surface)",
                  color: subTab === "triage" ? "#FFFFFF" : "var(--ink-muted)",
                }}
              >
                {needsReviewContracts.length}
              </span>
            )}
          </button>
        </div>

        <button
          type="button"
          data-testid="open-import-vault-btn"
          onClick={onOpenImport}
          className="flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: "var(--teal)" }}
        >
          <FolderPlus size={14} strokeWidth={1.6} />
          {t(locale, "Import Contract", "إضافة عقد")}
        </button>
      </div>

      {/* SUB-TAB 1: DEPENDENCIES — one sentence, one picker, one row per customer, five boxes per row */}
      {subTab === "dependencies" && (
        <section className="surface-card overflow-hidden" data-testid="dependency-matrix">
          {/* 1. The answer in one sentence */}
          <div className="border-b px-6 py-5">
            <h2 className="text-lg font-semibold leading-snug tracking-tight" style={{ color: "var(--ink)" }}>
              {t(
                locale,
                `${activeVendor.counterparty.en} backs ${liveLinks.length} customer ${liveLinks.length === 1 ? "contract" : "contracts"}.`,
                `${activeVendor.counterparty.ar} يغطّي ${liveLinks.length} من عقود العملاء.`
              )}{" "}
              <span style={{ color: gapRows.length > 0 ? "var(--risk)" : "var(--verified)" }}>
                {gapRows.length > 0
                  ? t(
                      locale,
                      liveLinks.length === 1 ? "It promises more than this vendor backs." : `${gapRows.length} of them ${gapRows.length === 1 ? "promises" : "promise"} more than it backs.`,
                      `${gapRows.length} منها يَعِد العميل بأكثر مما يضمنه المورّد.`
                    )
                  : t(locale, "Every promise is covered.", "كل الالتزامات مغطّاة.")}
              </span>
            </h2>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs" style={{ color: "var(--ink-muted)" }}>
              <span>
                {t(locale, "Revenue riding on this vendor:", "الإيراد المعتمد على هذا المورّد:")}{" "}
                <span className="font-semibold" style={{ color: "var(--ink)" }}>
                  <SarAmount amount={vendorExposureSar} locale={locale} perYear />
                </span>{" "}
                <span dir="ltr" className="font-mono-num">({concentrationPct}%)</span>
              </span>
              <span>·</span>
              <button
                type="button"
                onClick={() => onOpenClauseViewer(activeVendor, activeVendor.clauses[0]?.clauseNumber)}
                className="font-semibold underline"
                style={{ color: "var(--accent)" }}
              >
                {t(locale, "Vendor clauses", "بنود المورّد")}
              </button>
            </p>
          </div>

          {/* 2. Vendor picker: riskiest first, scales past a handful */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3" style={{ backgroundColor: "var(--ground)" }}>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {shownVendors.map(({ v, count, gaps }) => {
                const active = activeVendor.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    data-testid={`vendor-select-${v.id}`}
                    onClick={() => setSelectedVendorId(v.id)}
                    className="flex items-center gap-2 rounded-md border px-3 py-1.5 font-medium"
                    style={{
                      borderColor: active ? "var(--teal)" : "var(--hairline-strong)",
                      backgroundColor: active ? "var(--teal)" : "#FFFFFF",
                      color: active ? "#FFFFFF" : "var(--ink)",
                    }}
                  >
                    <span>{t(locale, v.counterparty.en, v.counterparty.ar)}</span>
                    <span dir="ltr" className="font-mono-num text-[12px] opacity-75">{count}</span>
                    {gaps > 0 && (
                      <span
                        className="font-mono-num rounded px-1.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: active ? "rgba(248,113,113,0.22)" : "var(--risk-tint)",
                          color: active ? "#FCA5A5" : "var(--risk)",
                        }}
                      >
                        {gaps} {t(locale, gaps === 1 ? "gap" : "gaps", "فجوات")}
                      </span>
                    )}
                  </button>
                );
              })}
              {hiddenVendorCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllVendors(true)}
                  className="rounded-md border border-dashed px-3 py-1.5 font-medium"
                  style={{ borderColor: "var(--hairline-strong)", color: "var(--ink-muted)" }}
                >
                  {t(locale, `+${hiddenVendorCount} more vendors`, `+${hiddenVendorCount} موردين آخرين`)}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div
                className="flex items-center gap-1.5 rounded-md border px-2.5 py-1.5"
                style={{ backgroundColor: "#FFFFFF", borderColor: "var(--hairline-strong)" }}
              >
                <Search size={13} strokeWidth={1.6} style={{ color: "var(--ink-subtle)" }} />
                <input
                  type="text"
                  value={depSearch}
                  onChange={(e) => setDepSearch(e.target.value)}
                  placeholder={t(locale, "Filter customers...", "ابحث باسم العميل...")}
                  className="w-40 bg-transparent outline-none"
                />
              </div>
              <button
                type="button"
                data-testid="toggle-gaps-only"
                onClick={() => setGapsOnly((v) => !v)}
                className="rounded-md border px-3 py-1.5 font-semibold"
                style={{
                  borderColor: gapsOnly ? "var(--risk)" : "var(--hairline-strong)",
                  backgroundColor: gapsOnly ? "var(--risk-tint)" : "#FFFFFF",
                  color: gapsOnly ? "var(--risk)" : "var(--ink-muted)",
                }}
              >
                {t(locale, "Gaps Only", "الفجوات فقط")}
              </button>
            </div>
          </div>

          {/* 3. How to read the boxes, once */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b px-6 py-2.5 text-[12.5px]" style={{ color: "var(--ink-muted)" }}>
            <span>
              {t(
                locale,
                "Each box reads: what you promised your customer → what this vendor backs.",
                "كل مربع يقرأ هكذا: ما وعدتَ به العميل ← ما يضمنه هذا المورّد."
              )}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "var(--risk)" }} />
              {t(locale, "Red = you promised more than you are backed", "أحمر = وعدتَ بأكثر مما هو مضمون لك")}
            </span>
          </div>

          {/* 4. One row per customer, worst first */}
          <div className="max-h-[560px] overflow-y-auto">
            {filteredRows.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs" style={{ color: "var(--ink-muted)" }}>
                {vendorLinksAll.length === 0
                  ? t(
                      locale,
                      `No customer contracts depend on ${activeVendor.counterparty.en}.`,
                      `لا توجد عقود عملاء مرتبطة بـ ${activeVendor.counterparty.ar}.`
                    )
                  : t(locale, "No contracts match your filter.", "لا توجد نتائج مطابقة للبحث.")}
              </div>
            ) : (
              filteredRows.map(({ link, downstream, cells, gapCount }, idx) => {
                const prevGapCount = idx > 0 ? filteredRows[idx - 1].gapCount : gapCount;
                const startsCovered = gapCount === 0 && (idx === 0 || prevGapCount > 0);
                const startsGaps = gapCount > 0 && idx === 0;
                return (
                  <div key={link.id}>
                    {(startsGaps || startsCovered) && (
                      <div
                        className="border-b px-6 py-1.5 text-[12px] font-semibold"
                        style={{
                          backgroundColor: startsGaps ? "var(--risk-tint)" : "var(--verified-tint)",
                          color: startsGaps ? "var(--risk)" : "var(--verified)",
                        }}
                      >
                        {startsGaps
                          ? t(locale, "Needs a decision", "تحتاج قراراً")
                          : t(locale, "Covered — nothing to do", "مغطّاة — لا إجراء مطلوب")}
                      </div>
                    )}
                    <div
                      data-testid={`link-card-${link.id}`}
                      className="border-b px-6 py-4"
                      style={{ backgroundColor: link.status === "pending" ? "var(--caution-tint)" : "#FFFFFF" }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                            {downstream ? t(locale, downstream.counterparty.en, downstream.counterparty.ar) : link.downstreamContractId}
                          </div>
                          {downstream && (
                            <div className="mt-0.5 text-[12px]" style={{ color: "var(--ink-muted)" }}>
                              <SarAmount amount={downstream.annualSar} locale={locale} perYear /> ·{" "}
                              {t(locale, downstream.title.en, downstream.title.ar)}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {link.status === "pending" ? (
                            <>
                              <button
                                type="button"
                                data-testid={`confirm-link-${link.id}`}
                                onClick={() => decideLink(link.id, "confirmed")}
                                className="rounded-md px-3 py-1.5 text-xs font-semibold text-white"
                                style={{ backgroundColor: "var(--verified)" }}
                              >
                                {t(locale, "Confirm Link", "اعتماد الارتباط")}
                              </button>
                              <button
                                type="button"
                                onClick={() => decideLink(link.id, "rejected")}
                                className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--ground)]"
                                style={{ borderColor: "var(--hairline-strong)", color: "var(--ink-muted)" }}
                              >
                                {t(locale, "Dismiss", "استبعاد")}
                              </button>
                            </>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-semibold"
                              style={{
                                backgroundColor: link.status === "confirmed" ? "var(--verified-tint)" : "var(--surface)",
                                color: link.status === "confirmed" ? "var(--verified)" : "var(--ink-muted)",
                              }}
                            >
                              <CheckCircle2 size={12} strokeWidth={1.7} />
                              {link.status === "confirmed" ? t(locale, "Confirmed", "معتمد") : t(locale, "Dismissed", "مستبعد")}
                            </span>
                          )}
                          {downstream && (
                            <button
                              type="button"
                              onClick={() => onOpenClauseViewer(downstream, link.gaps[0]?.downstreamClause ?? downstream.clauses[0]?.clauseNumber)}
                              className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--ground)]"
                              style={{ borderColor: "var(--hairline-strong)" }}
                            >
                              {t(locale, "Clauses", "البنود")}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                        {cells.map((cell) => (
                          <PromiseBox key={cell.key} cell={cell} locale={locale} />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* 5. Next step */}
          {bankLinkConfirmed && (
            <div className="flex justify-end border-t px-6 py-3 text-xs" style={{ backgroundColor: "var(--ground)" }}>
              <button
                type="button"
                onClick={() => setSubTab("outage")}
                className="inline-flex items-center gap-1.5 font-semibold"
                style={{ color: "var(--accent)" }}
              >
                {t(locale, "Next: Risk & Scenario Analysis", "التالي: تحليل المخاطر والسيناريوهات")}
                <ArrowRight size={13} className="rtl:scale-x-[-1]" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* SUB-TAB 2: FULL-WIDTH PORTFOLIO RISK & SCENARIO ANALYSIS */}
      {subTab === "outage" && (
        <section className="surface-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4">
            <h3 className="text-sm font-semibold">
              {t(locale, "Portfolio Risk & Scenario Analysis", "تحليل مخاطر المحفظة والسيناريوهات")}
            </h3>
            <div className="flex flex-wrap rounded-md border p-0.5 text-xs" style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}>
              {stressTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  data-testid={`stress-tab-${tab}`}
                  onClick={() => setStressTab(tab)}
                  className="whitespace-nowrap rounded px-3 py-1.5 font-medium"
                  style={{
                    backgroundColor: stressTab === tab ? "var(--sheet)" : "transparent",
                    color: stressTab === tab ? "var(--ink)" : "var(--ink-muted)",
                    boxShadow: stressTab === tab ? "var(--shadow-xs)" : "none",
                  }}
                >
                  {stressTabLabel(tab)}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
              {stressTab === "sla" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {slaVendors.length > 1 ? (
                      <div className="flex flex-wrap items-center gap-1.5" data-testid="sla-vendor-selector">
                        <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                          {t(locale, "Vendor:", "المورّد:")}
                        </span>
                        {slaVendors.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setStressVendorId(v.id)}
                            className="rounded-md border px-2.5 py-1 text-xs font-semibold"
                            style={{
                              borderColor: stressVendor?.id === v.id ? "var(--teal)" : "var(--hairline-strong)",
                              backgroundColor: stressVendor?.id === v.id ? "var(--teal)" : "#FFFFFF",
                              color: stressVendor?.id === v.id ? "#FFFFFF" : "var(--ink)",
                            }}
                          >
                            {t(locale, v.counterparty.en, v.counterparty.ar)}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div />
                    )}
                    {stressVendor && (
                      <button
                        type="button"
                        data-testid="assign-action-sla"
                        onClick={() =>
                          onCreateAction({
                            contractId: stressVendor.id,
                            clauseNumber: stressVendor.clauses.find((cl) => cl.topic === "sla")?.clauseNumber ?? "Clause 8.3",
                            kind: "credit_claim",
                            titleEn: `File ${effectiveHours}h SLA credit claim with ${vendorNameEn}`,
                            titleAr: `تقديم مطالبة تعويض انقطاع (${effectiveHours} ساعات) مع ${vendorNameAr}`,
                            bodyEn: `Submit written outage log (${effectiveHours}h downtime) to ${vendorNameEn} to claim the contractual ${stress.upstreamCreditPct}% monthly service credit.`,
                            bodyAr: `إرسال سجل الانقطاع (${effectiveHours} ساعات) خطياً إلى ${vendorNameAr} للمطالبة بخصم ${stress.upstreamCreditPct}% من الفاتورة الشهرية وفق العقد.`,
                            amountSar: stress.upstreamMaxCreditSar,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--ground)]"
                        style={{ borderColor: "var(--hairline-strong)", color: "var(--accent)" }}
                      >
                        <UserPlus size={13} strokeWidth={1.6} />
                        {t(locale, "Assign Action", "تكليف مسؤول")}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                      {t(locale, "Select outage duration:", "اختر مدة الانقطاع:")}
                    </span>
                    <div className="flex gap-1.5">
                      {effectiveTierHours.map((h) => (
                        <button
                          key={h}
                          type="button"
                          data-testid={`outage-hours-${h}`}
                          onClick={() => setOutageHours(h)}
                          className="font-mono-num rounded-md border px-3 py-1.5 text-xs font-semibold"
                          style={{
                            borderColor: effectiveHours === h ? "var(--teal)" : "var(--hairline-strong)",
                            backgroundColor: effectiveHours === h ? "var(--teal)" : "#FFFFFF",
                            color: effectiveHours === h ? "#FFFFFF" : "var(--ink)",
                          }}
                        >
                          {locale === "ar"
                            ? `${h} ساعات (${(((720 - h) / 720) * 100).toFixed(2)}%)`
                            : `${h}h (${(((720 - h) / 720) * 100).toFixed(2)}%)`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* The exposure as one sentence: what we owe, what we can claim back */}
                  <div className="rounded-xl border px-5 py-5" style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}>
                    <p className="today-h text-xl leading-relaxed sm:text-2xl" style={{ color: "var(--ink)" }}>
                      {locale === "ar"
                        ? `انقطاع ${effectiveHours} ساعات لدى ${vendorNameAr}: نَدين بـ `
                        : `A ${effectiveHours}-hour outage at ${vendorNameEn}: we owe `}
                      <span className="inline-block" style={{ color: "var(--risk)" }} data-testid="cfo-downstream-sar">
                        <SarAmount amount={stress.confirmedDownstreamSar} locale={locale} />
                      </span>
                      {locale === "ar"
                        ? ` ${stress.dependentCustomerCount <= 2 ? "ل" : "لـ "}${arCount(stress.dependentCustomerCount, "عميل واحد", "عميلين", "عملاء", "عميلاً")}، ويمكننا استرداد `
                        : ` to ${stress.dependentCustomerCount} customers, and can claim back `}
                      <span
                        className="inline-block"
                        style={{ color: ambiguousReading.selectedReading === "B" ? "var(--caution)" : "var(--teal)" }}
                        data-testid="cfo-recovery-sar"
                      >
                        {ambiguousReading.selectedReading === "undecided" ? (
                          <SarRange min={0} max={stress.upstreamMaxCreditSar} />
                        ) : (
                          <SarAmount amount={stress.cfoRecoverySarMax} locale={locale} />
                        )}
                      </span>
                      .
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                      <span className="font-medium" style={{ color: "var(--caution)" }} data-testid="cfo-recovery-label">
                        <RichRiyalText text={t(locale, stress.cfoRecoveryStatusLabel.en, stress.cfoRecoveryStatusLabel.ar)} />
                      </span>
                      {stress.pendingDownstreamSar > 0 && (
                        <span className="inline-flex items-center gap-1" style={{ color: "var(--ink-subtle)" }}>
                          <span>+</span>
                          <SarAmount amount={stress.pendingDownstreamSar} locale={locale} />
                          <span>{t(locale, "more if the pending link is approved", "إضافية عند اعتماد الربط المعلّق")}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Clean Formula Breakdown */}
                  <div className="divide-y rounded-lg border text-xs">
                    <div className="flex items-center justify-between px-4 py-2.5" style={{ backgroundColor: "var(--ground)" }}>
                      <span className="font-semibold">
                        {t(locale, `${vendorNameEn} (Upstream Credit)`, `${vendorNameAr} (خصم الفاتورة القادمة)`)}
                      </span>
                      <span className="font-mono-num font-semibold" style={{ color: "var(--accent)" }}>
                        <RichRiyalText text={locale === "ar" ? stress.upstreamFormulaAr : stress.upstreamFormula} />
                      </span>
                    </div>
                    {stress.downstreamRows.map((row) => (
                      <div key={row.contractId} className="flex items-center justify-between px-4 py-2.5">
                        <span>
                          <span className="font-medium">{t(locale, row.counterpartyEn, row.counterpartyAr)}</span>
                          {row.linkStatus === "pending" && (
                            <span className="ms-2 text-[12px]" style={{ color: "var(--caution)" }}>
                              ({t(locale, "Pending confirmation", "بانتظار الاعتماد")})
                            </span>
                          )}
                        </span>
                        <span className="font-mono-num" style={{ color: "var(--risk)" }}>
                          <RichRiyalText text={locale === "ar" ? row.formulaAr : row.formula} />
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Two-Readings Legal Toggle (only when the selected vendor owns the ambiguous clause) */}
                  {showReadings && (
                  <div className="border-t pt-5" data-testid="two-readings-panel">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <Scale size={14} strokeWidth={1.6} style={{ color: "var(--accent)" }} />
                        {t(locale, "Clause 11.4 Legal Position", "التفسير القانوني للبند 11.4")}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenClauseViewer(readingContract, ambiguousReading.clauseNumber)}
                        className="text-xs font-semibold underline"
                        style={{ color: "var(--accent)" }}
                      >
                        {t(locale, "Read Clause 11.4", "مراجعة البند 11.4")}
                      </button>
                    </div>

                    <div className="mt-3 space-y-2 text-xs">
                      {(["A", "B"] as const).map((r) => {
                        const info = r === "A" ? ambiguousReading.readingA : ambiguousReading.readingB;
                        const active = ambiguousReading.selectedReading === r;
                        return (
                          <button
                            key={r}
                            type="button"
                            data-testid={`select-reading-${r}`}
                            onClick={() => selectReading(r, rationaleDraft)}
                            className="block w-full rounded-lg border p-3.5 text-start transition-colors"
                            style={{
                              borderColor: active ? "var(--accent)" : "var(--hairline-strong)",
                              backgroundColor: active ? "var(--accent-tint)" : "var(--sheet)",
                            }}
                          >
                            <div className="flex items-center justify-between font-semibold">
                              <span>{t(locale, info.label.en, info.label.ar)}</span>
                              <span className="inline-flex items-center gap-1.5">
                                {r === "A" ? (
                                  <SarAmount amount={0} locale={locale} />
                                ) : (
                                  <>
                                    <SarAmount amount={stress.upstreamMaxCreditSar} locale={locale} />
                                    <span>{t(locale, "(Contingent)", "(بانتظار موافقة المورّد)")}</span>
                                  </>
                                )}
                              </span>
                            </div>
                            <p className="mt-1 text-[12.5px]" style={{ color: "var(--ink-muted)" }}>
                              <RichRiyalText
                                text={
                                  r === "B"
                                    ? t(
                                        locale,
                                        `Vendor remains liable for its retained sub-contractors, supporting a contingent recovery claim of SAR ${stress.upstreamMaxCreditSar.toLocaleString("en-US")} (${effectiveHours}h outage).`,
                                        `يتحمّل المورّد مسؤولية مقاولي الباطن المتعاقد معهم، مما يتيح المطالبة بتعويض ${stress.upstreamMaxCreditSar.toLocaleString("en-US")} ر.س لانقطاع ${effectiveHours} ساعات (بانتظار موافقة المورّد).`
                                      )
                                    : t(locale, info.summary.en, info.summary.ar)
                                }
                              />
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      value={rationaleDraft}
                      onChange={(e) => setRationaleDraft(e.target.value)}
                      placeholder={t(locale, "Record Legal rationale...", "أضف مسوّغاً قانونياً للاختيار...")}
                      className="mt-2.5 w-full rounded-md border px-3 py-2 text-xs"
                      style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
                    />
                  </div>
                  )}
                </div>
              )}

              {stressTab === "residency" && (
                <div className="space-y-4 text-xs">
                  <div className="rounded-lg border p-4" style={{ borderColor: "var(--risk-border)", backgroundColor: "var(--risk-tint)" }}>
                    <div className="font-semibold" style={{ color: "var(--risk)" }}>
                      {t(
                        locale,
                        `Outside KSA (${residencyGroups.outside.length} contracts) — Review with Legal/DPO`,
                        `بيانات خارج المملكة (${residencyGroups.outside.length} عقود) — للمراجعة القانونية`
                      )}
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {residencyGroups.outside.map((c) => (
                        <div key={c.id} className="flex flex-wrap items-center justify-between gap-2">
                          <span>
                            <span className="font-semibold">{t(locale, c.counterparty.en, c.counterparty.ar)}</span>
                            {" — "}
                            <span style={{ color: "var(--ink-muted)" }}>{t(locale, c.residencyDetail.en, c.residencyDetail.ar)}</span>
                          </span>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                onCreateAction({
                                  contractId: c.id,
                                  clauseNumber: c.residencyClauseRef || "Data Residency",
                                  kind: "residency_review",
                                  titleEn: `Review outside-KSA data residency for ${c.counterparty.en}`,
                                  titleAr: `مراجعة استضافة البيانات خارج المملكة لعقد ${c.counterparty.ar}`,
                                  bodyEn: `Assess data localization compliance and migration options to KSA servers for ${c.counterparty.en} (${c.residencyDetail.en}).`,
                                  bodyAr: `تقييم امتثال توطين البيانات وخيارات النقل إلى خوادم داخل المملكة لعقد ${c.counterparty.ar} (${c.residencyDetail.ar}).`,
                                  amountSar: c.annualSar,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded border bg-white px-2.5 py-1 text-[12px] font-semibold hover:bg-[var(--ground)]"
                              style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
                            >
                              <UserPlus size={11} strokeWidth={1.6} />
                              {t(locale, "Assign", "تكليف مسؤول")}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenClauseViewer(c, c.residencyClauseRef)}
                              className="font-semibold underline"
                              style={{ color: "var(--accent)" }}
                            >
                              {formatClauseRef(c.residencyClauseRef, locale)}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border p-4" style={{ borderColor: "var(--hairline-strong)" }}>
                      <div className="font-semibold" style={{ color: "var(--verified)" }}>
                        {t(locale, `KSA-Only (${residencyGroups.ksaOnly.length} contracts)`, `داخل المملكة (${residencyGroups.ksaOnly.length} عقود)`)}
                      </div>
                      <div className="mt-1 text-[12px]" style={{ color: "var(--ink-muted)" }}>
                        {residencyGroups.ksaOnly.map((c) => t(locale, c.counterparty.en, c.counterparty.ar)).join(" · ")}
                      </div>
                    </div>
                    <div className="rounded-lg border p-4" style={{ borderColor: "var(--hairline-strong)" }}>
                      <div className="font-semibold" style={{ color: "var(--ink-muted)" }}>
                        {t(
                          locale,
                          `Silent (${residencyGroups.silentOrNa.length}) · Unreadable (${residencyGroups.unreadable.length})`,
                          `لا ينطبق (${residencyGroups.silentOrNa.length}) · غير مقروء (${residencyGroups.unreadable.length})`
                        )}
                      </div>
                      <div className="mt-1 text-[12px]" style={{ color: "var(--ink-subtle)" }}>
                        {[...residencyGroups.silentOrNa, ...residencyGroups.unreadable].map((c) => t(locale, c.counterparty.en, c.counterparty.ar)).join(" · ")}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {stressTab === "renewal" && (
                <div className="space-y-3 text-xs" data-testid="risk-lens-renewal">
                  <p className="leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {t(
                      locale,
                      "Contracts whose non-renewal notice window is approaching, with the price uplift that silent auto-renewal would lock in.",
                      "عقود تقترب مهلة إشعار عدم التجديد فيها، مع الزيادة السعرية التي سيثبّتها التجديد التلقائي إن لم يُرسل إشعار."
                    )}
                  </p>
                  <div className="divide-y rounded-lg border" style={{ borderColor: "var(--hairline-strong)" }}>
                    {renewalRows.slice(0, 8).map((r) => (
                      <div key={r.contract.id} className="flex items-start justify-between gap-3 p-3.5">
                        <div>
                          <div className="font-semibold" style={{ color: "var(--ink)" }}>
                            {t(locale, r.contract.counterparty.en, r.contract.counterparty.ar)}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px]" style={{ color: "var(--ink-muted)" }}>
                            <span dir="ltr" className="font-mono-num">{r.contract.noticeCutoffDate}</span>
                            <span>· {locale === "ar" ? `${r.daysLeft} يوماً` : `${r.daysLeft}d left`}</span>
                            {r.hasMismatch && (
                              <span className="font-semibold" style={{ color: "var(--risk)" }}>
                                · {t(locale, "AR/EN mismatch", "اختلاف لغوي")}
                              </span>
                            )}
                            {r.hasHijri && (
                              <span className="font-semibold" style={{ color: "var(--caution)" }}>
                                · {t(locale, "Hijri cutoff", "موعد هجري")}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 text-end">
                          {r.hikeSar > 0 && (
                            <div>
                              <div className="font-semibold" style={{ color: "var(--risk)" }}>
                                <SarAmount amount={r.hikeSar} locale={locale} />
                              </div>
                              <div className="text-[11.5px]" style={{ color: "var(--ink-subtle)" }}>
                                {t(locale, `+${r.upliftPct}% × ${r.years}y`, `زيادة ${r.upliftPct}% × ${r.years} سنوات`)}
                              </div>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              onCreateAction({
                                contractId: r.contract.id,
                                clauseNumber: r.contract.deliveryClauseRef || "Notice",
                                kind: "renewal_notice",
                                titleEn: `Prepare non-renewal notice for ${r.contract.counterparty.en}`,
                                titleAr: `تجهيز إشعار عدم التجديد لعقد ${r.contract.counterparty.ar}`,
                                bodyEn: `Notice cutoff is ${r.contract.noticeCutoffDate} (${r.daysLeft}d left). Coordinate renewal decision or dispatch formal notice to avoid automatic uplift.`,
                                bodyAr: `آخر موعد للإشعار ${r.contract.noticeCutoffDate} (متبقي ${r.daysLeft} يوماً). يرجى حسم قرار التجديد أو إرسال الإشعار الرسمي قبل فوات المهلة.`,
                                amountSar: r.hikeSar > 0 ? r.hikeSar : r.contract.annualSar,
                                dueDate: r.contract.noticeCutoffDate ?? undefined,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[12px] font-semibold hover:bg-[var(--ground)]"
                            style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
                          >
                            <UserPlus size={11} strokeWidth={1.6} />
                            {t(locale, "Assign", "تكليف مسؤول")}
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenClauseViewer(r.contract, r.contract.clauses[0]?.clauseNumber)}
                            className="font-semibold underline"
                            style={{ color: "var(--accent)" }}
                          >
                            {t(locale, "Open", "عرض")}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {stressTab === "liability" && (
                <div className="space-y-4 text-xs" data-testid="risk-lens-liability">
                  <p className="leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {t(
                      locale,
                      "Compares the liability cap you gave each customer with the cap your linked vendor gave you. The difference is exposure nobody else covers.",
                      "يقارن سقف المسؤولية الذي التزمت به أمام كل عميل مع السقف الذي منحك إياه المورّد المرتبط. الفرق هو تعرّض لا يغطيه أحد."
                    )}
                  </p>
                  {liabilityGaps.length > 0 ? (
                    <div className="divide-y rounded-lg border" style={{ borderColor: "var(--risk-border)", backgroundColor: "var(--risk-tint)" }}>
                      {liabilityGaps.map((g) => (
                        <div key={g.linkId} className="flex items-start justify-between gap-3 p-3.5">
                          <div>
                            <div className="font-semibold" style={{ color: "var(--ink)" }}>
                              {t(locale, g.customer.counterparty.en, g.customer.counterparty.ar)}
                              {" ← "}
                              {t(locale, g.vendor.counterparty.en, g.vendor.counterparty.ar)}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[12px]" style={{ color: "var(--ink-muted)" }}>
                              <span>{t(locale, "Customer cap", "سقف العميل")}</span>
                              <SarAmount amount={g.customerCapSar} locale={locale} />
                              <span>· {t(locale, "Vendor cap", "سقف المورّد")}</span>
                              <SarAmount amount={g.vendorCapSar} locale={locale} />
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-3">
                            <div className="text-end font-semibold" style={{ color: "var(--risk)" }}>
                              <SarAmount amount={g.uncoveredSar} locale={locale} />
                              <div className="text-[11.5px] font-normal" style={{ color: "var(--ink-subtle)" }}>
                                {t(locale, "uncovered", "غير مغطّى")}
                              </div>
                            </div>
                            <button
                              type="button"
                              data-testid={`assign-liability-${g.linkId}`}
                              onClick={() =>
                                onCreateAction({
                                  contractId: g.vendor.id,
                                  clauseNumber: g.vendor.clauses.find((cl) => cl.topic === "liability")?.clauseNumber ?? "Liability Cap",
                                  kind: "liability_gap",
                                  titleEn: `Close liability cap gap: ${g.customer.counterparty.en} vs ${g.vendor.counterparty.en}`,
                                  titleAr: `معالجة فجوة سقف المسؤولية بين ${g.customer.counterparty.ar} و${g.vendor.counterparty.ar}`,
                                  bodyEn: `Customer liability cap is SAR ${g.customerCapSar.toLocaleString("en-US")} while vendor cap is SAR ${g.vendorCapSar.toLocaleString("en-US")} (uncovered exposure: SAR ${g.uncoveredSar.toLocaleString("en-US")}). Negotiate vendor cap increase or insurance endorsement.`,
                                  bodyAr: `سقف المسؤولية أمام العميل ${g.customerCapSar.toLocaleString("en-US")} ريال مقابل تغطية المورّد ${g.vendorCapSar.toLocaleString("en-US")} ريال (فجوة غير مغطاة ${g.uncoveredSar.toLocaleString("en-US")} ريال). يرجى التفاوض لرفع السقف أو تغطية الفرق بالتأمين.`,
                                  amountSar: g.uncoveredSar,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded border bg-white px-2.5 py-1.5 text-[12px] font-semibold hover:bg-[var(--ground)]"
                              style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
                            >
                              <UserPlus size={12} strokeWidth={1.6} />
                              {t(locale, "Assign Action", "تكليف مسؤول")}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border p-3.5" style={{ borderColor: "var(--verified-border)", backgroundColor: "var(--verified-tint)", color: "var(--verified)" }}>
                      {t(
                        locale,
                        "No confirmed link where your customer-facing cap exceeds your vendor's cap.",
                        "لا يوجد ارتباط مؤكد يتجاوز فيه سقفك أمام العميل سقف المورّد."
                      )}
                    </div>
                  )}
                  <div className="divide-y rounded-lg border" style={{ borderColor: "var(--hairline-strong)" }}>
                    {liabilityContracts.slice(0, 6).map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                        <span className="font-medium">{t(locale, c.counterparty.en, c.counterparty.ar)}</span>
                        <span className="flex items-center gap-2">
                          <span className="font-semibold"><SarAmount amount={c.liabilityCapSar ?? 0} locale={locale} /></span>
                          <button
                            type="button"
                            onClick={() => onOpenClauseViewer(c, c.clauses.find((cl) => cl.topic === "liability")?.clauseNumber ?? c.clauses[0]?.clauseNumber)}
                            className="font-semibold underline"
                            style={{ color: "var(--accent)" }}
                          >
                            {t(locale, "Open", "عرض")}
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {stressTab === "custom" && (
                <div className="space-y-4">
                  <div className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {t(
                      locale,
                      `Scan all ${contracts.filter((c) => c.verificationState !== "excluded_scan").length} readable contracts in your live portfolio (including newly added contracts) to surface affected clauses and obligations.`,
                      `يفحص الذكاء الاصطناعي جميع العقود المقروءة في محفظتك الحالية (${contracts.filter((c) => c.verificationState !== "excluded_scan").length} عقداً، بما فيها أي عقود جديدة) لاستخراج البنود والالتزامات المتأثرة بالسيناريو.`
                    )}
                  </div>

                  <form onSubmit={runCustomScenario} className="flex gap-2">
                    <input
                      type="text"
                      value={customScenario}
                      data-testid="custom-whatif-input"
                      onChange={(e) => setCustomScenario(e.target.value)}
                      placeholder={t(
                        locale,
                        "Ask what happens if (e.g., Cyber breach at hosting vendor, Data moved outside KSA)...",
                        "صف السيناريو الذي تريد فحصه (مثال: اختراق سيبراني لمورّد استضافة أو نقل بيانات خارج المملكة)..."
                      )}
                      className="flex-1 rounded-md border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                      style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
                    />
                    <button
                      type="submit"
                      disabled={customBusy || !customScenario.trim()}
                      data-testid="custom-whatif-submit"
                      className="flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                      style={{ backgroundColor: "var(--teal)" }}
                    >
                      {customBusy ? <Loader2 size={13} className="animate-spin" /> : <FileSearch size={13} strokeWidth={1.6} />}
                      {t(locale, "Scan Clauses", "فحص البنود")}
                    </button>
                  </form>

                  {/* Quick 1-click scenario examples */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-subtle)" }}>
                      {t(locale, "Try a scenario:", "جرّب سيناريو جاهزاً:")}
                    </span>
                    {scenarioSuggestions.map((preset) => {
                      const label = locale === "ar" ? preset.ar : preset.en;
                      return (
                        <button
                          key={preset.en}
                          type="button"
                          disabled={customBusy}
                          onClick={() => {
                            setCustomScenario(label);
                            void executeCustomScenario(label);
                          }}
                          className="rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors hover:bg-[var(--ground)] disabled:opacity-50"
                          style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  {customError && (
                    <div
                      className="flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium"
                      style={{ backgroundColor: "var(--risk-tint)", borderColor: "var(--risk-border)", color: "var(--risk)" }}
                    >
                      <AlertTriangle size={14} strokeWidth={1.6} />
                      <span>{customError}</span>
                    </div>
                  )}

                  {customResult && (
                    <div className="space-y-3 text-xs" data-testid="custom-whatif-results">
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5"
                        style={{ backgroundColor: "var(--ground)", borderColor: "var(--hairline)" }}
                      >
                        <div className="font-medium" style={{ color: "var(--ink)" }}>
                          {t(locale, customResult.data.scenarioSummaryEn, customResult.data.scenarioSummaryAr)}
                        </div>
                        <div className="flex items-center gap-2 text-[12px]" style={{ color: "var(--ink-subtle)" }}>
                          <span
                            className="rounded px-2 py-0.5 font-semibold"
                            style={{
                              backgroundColor: customResult.data.affected.length > 0 ? "var(--risk-tint)" : "var(--verified-tint)",
                              color: customResult.data.affected.length > 0 ? "var(--risk)" : "var(--verified)",
                            }}
                          >
                            {locale === "ar"
                              ? `${customResult.data.affected.length} متأثر · ${customResult.data.silentContractIds.length} غير متأثر`
                              : `${customResult.data.affected.length} affected · ${customResult.data.silentContractIds.length} unaffected`}
                          </span>
                          {!customResult.meta.fallbackUsed && customResult.meta.latencyMs > 0 && (
                            <span className="font-mono-num">
                              {t(locale, `AI · ${customResult.meta.latencyMs}ms`, `ذكاء اصطناعي · ${customResult.meta.latencyMs}ms`)}
                            </span>
                          )}
                        </div>
                      </div>

                      {customResult.data.affected.length === 0 ? (
                        <div
                          className="rounded-lg border p-4 text-center text-xs"
                          style={{ borderColor: "var(--hairline-strong)", color: "var(--ink-muted)" }}
                        >
                          {t(
                            locale,
                            "No clauses directly matched this scenario across the active contracts. Try one of the preset scenarios above or include keywords like breach, outage, residency, renewal, or force majeure.",
                            "لم تُرصد بنود مرتبطة مباشرة بهذا السيناريو في العقود النشطة. جرّب أحد السيناريوهات الجاهزة أعلاه أو استخدم كلمات مثل: اختراق، انقطاع، موقع البيانات، تجديد، أو قوة قاهرة."
                          )}
                        </div>
                      ) : (
                        <div className="divide-y rounded-lg border" style={{ borderColor: "var(--hairline-strong)" }}>
                          {customResult.data.affected.map((a, idx) => {
                            const target = contracts.find((c) => c.id === a.contractId);
                            return (
                              <div key={idx} className="flex items-start justify-between gap-3 p-3.5">
                                <div className="space-y-1">
                                  <div className="font-semibold" style={{ color: "var(--ink)" }}>
                                    {target ? t(locale, target.counterparty.en, target.counterparty.ar) : a.contractId}{" "}
                                    <span className="font-normal" style={{ color: "var(--ink-subtle)" }}>
                                      ({formatClauseRef(a.clauseNumber, locale)})
                                    </span>
                                  </div>
                                  <p style={{ color: "var(--ink-muted)" }}>{t(locale, a.impactSummaryEn, a.impactSummaryAr)}</p>
                                  {a.quotedExcerpt && (
                                    <p
                                      className="rounded border-s-2 px-2.5 py-1 text-[12px]"
                                      style={{
                                        borderColor: "var(--hairline-strong)",
                                        backgroundColor: "var(--ground)",
                                        color: "var(--ink-subtle)",
                                      }}
                                    >
                                      «{a.quotedExcerpt}»
                                    </p>
                                  )}
                                </div>
                                {target && (
                                  <div className="flex shrink-0 items-center gap-2.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onCreateAction({
                                          contractId: target.id,
                                          clauseNumber: a.clauseNumber,
                                          kind: "custom_action",
                                          titleEn: `Follow up on "${customScenario.trim().slice(0, 60)}" — ${target.counterparty.en}`,
                                          titleAr: `متابعة أثر «${customScenario.trim().slice(0, 60)}» على عقد ${target.counterparty.ar}`,
                                          bodyEn: a.impactSummaryEn,
                                          bodyAr: a.impactSummaryAr,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[12px] font-semibold hover:bg-[var(--ground)]"
                                      style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
                                    >
                                      <UserPlus size={11} strokeWidth={1.6} />
                                      {t(locale, "Assign", "تكليف مسؤول")}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onOpenClauseViewer(target, a.clauseNumber)}
                                      className="font-semibold underline"
                                      style={{ color: "var(--accent)" }}
                                    >
                                      {t(locale, "Open Clause", "عرض البند")}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="text-[12px]" style={{ color: "var(--ink-subtle)" }}>
                        {t(locale, customResult.data.disclaimerEn, customResult.data.disclaimerAr)}
                      </div>
                    </div>
                  )}
                </div>
              )}
          </div>
        </section>
      )}

      {/* SUB-TAB 3: DEDICATED LEGAL REVIEW QUEUE */}
      {subTab === "triage" && (
        <section className="surface-card overflow-hidden" data-testid="day0-triage-strip">
          <div className="border-b px-6 py-5">
            <h2 className="today-h text-xl leading-snug sm:text-2xl" style={{ color: "var(--ink)" }}>
              {needsReviewContracts.length === 0 ? (
                t(locale, "Every readable contract is confirmed.", "تم تأكيد جميع العقود المقروءة.")
              ) : (
                <>
                  {locale === "ar"
                    ? `${arCount(needsReviewContracts.length, "عقد واحد موقّع", "عقدان موقّعان", "عقود موقّعة", "عقداً موقّعاً")} بانتظار مراجعة بشرية، بقيمة `
                    : `${needsReviewContracts.length} signed ${needsReviewContracts.length === 1 ? "contract is" : "contracts are"} waiting for a human check, worth `}
                  <span className="inline-block" style={{ color: "var(--caution)" }}>
                    <SarAmount amount={needsReviewContracts.reduce((sum, c) => sum + c.annualSar, 0)} locale={locale} />
                  </span>
                  {t(locale, " a year.", " في السنة.")}
                </>
              )}
            </h2>
            <p className="mt-1.5 text-xs" style={{ color: "var(--ink-muted)" }}>
              {t(
                locale,
                "Their figures were read by the AI. Confirm the flagged terms match the signed text so Finance can rely on them.",
                "أرقامها مستخرجة آلياً. أكّد تطابق البنود المرصودة مع النص الموقّع لتعتمدها الإدارة المالية."
              )}
            </p>
          </div>

          {needsReviewContracts.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs" style={{ color: "var(--verified)" }}>
              {t(locale, "All extracted data across readable contracts has been confirmed.", "تم تأكيد صحة البيانات المستخرجة لجميع العقود المقروءة.")}
            </div>
          ) : (
            <div className="divide-y text-xs">
              {needsReviewContracts.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-[var(--row-hover)]">
                  <div>
                    <div className="font-semibold" style={{ color: "var(--ink)" }}>
                      {t(locale, c.counterparty.en, c.counterparty.ar)}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px]" style={{ color: "var(--ink-muted)" }}>
                      <span>{t(locale, c.title.en, c.title.ar)}</span>
                      <span>·</span>
                      <SarAmount amount={c.annualSar} locale={locale} perYear />
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium" style={{ color: "var(--caution)" }}>
                      <AlertTriangle size={12} strokeWidth={1.7} className="shrink-0" />
                      <span>{getReviewReason(c, locale)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenClauseViewer(c, c.clauses.find((cl) => cl.flaggedForLegal)?.clauseNumber)}
                      className="text-xs font-semibold underline"
                      style={{ color: "var(--accent)" }}
                    >
                      {t(locale, "Inspect Flagged Clauses", "مراجعة البنود المعلّقة")}
                    </button>
                    <button
                      type="button"
                      data-testid={`triage-verify-${c.id}`}
                      onClick={() => verifyContract(c.id)}
                      className="rounded-md px-3 py-1.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: "var(--verified)" }}
                    >
                      {t(locale, "Confirm Extraction", "تأكيد صحة البيانات")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
