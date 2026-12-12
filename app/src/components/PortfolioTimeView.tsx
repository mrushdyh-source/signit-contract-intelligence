"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Calendar, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { computeScrubberSnapshot } from "@/engines/timeScrubber";
import { computeOutageStressTest } from "@/engines/slaCredit";
import { computeHijriDrift, formatGregorianReadable, formatUmmAlQura } from "@/engines/dateCalendar";
import { Contract, TODAY_ISO } from "@/types/domain";
import { t } from "@/lib/i18n";
import { NoticeReadinessDrawer } from "./NoticeReadinessDrawer";
import type { ActionDraft } from "./CreateActionModal";
import { RichRiyalText, SAMA_RIYAL_PATHS, SarAmount } from "./SarCurrency";

export type RenewalTableFilter = "all" | "actionable" | "locked" | "unverified";

interface Props {
  initialTableFilter?: RenewalTableFilter;
  onOpenClauseViewer: (contract: Contract, clauseNumber?: string) => void;
  onNavigateToRisk?: () => void;
  onNavigateToActions?: () => void;
  onCreateAction?: (draft: ActionDraft) => void;
  onOpenRescan: (contract: Contract) => void;
}

export function PortfolioTimeView({
  initialTableFilter = "all",
  onOpenClauseViewer,
  onNavigateToRisk,
  onNavigateToActions,
  onCreateAction,
  onOpenRescan,
}: Props) {
  const {
    locale,
    contracts,
    links,
    ambiguousReading,
    selectedOutageHours,
    scrubDayOffset,
    setScrubDayOffset,
    verifyContract,
    protectiveNoticesPrepared,
    prepareProtectiveNotice,
  } = useAppStore();

  const [noticeContractId, setNoticeContractId] = useState<string | null>(null);
  const [tableFilter, setTableFilter] = useState<RenewalTableFilter>(initialTableFilter);

  useEffect(() => {
    setTableFilter(initialTableFilter);
  }, [initialTableFilter]);

  const snap = computeScrubberSnapshot(contracts, scrubDayOffset, TODAY_ISO);
  const stress = computeOutageStressTest(contracts, links, ambiguousReading, selectedOutageHours, "CNT-01");
  const hijriDrift = computeHijriDrift("2024-07-07", "2027-06-05", "2027-02-08", "1448-09-01 AH");
  const excludedScans = contracts.filter((c) => c.verificationState === "excluded_scan");
  const noticeContract = noticeContractId ? contracts.find((c) => c.id === noticeContractId) ?? null : null;

  // Build exact day-by-day Step Function across 0..180 days (flat plateaus + sharp vertical cliffs on exact cutoff days)
  const timelinePoints = Array.from({ length: 181 }, (_, d) => {
    const s = computeScrubberSnapshot(contracts, d, TODAY_ISO);
    return { day: d, locked: s.lockedInSar, upper: s.lockedInWithUncertaintySar };
  });
  const maxY = Math.max(8_000_000, ...timelinePoints.map((p) => p.upper));
  const chartW = 780;
  const chartH = 216;
  const padL = 62;
  const padR = 24;
  const padT = 28;
  const padB = 66;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const xForDay = (d: number) => padL + (Math.max(0, Math.min(180, d)) / 180) * plotW;
  const yForSar = (sar: number) => padT + plotH - (sar / maxY) * plotH;

  const buildStepVertices = (getter: (p: (typeof timelinePoints)[number]) => number) => {
    const verts: Array<{ x: string; y: string }> = [];
    for (let i = 0; i < timelinePoints.length; i++) {
      const currVal = getter(timelinePoints[i]);
      const prevVal = i > 0 ? getter(timelinePoints[i - 1]) : currVal;
      const x = xForDay(timelinePoints[i].day).toFixed(1);
      const y = yForSar(currVal).toFixed(1);
      if (i > 0 && currVal !== prevVal) {
        verts.push({ x, y: yForSar(prevVal).toFixed(1) });
        verts.push({ x, y });
      } else if (i === 0 || i === timelinePoints.length - 1) {
        verts.push({ x, y });
      }
    }
    return verts;
  };

  const lockedStepVerts = buildStepVertices((p) => p.locked);
  const upperStepVerts = buildStepVertices((p) => p.upper);

  const lockedLine = lockedStepVerts.map((v, i) => `${i === 0 ? "M" : "L"} ${v.x} ${v.y}`).join(" ");
  const upperBandArea = [
    ...upperStepVerts.map((v, i) => `${i === 0 ? "M" : "L"} ${v.x} ${v.y}`),
    ...[...lockedStepVerts].reverse().map((v) => `L ${v.x} ${v.y}`),
    "Z",
  ].join(" ");
  const lockedArea = [
    ...lockedStepVerts.map((v, i) => `${i === 0 ? "M" : "L"} ${v.x} ${v.y}`),
    `L ${xForDay(180).toFixed(1)} ${(padT + plotH).toFixed(1)}`,
    `L ${xForDay(0).toFixed(1)} ${(padT + plotH).toFixed(1)}`,
    "Z",
  ].join(" ");

  const scrubX = xForDay(scrubDayOffset);
  const tooltipX = Math.max(padL + 88, Math.min(chartW - padR - 88, scrubX));

  // Dynamically derive a marker for EVERY renewal step-up in days 1..180 so no step is ever unexplained
  const shortCounterparty = (name: string, lang: "en" | "ar") => {
    const cleaned = name
      .replace(/^مؤسسة\s+/, "")
      .replace(/^شركة\s+/, "")
      .replace(/\s+(Insurance|Technologies|Facilities|Systems|Analytics|Communications|Real Estate|Field Ops|HR|Legal)$/i, "")
      .trim();
    const parts = cleaned.split(/\s+/);
    if (lang === "ar") {
      return parts.length > 2 ? parts.slice(0, 2).join(" ") : cleaned;
    }
    return parts[0] || cleaned;
  };

  const groupedStepDays = new Map<number, typeof snap.items>();
  for (const item of snap.items) {
    const d = item.daysUntilCutoffFromToday;
    if (d < 1 || d > 180) continue;
    const list = groupedStepDays.get(d) ?? [];
    list.push(item);
    groupedStepDays.set(d, list);
  }

  const sortedStepDays = [...groupedStepDays.keys()].sort((a, b) => a - b);
  const lastXByRow = [-999, -999];
  const milestoneDots = sortedStepDays.map((day) => {
    const dayItems = groupedStepDays.get(day)!;
    const primary = [...dayItems].sort((a, b) => b.annualSar - a.annualSar)[0];
    const totalAddedSar = dayItems.reduce((sum, it) => sum + it.annualSar, 0);
    const hasMismatch = dayItems.some((it) => it.hasArEnMismatch);
    const hasHijri = dayItems.some((it) => Boolean(it.cutoffHijri));

    const baseAr = shortCounterparty(primary.counterpartyAr, "ar");
    const baseEn = shortCounterparty(primary.counterpartyEn, "en");
    const suffixAr =
      dayItems.length > 1
        ? ` (+${dayItems.length - 1})`
        : hasMismatch
        ? " (90 يوماً)"
        : hasHijri
        ? " (هجري)"
        : "";
    const suffixEn =
      dayItems.length > 1
        ? ` (+${dayItems.length - 1})`
        : hasMismatch
        ? " (90d)"
        : hasHijri
        ? " (Hijri)"
        : "";

    const mx = xForDay(day);
    let row = 0;
    if (mx - lastXByRow[0] < 66) {
      row = mx - lastXByRow[1] >= 66 ? 1 : lastXByRow[0] <= lastXByRow[1] ? 0 : 1;
    }
    lastXByRow[row] = mx;

    const color = hasMismatch ? "#C81E1E" : hasHijri || totalAddedSar >= 500_000 ? "#B45309" : "#0F3D5E";
    return {
      day,
      labelEn: `${baseEn}${suffixEn}`,
      labelAr: `${baseAr}${suffixAr}`,
      fullNamesEn: dayItems.map((it) => it.counterpartyEn).join(", "),
      fullNamesAr: dayItems.map((it) => it.counterpartyAr).join("، "),
      cutoffDate: primary.cutoffDate,
      cutoffHijri: primary.cutoffHijri,
      totalAddedSar,
      color,
      row,
      isKey: hasMismatch || hasHijri,
    };
  });

  const dualMonthTicks = [
    { day: 8, en: "Dec / Rajab", ar: "ديسمبر / رجب" },
    { day: 40, en: "Jan / Sha'ban", ar: "يناير / شعبان" },
    { day: 74, en: "Feb / Ramadan", ar: "فبراير / رمضان" },
    { day: 108, en: "Mar / Shawwal", ar: "مارس / شوال" },
    { day: 140, en: "May / Dhu al-Q.", ar: "مايو / ذو القعدة" },
    { day: 168, en: "Jun / Dhu al-H.", ar: "يونيو / ذو الحجة" },
  ];

  const presetMilestones = [
    { day: 0, en: "Today", ar: "اليوم" },
    { day: 22, en: "EuroCloud (+22d)", ar: "يورو كلاود (+22)" },
    { day: 45, en: "WadiGrid (+45d)", ar: "وادي جريد (+45)" },
    { day: 60, en: "Al-Olaya Hijri (+60d)", ar: "العليا هجري (+60)" },
    { day: 100, en: "Al-Bayan (+100d)", ar: "البيان (+100)" },
  ];

  const latestCrossedMilestone = [...milestoneDots].reverse().find((m) => scrubDayOffset >= m.day);
  const nextUpcomingMilestone = milestoneDots.find((m) => m.day > scrubDayOffset);

  const activeMilestoneHint = (() => {
    if (!latestCrossedMilestone) {
      if (nextUpcomingMilestone) {
        const daysAway = nextUpcomingMilestone.day - scrubDayOffset;
        return {
          en: `Next notice cutoff: ${nextUpcomingMilestone.fullNamesEn} in ${daysAway}d (${formatGregorianReadable(nextUpcomingMilestone.cutoffDate, "en")}).`,
          ar: `أقرب موعد إشعار قادم: ${nextUpcomingMilestone.fullNamesAr} بعد ${daysAway} أيام (${formatGregorianReadable(nextUpcomingMilestone.cutoffDate, "ar")}).`,
        };
      }
      return {
        en: "No upcoming notice cutoffs in the next 180 days.",
        ar: "لا توجد مواعيد إشعارات قادمة خلال الـ 180 يوماً القادمة.",
      };
    }
    if (latestCrossedMilestone.day === 60) {
      return {
        en: `Al-Olaya Lease Hijri cutoff crossed: 8 Feb 2027 = 1 Ramadan 1448 AH (${hijriDrift.naiveDriftDays}d earlier than Gregorian).`,
        ar: `عقد العليا العقارية (هجري): 8 فبراير 2027 = 1 رمضان 1448 هـ (أبكر بـ ${hijriDrift.naiveDriftDays} يوماً من الميلادي).`,
      };
    }
    if (latestCrossedMilestone.day === 41) {
      return {
        en: "WadiGrid Arabic 90d cutoff crossed (20 Jan 2027) — triggers +7% 3-year lock-in without notice.",
        ar: "تم تجاوز موعد إشعار وادي جريد العربي (20 يناير 2027) — يدخل التجديد التلقائي بزيادة +7% لـ 3 سنوات.",
      };
    }
    const addedFormatted = latestCrossedMilestone.totalAddedSar.toLocaleString("en-US");
    return {
      en: `Auto-renewed: ${latestCrossedMilestone.fullNamesEn} (${formatGregorianReadable(latestCrossedMilestone.cutoffDate, "en")}, +SAR ${addedFormatted}).`,
      ar: `تجدّد تلقائياً: ${latestCrossedMilestone.fullNamesAr} (${formatGregorianReadable(latestCrossedMilestone.cutoffDate, "ar")} · +${addedFormatted} ريال).`,
    };
  })();

  const formatArYears = (years: number) => {
    if (years === 1) return "سنة";
    if (years === 2) return "سنتين";
    return `${years} سنوات`;
  };

  const actionableCount = snap.items.filter((i) => i.daysUntilCutoffFromToday >= 0 && i.daysUntilCutoffFromToday <= 45).length;
  const lockedCount = snap.items.filter((i) => i.daysUntilCutoffFromToday < 0 || i.statusAtScrubDate === "locked_in").length;
  const unverifiedCount = snap.items.filter((i) => i.verificationState === "needs_review").length;

  const filteredItems = snap.items.filter((i) => {
    if (tableFilter === "actionable") return i.daysUntilCutoffFromToday >= 0 && i.daysUntilCutoffFromToday <= 45;
    if (tableFilter === "locked") return i.daysUntilCutoffFromToday < 0 || i.statusAtScrubDate === "locked_in";
    if (tableFilter === "unverified") return i.verificationState === "needs_review";
    return true;
  });

  const yTicks = [0, 4_000_000, 8_000_000];

  return (
    <div className="space-y-6" data-testid="view-portfolio-time">
      {/* Clean 3-Column Financial Snapshot (1 Concept per Tile) */}
      <section className="surface-card grid grid-cols-1 divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="p-5">
          <div className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
            {t(
              locale,
              `Auto-Renewing by ${snap.scrubDateIso}`,
              `التزامات تتجدد تلقائياً بحلول ${snap.scrubDateIso}`
            )}
          </div>
          <div
            className="mt-1.5 inline-block whitespace-nowrap text-2xl font-semibold tracking-tight"
            style={{ color: "var(--ink)" }}
            data-testid="scrubber-locked-sar"
          >
            <SarAmount amount={snap.lockedInSar} locale={locale} />
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs" style={{ color: "var(--caution)" }} data-testid="scrubber-uncertainty-sar">
            <span>+</span>
            <SarAmount amount={snap.uncertaintyBandSar} locale={locale} />
            <span>{t(locale, "in Legal review", "بانتظار الاعتماد القانوني")}</span>
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
            {t(locale, "Active Portfolio", "إجمالي العقود النشطة")}
          </div>
          <div className="mt-1.5 inline-block whitespace-nowrap text-2xl font-semibold">
            <SarAmount amount={snap.readablePortfolioSar} locale={locale} />
          </div>
          <div className="mt-1.5 text-xs" style={{ color: "var(--ink-subtle)" }}>
            {snap.readableCount} / {snap.totalCount} {t(locale, "contracts", "عقداً")} · {snap.verifiedCount}{" "}
            {t(locale, "verified", "معتمداً")}
          </div>
        </div>

        <button
          type="button"
          disabled={excludedScans.length === 0}
          onClick={() => {
            if (excludedScans[0]) onOpenRescan(excludedScans[0]);
          }}
          data-testid="kpi-excluded-scans-btn"
          className={`group p-5 text-start transition-colors ${excludedScans.length > 0 ? "cursor-pointer hover:bg-[var(--row-hover)]" : ""}`}
        >
          <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
            <span>{t(locale, "Excluded Scans", "ملفات غير واضحة")}</span>
            {excludedScans.length > 0 && (
              <ArrowUpRight
                size={14}
                strokeWidth={1.6}
                className="opacity-50 transition-opacity group-hover:opacity-100 rtl:scale-x-[-1]"
                style={{ color: "var(--risk)" }}
              />
            )}
          </div>
          <div
            className="mt-1.5 inline-flex items-center gap-1.5 whitespace-nowrap text-2xl font-semibold"
            style={{ color: snap.excludedScanCount > 0 ? "var(--risk)" : "var(--verified)" }}
          >
            {snap.excludedScanCount > 0 ? (
              <>
                <span>{snap.excludedScanCount} {t(locale, "·", "ملف ·")}</span>
                <SarAmount amount={snap.excludedMaterialitySar} locale={locale} />
              </>
            ) : (
              <span>{t(locale, "0 Excluded", "الكل مقروء")}</span>
            )}
          </div>
          <div className="mt-1.5 text-xs" style={{ color: "var(--ink-subtle)" }}>
            {snap.excludedScanCount > 0
              ? t(locale, "Click to request or replace clean scan", "اضغط لطلب أو استبدال النسخة الواضحة")
              : t(locale, "All contracts included in active totals", "جميع العقود مدرجة في إجمالي المحفظة")}
          </div>
        </button>
      </section>

      {/* Slim Outage Recovery Status Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-5 py-3 text-xs"
        style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline)" }}
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold" style={{ color: "var(--ink-muted)" }}>
            {t(locale, "WadiGrid Outage Credit:", "تعويض انقطاع وادي جريد:")}
          </span>
          <span data-testid="cfo-credit-status-badge" className="font-semibold" style={{ color: "var(--caution)" }}>
            <RichRiyalText text={t(locale, stress.cfoRecoveryStatusLabel.en, stress.cfoRecoveryStatusLabel.ar)} />
          </span>
        </div>
        {onNavigateToRisk && (
          <button
            type="button"
            onClick={onNavigateToRisk}
            className="inline-flex items-center gap-1 font-semibold hover:underline"
            style={{ color: "var(--accent)" }}
          >
            {t(locale, "View Impact Analysis", "عرض تحليل أثر الانقطاع")}
            <ArrowRight size={12} className="rtl:scale-x-[-1]" />
          </button>
        )}
      </div>

      {/* Hero Visualization: Dual-Calendar Interactive SVG Time Scrubber */}
      <section className="surface-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              {t(locale, "Renewal Lock-In Timeline", "الجدول الزمني لتجديد العقود")}
            </h2>
            <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
              {t(
                locale,
                "Move the slider across the next 180 days (Gregorian & Umm al-Qura Hijri) to preview automatic renewals.",
                "حرّك المؤشر خلال الـ 180 يوماً القادمة لمعاينة العقود التي ستتجدد تلقائياً بالتقويمين الميلادي والهجري."
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {presetMilestones.map((p) => (
              <button
                key={p.day}
                type="button"
                data-testid={`scrub-preset-${p.day}`}
                onClick={() => setScrubDayOffset(p.day)}
                className="font-mono-num whitespace-nowrap rounded-md border px-2.5 py-1 text-[12px] font-semibold transition-colors"
                style={{
                  borderColor: scrubDayOffset === p.day ? "var(--rail-bg)" : "var(--hairline-strong)",
                  backgroundColor: scrubDayOffset === p.day ? "var(--rail-bg)" : "#FFFFFF",
                  color: scrubDayOffset === p.day ? "#FFFFFF" : "var(--ink)",
                }}
              >
                {t(locale, p.en, p.ar)}
              </button>
            ))}
          </div>
        </div>

        {/* Live Dual-Calendar Readout Bar (Gregorian + Umm al-Qura Hijri side-by-side) */}
        <div
          data-testid="dual-calendar-readout"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs"
          style={{ backgroundColor: "var(--ground)", borderColor: "var(--hairline)" }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: "var(--ink)" }}>
              <Calendar size={14} strokeWidth={1.6} style={{ color: "var(--accent)" }} />
              <span>{t(locale, "Gregorian:", "الميلادي:")}</span>
              <span className="font-mono-num">{formatGregorianReadable(snap.scrubDateIso, locale)}</span>
            </span>
            <span style={{ color: "var(--hairline-strong)" }}>|</span>
            <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: "var(--accent)" }}>
              <span>{t(locale, "Hijri (Umm al-Qura):", "الهجري (أم القرى):")}</span>
              <span className="font-mono-num">{formatUmmAlQura(snap.scrubDateIso, locale)}</span>
            </span>
            <span
              className="font-mono-num rounded bg-white px-2 py-0.5 text-[12px] font-semibold"
              style={{ color: "var(--ink-muted)", border: "1px solid var(--hairline)" }}
            >
              {locale === "ar" ? `+${snap.scrubDayOffset} يوماً` : `+${snap.scrubDayOffset}d`}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[12.5px] font-medium" style={{ color: "var(--caution)" }}>
            <Sparkles size={13} strokeWidth={1.6} className="shrink-0" />
            <span>{t(locale, activeMilestoneHint.en, activeMilestoneHint.ar)}</span>
          </div>
        </div>

        {/* SVG Cumulative Lock-In Chart (Clean Y-axis separation + Dual Month Axis + Staggered Milestones) */}
        <div className="mt-3 rounded-lg border p-3" style={{ backgroundColor: "var(--ground)" }}>
          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full" aria-label="Time scrubber cumulative lock-in chart">
            <defs>
              <pattern id="uncertaintyHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                <rect width="8" height="8" fill="rgba(180,83,9,0.08)" />
                <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(180,83,9,0.24)" strokeWidth="2" />
              </pattern>
            </defs>

            {yTicks.map((val) => {
              const y = yForSar(val);
              return (
                <g key={val}>
                  <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="rgba(15,23,42,0.07)" strokeWidth="1" />
                  <text x={padL - 12} y={y + 3} fontSize="9.5" fontFamily="sans-serif" textAnchor="end" fill="#64748B">
                    {val === 0 ? "0" : locale === "ar" ? `${val / 1_000_000} م` : `${val / 1_000_000}M`}
                  </text>
                </g>
              );
            })}

            <path d={upperBandArea} fill="url(#uncertaintyHatch)" />
            <path d={lockedArea} fill="rgba(200,30,30,0.08)" />
            <path d={lockedLine} fill="none" stroke="#C81E1E" strokeWidth="2" />

            {milestoneDots.map((m) => {
              const mx = xForDay(m.day);
              const stepY = yForSar(timelinePoints[m.day]?.locked ?? 0);
              const passed = scrubDayOffset >= m.day;
              const labelY = m.row === 1 ? padT + plotH + 29 : padT + plotH + 15;
              return (
                <g key={m.day} onClick={() => setScrubDayOffset(m.day)} style={{ cursor: "pointer" }}>
                  <title>
                    {locale === "ar"
                      ? `${m.fullNamesAr} — موعد الإشعار ${m.cutoffDate} (+${m.totalAddedSar.toLocaleString("en-US")} ريال)`
                      : `${m.fullNamesEn} — Cutoff ${m.cutoffDate} (+SAR ${m.totalAddedSar.toLocaleString("en-US")})`}
                  </title>
                  <line
                    x1={mx}
                    y1={padT}
                    x2={mx}
                    y2={padT + plotH}
                    stroke={passed ? m.color : "rgba(15,23,42,0.16)"}
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <circle cx={mx} cy={stepY} r="3" fill={passed ? m.color : "#C81E1E"} stroke="#FFFFFF" strokeWidth="1" />
                  <circle cx={mx} cy={padT + plotH} r="3" fill={passed ? m.color : "#94A3B8"} />
                  <text
                    x={mx}
                    y={labelY}
                    fontSize="8.8"
                    fontFamily="sans-serif"
                    textAnchor="middle"
                    fill={passed ? m.color : "#64748B"}
                    fontWeight={m.isKey ? "700" : "500"}
                  >
                    {locale === "ar" ? m.labelAr : m.labelEn}
                  </text>
                </g>
              );
            })}

            {/* Dual-Calendar Month Ticks along the bottom rail */}
            {dualMonthTicks.map((mt) => {
              const mx = xForDay(mt.day);
              return (
                <text
                  key={mt.day}
                  x={mx}
                  y={chartH - 5}
                  fontSize="8.5"
                  fontFamily="sans-serif"
                  textAnchor="middle"
                  fill="#94A3B8"
                >
                  {locale === "ar" ? mt.ar : mt.en}
                </text>
              );
            })}

            <line x1={scrubX} y1={padT - 4} x2={scrubX} y2={padT + plotH + 2} stroke="#0A0F1C" strokeWidth="1.75" />
            <circle cx={scrubX} cy={yForSar(snap.lockedInSar)} r="5" fill="#C81E1E" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx={scrubX} cy={yForSar(snap.lockedInWithUncertaintySar)} r="4" fill="#B45309" stroke="#FFFFFF" strokeWidth="1.5" />

            <rect x={tooltipX - 88} y="2" width="176" height="20" rx="4" fill="#0A0F1C" />
            {locale === "ar" ? (
              <>
                <g transform={`translate(${tooltipX - 78}, 6.5) scale(0.0085)`} fill="#FFFFFF">
                  <path d={SAMA_RIYAL_PATHS[0]} />
                  <path d={SAMA_RIYAL_PATHS[1]} />
                </g>
                <text x={tooltipX + 7} y="15" fontSize="9.5" fontFamily="sans-serif" fontWeight="600" textAnchor="middle" fill="#FFFFFF">
                  {(snap.lockedInSar / 1_000_000).toFixed(2)} مليون · {formatGregorianReadable(snap.scrubDateIso, "ar")}
                </text>
              </>
            ) : (
              <text x={tooltipX} y="15" fontSize="9.5" fontFamily="sans-serif" fontWeight="600" textAnchor="middle" fill="#FFFFFF">
                SAR {(snap.lockedInSar / 1_000_000).toFixed(2)}M · {formatGregorianReadable(snap.scrubDateIso, "en")}
              </text>
            )}
          </svg>
        </div>

        {/* Tactile Scrubber Slider (LTR-aligned with SVG time axis 0 -> 180d so thumb tracks cursor 1:1 in Arabic & English) */}
        <div className="mt-4">
          <div dir="ltr" className="px-3">
            <div style={{ paddingLeft: `${(padL / chartW) * 100}%`, paddingRight: `${(padR / chartW) * 100}%` }}>
              <input
                type="range"
                dir="ltr"
                min={0}
                max={180}
                value={scrubDayOffset}
                data-testid="time-scrubber-slider"
                onChange={(e) => setScrubDayOffset(Number(e.target.value))}
                className="elite-scrubber w-full"
              />
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 text-xs" style={{ color: "var(--ink-muted)" }}>
            <div className="flex flex-wrap items-center gap-5">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: "var(--risk)" }} />
                {t(locale, "Auto-renewed spend", "عقود تدخل التجديد التلقائي")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="hatch-caution inline-block h-2.5 w-2.5 rounded-xs border" style={{ borderColor: "var(--caution-border)" }} />
                {t(locale, "Unverified contracts (tightens on verify)", "عقود بانتظار المراجعة القانونية")}
              </span>
            </div>
            <span className="text-[12px] font-medium" style={{ color: "var(--ink-subtle)" }}>
              {t(locale, "Click any milestone dot on the chart to jump directly", "اضغط على أي نقطة في الرسم للانتقال المباشر")}
            </span>
          </div>
        </div>
      </section>

      {/* Renewal & Notice Cutoffs Table */}
      <section className="surface-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4">
          <div>
            <h3 className="text-sm font-semibold">
              {t(locale, "Upcoming Renewal Notice Deadlines", "مواعيد إشعار عدم التجديد")}
            </h3>
            <p className="mt-0.5 text-xs" style={{ color: "var(--ink-muted)" }}>
              {t(
                locale,
                "Urgent deadlines (within 45 days) are highlighted for immediate notice preparation.",
                "تُبرز العقود التي تتطلب إجراءً خلال 45 يوماً لتجهيز الإشعار قبل فوات المهلة."
              )}
            </p>
          </div>

          {/* Quick Filter Segmented Bar */}
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border p-1 text-xs"
            style={{ backgroundColor: "var(--ground)", borderColor: "var(--hairline)" }}
          >
            {(
              [
                { id: "all", en: "All", ar: "الكل", count: snap.items.length },
                { id: "actionable", en: "Action Needed", ar: "يتطلب إجراء", count: actionableCount },
                { id: "locked", en: "Auto-Renewed", ar: "دخل التجديد", count: lockedCount },
                { id: "unverified", en: "Needs Review", ar: "بانتظار التأكيد", count: unverifiedCount },
              ] as const
            ).map((tab) => {
              const active = tableFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`renewal-filter-${tab.id}`}
                  onClick={() => setTableFilter(tab.id)}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-[12px] font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? "var(--sheet)" : "transparent",
                    color: active ? "var(--ink)" : "var(--ink-muted)",
                    boxShadow: active ? "0 1px 2px rgba(15,23,42,0.06)" : "none",
                  }}
                >
                  <span>{t(locale, tab.en, tab.ar)}</span>
                  <span
                    dir="ltr"
                    className="font-mono-num rounded px-1 py-0.2 text-[11px]"
                    style={{
                      backgroundColor: active ? "var(--ground)" : "rgba(15,23,42,0.05)",
                      color: active ? "var(--ink)" : "var(--ink-subtle)",
                    }}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead style={{ backgroundColor: "var(--ground)", color: "var(--ink-muted)" }}>
              <tr className="border-b">
                <th className="px-6 py-3 text-start font-semibold">{t(locale, "Vendor / Contract", "المورّد / العقد")}</th>
                <th className="whitespace-nowrap px-4 py-3 text-start font-semibold">{t(locale, "Annual Spend", "القيمة السنوية")}</th>
                <th className="whitespace-nowrap px-4 py-3 text-start font-semibold">{t(locale, "Notice Cutoff", "آخر موعد للإشعار")}</th>
                <th className="whitespace-nowrap px-4 py-3 text-start font-semibold">{t(locale, "Status", "الحالة")}</th>
                <th className="whitespace-nowrap px-6 py-3 text-end font-semibold">{t(locale, "Actions", "الإجراءات")}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredItems.map((item) => {
                const full = contracts.find((c) => c.id === item.contractId)!;
                const isPrepared = Boolean(protectiveNoticesPrepared[item.contractId]);
                const alreadyPassedToday = item.daysUntilCutoffFromToday < 0;
                const isUrgentAction = !alreadyPassedToday && item.daysUntilCutoffFromToday <= 45;

                return (
                  <tr
                    key={item.contractId}
                    className="hover:bg-[var(--row-hover)]"
                    style={{
                      backgroundColor: alreadyPassedToday ? "rgba(15, 23, 42, 0.018)" : undefined,
                    }}
                  >
                    {/* Col 1: Vendor & Clean Contract Title (Zero internal IDs) */}
                    <td className="px-6 py-4 align-middle">
                      <div
                        className="font-semibold"
                        style={{ color: alreadyPassedToday ? "var(--ink-muted)" : "var(--ink)" }}
                      >
                        {t(locale, item.counterpartyEn, item.counterpartyAr)}
                      </div>
                      <div className="mt-0.5 text-[12px]" style={{ color: "var(--ink-muted)" }}>
                        {t(locale, item.titleEn, item.titleAr)}
                      </div>
                      {(item.hasArEnMismatch || item.cutoffHijri) && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {item.hasArEnMismatch && (
                            <span
                              className="inline-flex items-center whitespace-nowrap rounded px-1.5 py-0.5 text-[11.5px] font-semibold"
                              style={{ backgroundColor: "var(--risk-tint)", color: "var(--risk)" }}
                            >
                              {t(locale, "Arabic 90d governs (EN says 60d)", "العربي 90 يوماً (الإنجليزي 60)")}
                            </span>
                          )}
                          {item.cutoffHijri && (
                            <span
                              className="inline-flex items-center whitespace-nowrap rounded px-1.5 py-0.5 text-[11.5px] font-semibold"
                              style={{ backgroundColor: "var(--caution-tint)", color: "var(--caution)" }}
                            >
                              {t(
                                locale,
                                `Hijri calendar (${hijriDrift.naiveDriftDays}d earlier)`,
                                `تقويم هجري (أبكر بـ ${hijriDrift.naiveDriftDays} يوماً)`
                              )}
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Col 2: Annual Spend & Proper Arabic Grammar Escalation */}
                    <td className="whitespace-nowrap px-4 py-4 align-middle">
                      <div
                        className="font-semibold"
                        style={{ color: alreadyPassedToday ? "var(--ink-muted)" : "var(--ink)" }}
                      >
                        <SarAmount amount={item.annualSar} locale={locale} />
                      </div>
                      {item.autoRenewHikeSar > 0 && (
                        <div
                          className="mt-0.5 inline-flex items-center gap-1 whitespace-nowrap text-[12px]"
                          style={{ color: "var(--ink-subtle)" }}
                        >
                          <span>
                            {locale === "ar"
                              ? `+${item.autoRenewUpliftPct}% لـ ${formatArYears(item.autoRenewYears)} ·`
                              : `+${item.autoRenewUpliftPct}% × ${item.autoRenewYears}y ·`}
                          </span>
                          <SarAmount amount={item.autoRenewHikeSar} locale={locale} />
                        </div>
                      )}
                    </td>

                    {/* Col 3: Notice Cutoff Date */}
                    <td className="whitespace-nowrap px-4 py-4 align-middle">
                      <div
                        dir="ltr"
                        className="font-mono-num inline-block font-semibold"
                        style={{ color: alreadyPassedToday ? "var(--ink-muted)" : "var(--ink)" }}
                      >
                        {item.cutoffDate}
                      </div>
                      <div
                        className="font-mono-num mt-0.5 text-[12px]"
                        style={{
                          color: alreadyPassedToday
                            ? "var(--risk)"
                            : isUrgentAction
                            ? "var(--caution)"
                            : "var(--ink-muted)",
                        }}
                      >
                        {item.daysUntilCutoffFromToday >= 0
                          ? t(locale, `${item.daysUntilCutoffFromToday}d left`, `متبقي ${item.daysUntilCutoffFromToday} يوماً`)
                          : t(locale, `${Math.abs(item.daysUntilCutoffFromToday)}d ago`, `مضى ${Math.abs(item.daysUntilCutoffFromToday)} يوماً`)}
                      </div>
                    </td>

                    {/* Col 4: Status + Inline Verification Action (Zero Horizontal Wrapping) */}
                    <td className="whitespace-nowrap px-4 py-4 align-middle">
                      <div className="flex items-center gap-1.5 font-medium">
                        <span
                          className="inline-block h-2 w-2 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              item.statusAtScrubDate === "locked_in"
                                ? "var(--risk)"
                                : item.statusAtScrubDate === "urgent_window"
                                ? "var(--caution)"
                                : "var(--verified)",
                          }}
                        />
                        <span
                          style={{
                            color:
                              item.statusAtScrubDate === "locked_in"
                                ? "var(--risk)"
                                : item.statusAtScrubDate === "urgent_window"
                                ? "var(--caution)"
                                : "var(--ink)",
                          }}
                        >
                          {item.statusAtScrubDate === "locked_in"
                            ? t(locale, "Auto-Renewed", "دخل التجديد التلقائي")
                            : item.statusAtScrubDate === "urgent_window"
                            ? t(locale, "Urgent Window", "فترة حرجة")
                            : t(locale, "Open", "متاح للقرار")}
                        </span>
                      </div>
                      {item.verificationState === "needs_review" && (
                        <div className="mt-1 flex items-center gap-1.5 text-[12px]">
                          <span style={{ color: "var(--caution)" }}>
                            {t(locale, "Unverified", "بانتظار التأكيد")}
                          </span>
                          <span style={{ color: "var(--ink-subtle)" }}>·</span>
                          <button
                            type="button"
                            data-testid={`verify-row-${item.contractId}`}
                            onClick={() => verifyContract(item.contractId)}
                            className="font-semibold underline hover:opacity-80"
                            style={{ color: "var(--verified)" }}
                          >
                            {t(locale, "Confirm", "تأكيد")}
                          </button>
                        </div>
                      )}
                    </td>

                    {/* Col 5: Single Contextual Action + Clauses (Zero 3-Button Clutter, Zero Line Wrap) */}
                    <td className="whitespace-nowrap px-6 py-4 text-end align-middle">
                      <div className="inline-flex items-center justify-end gap-2">
                        {alreadyPassedToday ? (
                          <button
                            type="button"
                            data-testid={`notice-gate-${item.contractId}`}
                            onClick={() => setNoticeContractId(item.contractId)}
                            className="whitespace-nowrap rounded-md border px-3 py-1.5 text-[12px] font-medium hover:bg-[var(--ground)]"
                            style={{
                              borderColor: "var(--hairline-strong)",
                              color: "var(--ink-muted)",
                              backgroundColor: "#FFFFFF",
                            }}
                          >
                            {t(locale, "Exit Terms", "خيارات الإنهاء")}
                          </button>
                        ) : (
                          <button
                            type="button"
                            data-testid={`notice-gate-${item.contractId}`}
                            onClick={() => setNoticeContractId(item.contractId)}
                            className="whitespace-nowrap rounded-md border px-3 py-1.5 text-[12px] font-semibold transition-colors"
                            style={
                              isPrepared
                                ? {
                                    borderColor: "var(--verified)",
                                    backgroundColor: "var(--verified)",
                                    color: "#FFFFFF",
                                  }
                                : isUrgentAction
                                ? {
                                    borderColor: "var(--rail-bg)",
                                    backgroundColor: "var(--rail-bg)",
                                    color: "#FFFFFF",
                                  }
                                : {
                                    borderColor: "var(--hairline-strong)",
                                    backgroundColor: "#FFFFFF",
                                    color: "var(--ink)",
                                  }
                            }
                          >
                            {isPrepared
                              ? t(locale, "Notice Ready", "المسودة جاهزة")
                              : t(locale, "Prepare Notice", "تجهيز الإشعار")}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenClauseViewer(full, full.clauses[0]?.clauseNumber)}
                          className="whitespace-nowrap rounded-md px-2 py-1.5 text-[12px] font-medium hover:bg-[var(--ground)]"
                          style={{ color: "var(--ink-muted)" }}
                        >
                          {t(locale, "Clauses", "البنود")}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <NoticeReadinessDrawer
        contract={noticeContract}
        allContracts={contracts}
        links={links}
        locale={locale}
        alreadyPreparedAt={noticeContractId ? protectiveNoticesPrepared[noticeContractId] : undefined}
        onPrepareProtectiveNotice={prepareProtectiveNotice}
        onAssignDispatch={onCreateAction}
        onViewActions={onNavigateToActions}
        onClose={() => setNoticeContractId(null)}
      />
    </div>
  );
}
