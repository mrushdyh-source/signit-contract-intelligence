"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Download,
  Info,
  Loader2,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { runClauseSearch } from "@/engines/clauseSearch";
import { ApiEnvelope, SearchParseOutput } from "@/ai/types";
import { Contract, FilterChip, FilterField, FilterOperator } from "@/types/domain";
import { formatSar, t } from "@/lib/i18n";
import { arCount, formatCategory, formatClauseRef } from "@/lib/formatters";
import { SarAmount } from "./SarCurrency";

export interface ClauseSearchIntent {
  nonce: number;
  query: string;
  chips?: FilterChip[];
  runAi?: boolean;
}

interface Props {
  searchIntent?: ClauseSearchIntent | null;
  onOpenClauseViewer: (contract: Contract, clauseNumber?: string) => void;
}

const DEFAULT_QUERY_EN = "Show contracts storing or replicating data outside Saudi Arabia";
const DEFAULT_QUERY_AR = "اعرض العقود التي تخزّن أو تنسخ البيانات خارج المملكة العربية السعودية";

function normalizeForHighlight(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

function renderHighlightedClauseText(text: string, terms: string[]) {
  const cleanTerms = terms.filter((tok) => tok.length >= 2);
  if (cleanTerms.length === 0) return text;
  const parts = text.split(/(\s+)/);
  return parts.map((part, idx) => {
    if (!part.trim()) return <span key={idx}>{part}</span>;
    const norm = normalizeForHighlight(part);
    const matched = cleanTerms.some((tok) => norm.includes(tok));
    if (!matched) return <span key={idx}>{part}</span>;
    return (
      <mark
        key={idx}
        data-testid="clause-match-highlight"
        style={{
          backgroundColor: "rgba(254, 240, 138, 0.85)",
          color: "var(--ink)",
          borderRadius: "3px",
          padding: "0 3px",
          fontWeight: 600,
        }}
      >
        {part}
      </mark>
    );
  });
}

const RESIDENCY_LABELS: Record<string, { en: string; ar: string }> = {
  outside_ksa: { en: "Outside KSA", ar: "خارج المملكة" },
  ksa_only: { en: "KSA-Only", ar: "داخل المملكة" },
  silent: { en: "Silent on Residency", ar: "غير مذكور في النص" },
  na: { en: "N/A", ar: "لا ينطبق" },
};

const LANG_LABELS: Record<string, { en: string; ar: string }> = {
  ar: { en: "Arabic", ar: "العربية" },
  en: { en: "English", ar: "الإنجليزية" },
};

const VERIFICATION_FILTER_LABELS: Record<string, { en: string; ar: string }> = {
  needs_review: { en: "Needs Legal Review", ar: "بانتظار المراجعة القانونية" },
  verified: { en: "Verified", ar: "معتمد" },
};

const DIRECTION_LABELS: Record<string, { en: string; ar: string }> = {
  expense: { en: "Vendor", ar: "مورّد" },
  revenue: { en: "Customer", ar: "عميل" },
};

interface DynamicFieldMeta {
  labelEn: string;
  labelAr: string;
  kind: "select" | "number" | "boolean";
  options?: Array<{ value: string; en: string; ar: string; count: number }>;
  defaultValue: string | number | boolean;
}

function buildDynamicFieldMeta(contracts: Contract[]): {
  fieldMeta: Record<FilterField, DynamicFieldMeta>;
  categoryHints: Array<{ value: string; en: string; ar: string }>;
} {
  const readable = contracts.filter((c) => c.verificationState !== "excluded_scan");

  // 1. Dynamic Categories directly from live portfolio contracts (including newly uploaded custom types!)
  const catMap = new Map<string, { value: string; en: string; ar: string; count: number }>();
  for (const c of readable) {
    const existing = catMap.get(c.category);
    if (existing) {
      existing.count += 1;
    } else {
      catMap.set(c.category, {
        value: c.category,
        en: formatCategory(c.category, "en", c.categoryLabel),
        ar: formatCategory(c.category, "ar", c.categoryLabel),
        count: 1,
      });
    }
  }
  const categoryOptions = Array.from(catMap.values()).sort((a, b) => b.count - a.count || a.en.localeCompare(b.en));

  // 2. Dynamic Data Residency options from live portfolio
  const resCounts = new Map<string, number>();
  for (const c of readable) {
    if (c.dataResidency === "unreadable") continue;
    resCounts.set(c.dataResidency, (resCounts.get(c.dataResidency) ?? 0) + 1);
  }
  const residencyOptions = Array.from(resCounts.entries())
    .map(([val, count]) => ({
      value: val,
      en: RESIDENCY_LABELS[val]?.en ?? val,
      ar: RESIDENCY_LABELS[val]?.ar ?? val,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  // 3. Dynamic Governing Language options
  const langCounts = new Map<string, number>();
  for (const c of readable) {
    if (c.governingLang === "unreadable") continue;
    langCounts.set(c.governingLang, (langCounts.get(c.governingLang) ?? 0) + 1);
  }
  const langOptions = Array.from(langCounts.entries()).map(([val, count]) => ({
    value: val,
    en: LANG_LABELS[val]?.en ?? val,
    ar: LANG_LABELS[val]?.ar ?? val,
    count,
  }));

  // 4. Dynamic Verification State options
  const verCounts = new Map<string, number>();
  for (const c of readable) {
    verCounts.set(c.verificationState, (verCounts.get(c.verificationState) ?? 0) + 1);
  }
  const verOptions = ["needs_review", "verified"]
    .filter((v) => verCounts.has(v))
    .map((val) => ({
      value: val,
      en: VERIFICATION_FILTER_LABELS[val].en,
      ar: VERIFICATION_FILTER_LABELS[val].ar,
      count: verCounts.get(val) ?? 0,
    }));

  // 5. Dynamic Direction options
  const dirCounts = new Map<string, number>();
  for (const c of readable) {
    dirCounts.set(c.direction, (dirCounts.get(c.direction) ?? 0) + 1);
  }
  const dirOptions = ["expense", "revenue"]
    .filter((d) => dirCounts.has(d))
    .map((val) => ({
      value: val,
      en: DIRECTION_LABELS[val].en,
      ar: DIRECTION_LABELS[val].ar,
      count: dirCounts.get(val) ?? 0,
    }));

  const fieldMeta: Record<FilterField, DynamicFieldMeta> = {
    dataResidency: {
      labelEn: "Data Residency",
      labelAr: "موقع حفظ البيانات",
      kind: "select",
      defaultValue: residencyOptions.find((o) => o.value === "outside_ksa")?.value ?? residencyOptions[0]?.value ?? "outside_ksa",
      options: residencyOptions,
    },
    category: {
      labelEn: "Category",
      labelAr: "نوع العقد",
      kind: "select",
      defaultValue: categoryOptions[0]?.value ?? "hosting",
      options: categoryOptions,
    },
    hasArEnMismatch: {
      labelEn: "AR/EN Mismatch",
      labelAr: "اختلاف العربي عن الإنجليزي",
      kind: "boolean",
      defaultValue: true,
    },
    governingLang: {
      labelEn: "Governing Text",
      labelAr: "اللغة الحاكمة",
      kind: "select",
      defaultValue: langOptions[0]?.value ?? "ar",
      options: langOptions,
    },
    annualSar: {
      labelEn: "Annual Value (SAR)",
      labelAr: "القيمة السنوية",
      kind: "number",
      defaultValue: 1000000,
    },
    noticeDaysGoverning: {
      labelEn: "Notice Days",
      labelAr: "مهلة الإشعار (أيام)",
      kind: "number",
      defaultValue: 60,
    },
    liabilityCapSar: {
      labelEn: "Liability Cap (SAR)",
      labelAr: "سقف المسؤولية",
      kind: "number",
      defaultValue: 3750000,
    },
    daysToNoticeCutoff: {
      labelEn: "Days to Notice Cutoff",
      labelAr: "أيام حتى آخر موعد للإشعار",
      kind: "number",
      defaultValue: 90,
    },
    verificationState: {
      labelEn: "Verification",
      labelAr: "حالة المراجعة",
      kind: "select",
      defaultValue: verOptions[0]?.value ?? "needs_review",
      options: verOptions,
    },
    direction: {
      labelEn: "Direction",
      labelAr: "نوع الطرف",
      kind: "select",
      defaultValue: dirOptions[0]?.value ?? "expense",
      options: dirOptions,
    },
  };

  return {
    fieldMeta,
    categoryHints: categoryOptions.map(({ value, en, ar }) => ({ value, en, ar })),
  };
}

export function ClauseLineUpView({ searchIntent, onOpenClauseViewer }: Props) {
  const { locale, contracts, watches, recentQueries, pinWatch, removeWatch, recordQuery } = useAppStore();
  const { fieldMeta: FIELD_META, categoryHints } = useMemo(() => buildDynamicFieldMeta(contracts), [contracts]);

  const [query, setQuery] = useState(locale === "ar" ? DEFAULT_QUERY_AR : DEFAULT_QUERY_EN);
  const [chips, setChips] = useState<FilterChip[]>([
    { id: "init-res", field: "dataResidency", operator: "eq", value: "outside_ksa", source: "preset" },
  ]);
  const [semanticQuery, setSemanticQuery] = useState<string>("");
  const [aiKeywords, setAiKeywords] = useState<string[]>([]);
  const [aiExplanation, setAiExplanation] = useState<{ en: string; ar: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [lastMeta, setLastMeta] = useState<ApiEnvelope<SearchParseOutput>["meta"] | null>(null);
  const [boardExported, setBoardExported] = useState(false);

  // React to deep-links or Top-Bar Global Search submissions
  useEffect(() => {
    if (!searchIntent) return;
    setQuery(searchIntent.query);
    if (searchIntent.chips) {
      setChips(searchIntent.chips);
      setSemanticQuery("");
      setAiKeywords([]);
      setAiExplanation(null);
      setLastMeta(null);
    } else if (searchIntent.runAi && searchIntent.query.trim()) {
      void executeAiQuery(searchIntent.query);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchIntent?.nonce]);

  // Switch untouched default query smoothly when user toggles language
  useEffect(() => {
    setQuery((prev) => {
      if (locale === "ar" && prev === DEFAULT_QUERY_EN) return DEFAULT_QUERY_AR;
      if (locale === "en" && prev === DEFAULT_QUERY_AR) return DEFAULT_QUERY_EN;
      return prev;
    });
  }, [locale]);

  const hasActiveSemantic = semanticQuery.trim().length > 0;
  const searchRes = runClauseSearch(
    contracts,
    chips,
    hasActiveSemantic ? semanticQuery : undefined,
    hasActiveSemantic ? aiKeywords : []
  );

  async function executeAiQuery(targetQuery: string) {
    const q = targetQuery.trim();
    if (!q) return;
    setBusy(true);
    try {
      const res = await fetch("/api/ai/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, availableCategories: categoryHints }),
      });
      const json = (await res.json()) as ApiEnvelope<SearchParseOutput>;
      setLastMeta(json.meta);
      if (json.ok) {
        setChips(json.data.chips);
        if (json.data.chips.length === 0) {
          setSemanticQuery(q);
          setAiKeywords(json.data.keywords ?? []);
        } else {
          setSemanticQuery("");
          setAiKeywords([]);
        }
        setAiExplanation({ en: json.data.explanationEn, ar: json.data.explanationAr });
        recordQuery(q, json.data.chips);
      }
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void executeAiQuery(query);
  }

  function updateChipOperator(id: string, operator: FilterOperator) {
    setChips((prev) => prev.map((c) => (c.id === id ? { ...c, operator, source: "user" } : c)));
  }

  function updateChipValue(id: string, value: string | number | boolean) {
    setChips((prev) => prev.map((c) => (c.id === id ? { ...c, value, source: "user" } : c)));
  }

  function removeChip(id: string) {
    setChips((prev) => prev.filter((c) => c.id !== id));
  }

  function addFilterField(field: FilterField) {
    const meta = FIELD_META[field];
    const op: FilterOperator = meta.kind === "number" ? "gte" : "eq";
    setChips((prev) => [
      ...prev,
      { id: `usr-${Date.now()}`, field, operator: op, value: meta.defaultValue, source: "user" },
    ]);
    setAddMenuOpen(false);
  }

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

  return (
    <div className="mx-auto max-w-5xl space-y-6" data-testid="view-clause-lineup">
      {/* Header + Board Export Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="today-h text-xl leading-snug sm:text-2xl" style={{ color: "var(--ink)" }}>
            {locale === "ar"
              ? `اسأل ${arCount(contracts.length, "عقداً موقّعاً واحداً", "عقدين موقّعين", "عقود موقّعة", "عقداً موقّعاً")}، بنداً بنداً.`
              : `Ask ${contracts.length} signed contracts, clause by clause.`}
          </h2>
          <p className="mt-1.5 text-xs" style={{ color: "var(--ink-muted)" }}>
            {t(
              locale,
              "Ask a question in plain Arabic or English, then inspect or adjust the structured filters below.",
              "اكتب سؤالك بالعربية أو الإنجليزية، ثم عدّل الفلاتر وقارن النصوص العربية والإنجليزية جنباً إلى جنب."
            )}
          </p>
        </div>
        <button
          type="button"
          data-testid="board-export-btn"
          onClick={handleBoardExport}
          className="inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--sheet)]"
          style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)", color: "var(--ink)" }}
        >
          <Download size={14} strokeWidth={1.6} />
          {boardExported
            ? t(locale, "Exported Coverage Pack", "تم تصدير تقرير التغطية")
            : t(locale, "Export Board Coverage", "تصدير تقرير مجلس الإدارة")}
        </button>
      </div>

      {/* Unified Command Bar + Pinned Watches + Editable 3-Cell Filter Chips */}
      <section className="surface-card p-6">
        <form onSubmit={handleSubmit} className="flex gap-2.5">
          <div
            className="flex flex-1 items-center gap-2.5 rounded-lg border px-4 py-3 focus-within:border-[var(--teal)]"
            style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
          >
            <Search size={15} strokeWidth={1.6} style={{ color: "var(--ink-subtle)" }} />
            <input
              type="text"
              value={query}
              data-testid="clause-search-input"
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                locale,
                "Ask in Arabic or English (e.g., contracts with data outside Saudi Arabia)...",
                "اكتب ما تبحث عنه (مثال: العقود التي تخزّن بيانات خارج المملكة)..."
              )}
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            data-testid="clause-search-submit"
            className="flex items-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
            style={{ backgroundColor: "var(--teal)" }}
          >
            {busy && <Loader2 size={13} className="animate-spin" />}
            {t(locale, "Search & Filter", "بحث وتصفية")}
          </button>
        </form>

        {/* Saved Watches + Quick Sweeps */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[12px]">
          <span className="font-medium" style={{ color: "var(--ink-subtle)" }}>
            {t(locale, "Saved watches:", "عمليات بحث محفوظة:")}
          </span>
          {watches.map((w) => {
            const count = runClauseSearch(contracts, w.chips).hits.length;
            return (
              <div
                key={w.id}
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1"
                style={{ borderColor: "var(--hairline)", backgroundColor: "var(--ground)" }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setQuery(locale === "ar" && w.queryAr ? w.queryAr : w.query);
                    setChips(structuredClone(w.chips));
                    setSemanticQuery("");
                    setAiKeywords([]);
                    setAiExplanation(null);
                  }}
                  className="font-medium hover:underline"
                  style={{ color: "var(--ink)" }}
                >
                  {locale === "ar" && w.titleAr ? w.titleAr : w.title}
                </button>
                <span dir="ltr" className="font-mono-num font-semibold" style={{ color: "var(--accent)" }}>
                  {count}
                </span>
                <button
                  type="button"
                  aria-label="Remove watch"
                  onClick={() => removeWatch(w.id)}
                  style={{ color: "var(--ink-subtle)" }}
                >
                  <Trash2 size={11} strokeWidth={1.5} />
                </button>
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => {
              const q = t(
                locale,
                "Unverified contracts awaiting Legal review",
                "العقود التي لم تُعتمد بعد وبانتظار المراجعة القانونية"
              );
              setQuery(q);
              setChips([{ id: "ex-3", field: "verificationState", operator: "eq", value: "needs_review", source: "preset" }]);
              setSemanticQuery("");
              setAiKeywords([]);
              setAiExplanation(null);
            }}
            className="rounded-md border px-2.5 py-1 font-medium hover:border-[var(--accent)]"
            style={{ borderColor: "var(--hairline)", color: "var(--ink-muted)" }}
          >
            {t(locale, "Needs Legal Review", "بانتظار المراجعة القانونية")}
          </button>
        </div>

        {/* Recent Queries */}
        {recentQueries.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12px]" style={{ color: "var(--ink-subtle)" }}>
            <span>{t(locale, "Recent:", "عمليات البحث الأخيرة:")}</span>
            {recentQueries.map((rq, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setQuery(rq.query);
                  setChips(structuredClone(rq.chips));
                  if (rq.chips.length === 0) {
                    setSemanticQuery(rq.query);
                  } else {
                    setSemanticQuery("");
                    setAiKeywords([]);
                  }
                }}
                className="rounded border px-2 py-0.5 hover:border-[var(--accent)]"
                style={{ borderColor: "var(--hairline)" }}
              >
                {rq.query.slice(0, 34)}
                {rq.query.length > 34 ? "..." : ""}
              </button>
            ))}
          </div>
        )}

        {/* Honest Demo API Pressure Banner */}
        {lastMeta?.demoLoadNotice && (
          <div
            className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs"
            style={{ backgroundColor: "var(--caution-tint)", borderColor: "var(--caution)", color: "var(--caution)" }}
            data-testid="demo-api-pressure-banner"
          >
            <span className="flex items-center gap-1.5 font-medium">
              <AlertTriangle size={14} strokeWidth={1.5} />
              {t(locale, lastMeta.demoLoadNotice.en, lastMeta.demoLoadNotice.ar)}
            </span>
            <button
              type="button"
              onClick={() => void executeAiQuery(query)}
              className="flex items-center gap-1 font-semibold underline"
            >
              <RefreshCw size={12} strokeWidth={1.5} />
              {t(locale, "Retry", "إعادة المحاولة")}
            </button>
          </div>
        )}

        {/* 3-Cell Editable Structured Filter Chips */}
        <div className="mt-4 border-t pt-4" style={{ borderColor: "var(--hairline)" }}>
          {aiExplanation && (
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium" style={{ color: "var(--accent)" }}>
                {t(locale, aiExplanation.en, aiExplanation.ar)}
              </span>
              {lastMeta && (
                <span
                  data-testid="ai-live-meta-badge"
                  className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] font-semibold"
                  style={{
                    borderColor: lastMeta.fallbackUsed ? "var(--hairline-strong)" : "var(--verified-border)",
                    backgroundColor: lastMeta.fallbackUsed ? "var(--ground)" : "var(--verified-tint)",
                    color: lastMeta.fallbackUsed ? "var(--ink-muted)" : "var(--verified)",
                  }}
                >
                  <Sparkles size={11} strokeWidth={1.7} />
                  {lastMeta.fallbackUsed
                    ? t(locale, "Deterministic Legal Engine", "محرك مطابقة قانوني محلي")
                    : lastMeta.cached
                    ? t(locale, `Live AI (cached · ${lastMeta.latencyMs}ms)`, `تحليل AI حي (مخبّأ · ${lastMeta.latencyMs}ms)`)
                    : t(locale, `Live AI · ${lastMeta.latencyMs}ms`, `تحليل ذكي حي · ${lastMeta.latencyMs} مللي ثانية`)}
                </span>
              )}
            </div>
          )}
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]" style={{ color: "var(--ink-muted)" }}>
            <span>
              {t(locale, "Active Filters (edit operator or value directly):", "فلاتر التصفية النشطة (يمكنك تعديل أي قيمة مباشرة):")}
            </span>
            <button
              type="button"
              data-testid="pin-watch-btn"
              onClick={() => pinWatch(query.slice(0, 36) || "Custom Watch", query, chips)}
              className="flex items-center gap-1 rounded border px-2.5 py-1 font-semibold hover:bg-[var(--accent-tint)]"
              style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
            >
              <Pin size={12} strokeWidth={1.5} />
              {t(locale, "Save as Watch", "حفظ البحث")}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasActiveSemantic && (
              <div
                data-testid="semantic-keyword-chip"
                className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs"
                style={{
                  borderColor: "var(--verified-border)",
                  backgroundColor: "var(--verified-tint)",
                  color: "var(--verified)",
                }}
              >
                <span className="font-semibold">
                  {t(locale, "Clause Text Match:", "بحث في نصوص البنود:")}
                </span>
                <span className="font-medium" style={{ color: "var(--ink)" }}>
                  {aiKeywords.length > 0 ? aiKeywords.slice(0, 5).join(" · ") : semanticQuery}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSemanticQuery("");
                    setAiKeywords([]);
                    setAiExplanation(null);
                  }}
                  aria-label="Clear semantic query"
                  className="rounded p-0.5 hover:bg-white/60"
                >
                  <X size={12} />
                </button>
              </div>
            )}
            {chips.map((chip) => {
              const meta = FIELD_META[chip.field];
              return (
                <div
                  key={chip.id}
                  data-testid={`filter-chip-${chip.field}`}
                  className="inline-flex items-stretch overflow-hidden rounded-md border text-xs"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                >
                  <span
                    className="flex items-center border-e px-2.5 py-1 font-semibold"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--hairline)", color: "var(--ink)" }}
                  >
                    {t(locale, meta.labelEn, meta.labelAr)}
                  </span>

                  <select
                    aria-label="Filter operator"
                    value={chip.operator}
                    onChange={(e) => updateChipOperator(chip.id, e.target.value as FilterOperator)}
                    className="font-mono-num border-e bg-transparent px-2 py-1 text-[12px] outline-none"
                    style={{ borderColor: "var(--hairline)", color: "var(--accent)" }}
                  >
                    {meta.kind === "number" ? (
                      <>
                        <option value="gte">≥</option>
                        <option value="lte">≤</option>
                        <option value="eq">=</option>
                      </>
                    ) : (
                      <>
                        <option value="eq">=</option>
                        <option value="neq">≠</option>
                      </>
                    )}
                  </select>

                  {meta.kind === "select" && meta.options ? (
                    <select
                      aria-label="Filter value"
                      value={String(chip.value)}
                      onChange={(e) => updateChipValue(chip.id, e.target.value)}
                      className="bg-transparent px-2.5 py-1 text-xs font-medium outline-none"
                    >
                      {!meta.options.some((opt) => opt.value === String(chip.value)) && (
                        <option value={String(chip.value)}>
                          {chip.field === "category"
                            ? formatCategory(String(chip.value), locale)
                            : String(chip.value)}{" "}
                          (0)
                        </option>
                      )}
                      {meta.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(locale, opt.en, opt.ar)} ({opt.count})
                        </option>
                      ))}
                    </select>
                  ) : meta.kind === "boolean" ? (
                    <select
                      aria-label="Filter boolean value"
                      value={String(chip.value)}
                      onChange={(e) => updateChipValue(chip.id, e.target.value === "true")}
                      className="bg-transparent px-2.5 py-1 text-xs font-medium outline-none"
                    >
                      <option value="true">{t(locale, "Yes", "نعم")}</option>
                      <option value="false">{t(locale, "No", "لا")}</option>
                    </select>
                  ) : (
                    <input
                      type="number"
                      aria-label="Filter numeric value"
                      value={Number(chip.value)}
                      onChange={(e) => updateChipValue(chip.id, Number(e.target.value))}
                      className="font-mono-num w-24 bg-transparent px-2.5 py-1 text-xs font-medium outline-none"
                    />
                  )}

                  <button
                    type="button"
                    aria-label="Remove filter"
                    onClick={() => removeChip(chip.id)}
                    className="border-s px-2 hover:bg-[var(--risk-tint)] hover:text-[var(--risk)]"
                    style={{ borderColor: "var(--hairline)", color: "var(--ink-subtle)" }}
                  >
                    <X size={12} strokeWidth={1.5} />
                  </button>
                </div>
              );
            })}

            <div className="relative">
              <button
                type="button"
                data-testid="add-filter-btn"
                onClick={() => setAddMenuOpen((v) => !v)}
                className="flex items-center gap-1 rounded-md border border-dashed px-2.5 py-1 text-xs font-semibold"
                style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
              >
                <Plus size={13} strokeWidth={1.5} />
                {t(locale, "Add Filter", "إضافة فلتر")}
              </button>
              {addMenuOpen && (
                <div
                  className="absolute start-0 top-full z-20 mt-1 w-56 rounded-lg border p-1 text-xs"
                  style={{
                    backgroundColor: "var(--sheet)",
                    borderColor: "var(--hairline-strong)",
                    boxShadow: "var(--shadow-sm)",
                  }}
                >
                  {(Object.keys(FIELD_META) as FilterField[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => addFilterField(f)}
                      className="block w-full rounded px-2.5 py-1.5 text-start hover:bg-[var(--accent-tint)]"
                    >
                      {t(locale, FIELD_META[f].labelEn, FIELD_META[f].labelAr)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Coverage Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
        <span style={{ color: "var(--ink-muted)" }}>
          {t(
            locale,
            `Showing ${searchRes.hits.length} matching contracts (out of ${searchRes.totalSearched} total)`,
            `عرض ${arCount(searchRes.hits.length, "عقد واحد مطابق", "عقدين مطابقين", "عقود مطابقة", "عقداً مطابقاً")} من أصل ${searchRes.totalSearched} عقداً`
          )}
        </span>
        <span className="inline-flex flex-wrap items-center gap-1 font-medium" style={{ color: "var(--risk)" }}>
          {locale === "ar" ? (
            <>
              <span>استُبعد ملف واحد غير واضح (</span>
              <SarAmount amount={searchRes.excludedMaterialitySar} locale="ar" />
              <span>) للمراجعة اليدوية</span>
            </>
          ) : (
            <>
              <span>{searchRes.excludedScans.length} unreadable scan (</span>
              <SarAmount amount={searchRes.excludedMaterialitySar} locale="en" />
              <span>) excluded — manual review required</span>
            </>
          )}
        </span>
      </div>

      {/* Honest Synonym-Match Transparency Notice (When Exact Term Is Absent Verbatim) */}
      {hasActiveSemantic && searchRes.hits.length > 0 && searchRes.exactHitCount === 0 && (
        <div
          data-testid="synonym-match-notice"
          className="flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs leading-relaxed"
          style={{
            backgroundColor: "var(--caution-tint)",
            borderColor: "var(--caution-border)",
            color: "var(--caution)",
          }}
        >
          <Info size={15} strokeWidth={1.7} className="mt-0.5 shrink-0" />
          <div>
            {t(
              locale,
              `The exact phrase "${semanticQuery.trim()}" does not appear verbatim in Sawari's current contracts — showing ${searchRes.hits.length} contracts containing its contractual legal equivalents (highlighted in yellow below).`,
              `لم يرد لفظ «${semanticQuery.trim()}» حرفياً في نصوص العقود الحالية — تعرض النتائج التالية ${searchRes.hits.length} عقود تتضمّن المكافئ التعاقدي القانوني (مظلّل بالأصفر داخل النص أدناه).`
            )}
          </div>
        </div>
      )}

      {/* Spacious Side-by-Side Verbatim Clause Cards */}
      <div className="surface-card divide-y overflow-hidden" style={{ borderColor: "var(--hairline-strong)" }}>
        {searchRes.hits.length === 0 ? (
          <div className="p-8 text-center text-xs" style={{ color: "var(--ink-muted)" }}>
            {hasActiveSemantic
              ? t(
                  locale,
                  `No clauses mentioning "${semanticQuery.trim()}" (with the active filters) were found across ${searchRes.readableSearched} readable contracts.`,
                  `لم يُعثر على أي بند يذكر «${semanticQuery.trim()}» مع الفلاتر المحددة ضمن ${searchRes.readableSearched} عقداً مقروءاً.`
                )
              : t(
                  locale,
                  "No contracts match these filters. Edit a filter value above to broaden results.",
                  "لا توجد عقود مطابقة لهذه الشروط. عدّل الفلاتر بالأعلى لتوسيع البحث."
                )}
          </div>
        ) : (
          searchRes.hits.map(({ contract, matchedClause, matchType, matchedTerms }) => (
            <button
              key={contract.id}
              type="button"
              data-testid={`clause-hit-${contract.id}`}
              onClick={() => onOpenClauseViewer(contract, matchedClause?.clauseNumber)}
              className="block w-full p-6 text-start transition-colors hover:bg-[var(--row-hover)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                    {t(locale, contract.counterparty.en, contract.counterparty.ar)}
                  </span>
                  <span className="inline-flex flex-wrap items-center gap-1 text-[12.5px]" style={{ color: "var(--ink-muted)" }}>
                    <span dir="ltr" className="font-mono-num">{contract.id}</span>
                    <span>·</span>
                    <span>{formatCategory(contract.category, locale, contract.categoryLabel)}</span>
                    <span>·</span>
                    <SarAmount amount={contract.annualSar} locale={locale} perYear />
                  </span>
                  {matchType === "exact" && (
                    <span
                      className="rounded px-2 py-0.5 text-[11.5px] font-semibold"
                      style={{ backgroundColor: "var(--verified-tint)", color: "var(--verified)" }}
                    >
                      {t(locale, "Exact clause match", "مطابقة حرفية في البند")}
                    </span>
                  )}
                  {matchType === "synonym" && (
                    <span
                      className="rounded px-2 py-0.5 text-[11.5px] font-semibold"
                      style={{ backgroundColor: "var(--caution-tint)", color: "var(--caution)" }}
                    >
                      {t(
                        locale,
                        `Legal equivalent: ${matchedTerms.slice(0, 3).join(" · ")}`,
                        `مرادف قانوني: ${matchedTerms.slice(0, 3).join(" · ")}`
                      )}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--accent)" }}>
                  {t(
                    locale,
                    `Open ${matchedClause?.clauseNumber ?? "clauses"}`,
                    `عرض ${formatClauseRef(matchedClause?.clauseNumber, "ar")}`
                  )}
                  <ArrowRight size={13} className="rtl:scale-x-[-1]" />
                </span>
              </div>

              {matchedClause && (
                <div
                  className="mt-3.5 grid grid-cols-1 divide-y rounded-lg border text-xs md:grid-cols-2 md:divide-x md:divide-y-0"
                  style={{ backgroundColor: "var(--ground)", borderColor: "var(--hairline)" }}
                >
                  <div dir="rtl" lang="ar" className="p-4 leading-relaxed">
                    <div className="mb-1 text-[11.5px] font-semibold" style={{ color: "var(--ink-subtle)" }}>
                      {formatClauseRef(matchedClause.clauseNumber, "ar")} · النص العربي
                    </div>
                    {renderHighlightedClauseText(matchedClause.textAr, matchedTerms)}
                  </div>
                  <div dir="ltr" lang="en" className="p-4 leading-relaxed">
                    <div className="mb-1 text-[11.5px] font-semibold" style={{ color: "var(--ink-subtle)" }}>
                      {matchedClause.clauseNumber} · English
                    </div>
                    {renderHighlightedClauseText(matchedClause.textEn, matchedTerms)}
                  </div>
                </div>
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
