"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { computeScrubberSnapshot } from "@/engines/timeScrubber";
import { computeHijriDrift, formatGregorianReadable, formatUmmAlQura } from "@/engines/dateCalendar";
import { Contract, TODAY_ISO } from "@/types/domain";
import { t } from "@/lib/i18n";
import { NoticeReadinessDrawer } from "./NoticeReadinessDrawer";
import type { ActionDraft } from "./CreateActionModal";
import { SarAmount } from "./SarCurrency";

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
  onNavigateToActions,
  onCreateAction,
  onOpenRescan,
}: Props) {
  const {
    locale,
    contracts,
    links,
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

  // When the headline scrolls away, a slim bar keeps the live numbers in view while the slider moves.
  const heroRef = useRef<HTMLElement>(null);
  const [heroOut, setHeroOut] = useState(false);
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHeroOut(!e.isIntersecting), { rootMargin: "-70px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const snap = computeScrubberSnapshot(contracts, scrubDayOffset, TODAY_ISO);
  const hijriDrift = computeHijriDrift("2024-07-07", "2027-06-05", "2027-02-08", "1448-09-01 AH");
  const excludedScans = contracts.filter((c) => c.verificationState === "excluded_scan");
  const noticeContract = noticeContractId ? contracts.find((c) => c.id === noticeContractId) ?? null : null;

  // ---- Notice windows: one row per contract whose notice cutoff falls in the next 180 days ----
  const DAYS = 180;
  const pct = (d: number) => `${(Math.max(0, Math.min(DAYS, d)) / DAYS) * 100}%`;
  const runway = snap.items
    .filter((i) => i.daysUntilCutoffFromToday >= 0 && i.daysUntilCutoffFromToday <= DAYS)
    .sort((x, y) => x.daysUntilCutoffFromToday - y.daysUntilCutoffFromToday);
  const renewedBeforeToday = snap.items.filter((i) => i.daysUntilCutoffFromToday < 0);
  const nextWindow = runway.find((i) => i.daysUntilCutoffFromToday > scrubDayOffset);
  const crossedNow = runway.filter((i) => i.daysUntilCutoffFromToday <= scrubDayOffset);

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
      {/* Sticky summary: zero height in the flow, so it takes no space until it shows */}
      <div className="sticky top-[68px] z-20 h-0" aria-hidden={!heroOut}>
        <div
          data-testid="renewals-sticky-summary"
          className="absolute inset-x-0 top-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border px-4 py-2.5 backdrop-blur transition-[opacity,transform] duration-200"
          style={{
            opacity: heroOut ? 1 : 0,
            transform: heroOut ? "none" : "translateY(-8px)",
            pointerEvents: heroOut ? "auto" : "none",
            backgroundColor: "rgba(255,255,255,0.94)",
            borderColor: "var(--hairline-strong)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <span className="text-base font-semibold" style={{ color: "var(--risk)" }}>
            <SarAmount amount={snap.lockedInSar} locale={locale} />
          </span>
          <span className="text-sm font-medium" style={{ color: "var(--ink)" }}>
            {t(
              locale,
              `renews on its own by ${formatGregorianReadable(snap.scrubDateIso, "en")}`,
              `تتجدد تلقائياً بحلول ${formatGregorianReadable(snap.scrubDateIso, "ar")}`
            )}
          </span>
          <span className="font-mono-num rounded-full px-2 py-0.5 text-xs font-semibold" style={{ backgroundColor: "#F0FDFA", color: "var(--teal)" }}>
            {locale === "ar" ? `+${snap.scrubDayOffset} يوماً` : `+${snap.scrubDayOffset} days`}
          </span>
          {snap.uncertaintyBandSar > 0 && (
            <span className="inline-flex items-center gap-1 text-sm" style={{ color: "var(--caution)" }}>
              +<SarAmount amount={snap.uncertaintyBandSar} locale={locale} />
              {t(locale, "unconfirmed", "غير مؤكدة")}
            </span>
          )}
          {nextWindow && (
            <span className="text-sm" style={{ color: "var(--ink-muted)" }}>
              {t(
                locale,
                `Next window: ${nextWindow.daysUntilCutoffFromToday - scrubDayOffset} days`,
                `أقرب مهلة: ${nextWindow.daysUntilCutoffFromToday - scrubDayOffset} يوماً`
              )}
            </span>
          )}
        </div>
      </div>

      {/* One sentence: what renews on its own if nobody acts, and when the next window closes */}
      <section ref={heroRef} className="lp-rise">
        <h2 className="today-h text-[clamp(1.7rem,3vw,2.6rem)]" style={{ color: "var(--ink)" }}>
          {scrubDayOffset > 0 && <span>{t(locale, "If nobody acts, ", "إن لم يتحرك أحد، ")}</span>}
          <span data-testid="scrubber-locked-sar" className="inline-block whitespace-nowrap" style={{ color: "var(--risk)" }}>
            <SarAmount amount={snap.lockedInSar} locale={locale} />
          </span>{" "}
          {t(
            locale,
            `${scrubDayOffset > 0 ? "renews" : "has renewed"} on its own by ${formatGregorianReadable(snap.scrubDateIso, "en")}`,
            `${scrubDayOffset > 0 ? "تتجدد" : "تجددت"} تلقائياً بحلول ${formatGregorianReadable(snap.scrubDateIso, "ar")}`
          )}
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-base" style={{ color: "var(--ink-muted)" }}>
          {snap.uncertaintyBandSar > 0 && (
            <span className="inline-flex flex-wrap items-center gap-1.5" data-testid="scrubber-uncertainty-sar" style={{ color: "var(--caution)" }}>
              <span>+</span>
              <SarAmount amount={snap.uncertaintyBandSar} locale={locale} />
              <span>{t(locale, "more if the unconfirmed contracts hold", "إضافية إن ثبتت العقود غير المؤكدة")}</span>
            </span>
          )}
          {nextWindow && (
            <span>
              {t(locale, "Next window closes in ", "أقرب مهلة تُغلق بعد ")}
              <span className="font-semibold" style={{ color: "var(--teal)" }}>
                {t(
                  locale,
                  `${nextWindow.daysUntilCutoffFromToday - scrubDayOffset} days`,
                  `${nextWindow.daysUntilCutoffFromToday - scrubDayOffset} يوماً`
                )}
              </span>
              {t(locale, `: ${nextWindow.counterpartyEn}`, `: ${nextWindow.counterpartyAr}`)}
            </span>
          )}
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" style={{ color: "var(--ink-subtle)" }}>
          <span>{t(locale, "Active portfolio", "إجمالي العقود النشطة")}</span>
          <span className="font-semibold" style={{ color: "var(--ink)" }}>
            <SarAmount amount={snap.readablePortfolioSar} locale={locale} />
          </span>
          <span>
            · {snap.readableCount}/{snap.totalCount} {t(locale, "contracts readable", "عقود مقروءة")} · {snap.verifiedCount}{" "}
            {t(locale, "confirmed", "مؤكدة")}
          </span>
          {excludedScans.length > 0 && (
            <button
              type="button"
              data-testid="kpi-excluded-scans-btn"
              onClick={() => onOpenRescan(excludedScans[0])}
              className="inline-flex items-center gap-1 font-medium hover:underline"
              style={{ color: "var(--risk)" }}
            >
              · {t(locale, `${excludedScans.length} unreadable scan,`, `${excludedScans.length} ملف غير مقروء بقيمة`)}
              <SarAmount amount={snap.excludedMaterialitySar} locale={locale} />
              {t(locale, "· request a clean copy", "· اطلب نسخة واضحة")}
            </button>
          )}
        </p>
      </section>

      {/* Notice windows: each contract is a row; teal = time to act, red = renews on its own */}
      <section className="surface-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4">
          <div>
            <h3 className="text-base font-semibold" style={{ color: "var(--ink)" }}>
              {t(locale, "Notice windows, next 180 days", "مهل الإشعار خلال 180 يوماً")}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs" style={{ color: "var(--ink-muted)" }}>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-5 rounded-sm" style={{ backgroundColor: "rgba(15,118,110,0.22)" }} />
                {t(locale, "Time to send notice", "وقت متاح لإرسال الإشعار")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-5 rounded-sm" style={{ backgroundColor: "rgba(200,30,30,0.14)" }} />
                {t(locale, "Renews on its own", "يتجدد تلقائياً")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-full border-2 border-white" style={{ backgroundColor: "var(--ink)", boxShadow: "0 0 0 1px var(--hairline-strong)" }} />
                {t(locale, "Notice deadline", "آخر موعد للإشعار")}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {presetMilestones.map((p) => {
              const on = scrubDayOffset === p.day;
              return (
                <button
                  key={p.day}
                  type="button"
                  data-testid={`scrub-preset-${p.day}`}
                  onClick={() => setScrubDayOffset(p.day)}
                  aria-pressed={on}
                  className="font-mono-num whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
                  style={{
                    borderColor: on ? "var(--teal)" : "var(--hairline-strong)",
                    backgroundColor: on ? "var(--teal)" : "#FFFFFF",
                    color: on ? "#FFFFFF" : "var(--ink)",
                  }}
                >
                  {t(locale, p.en, p.ar)}
                </button>
              );
            })}
          </div>
        </div>

        {/* The day you are looking at, in both calendars */}
        <div
          data-testid="dual-calendar-readout"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b px-6 py-3 text-sm"
          style={{ backgroundColor: "var(--ground)" }}
        >
          <span className="inline-flex items-center gap-2 font-semibold" style={{ color: "var(--ink)" }}>
            <Calendar size={15} strokeWidth={1.7} style={{ color: "var(--teal)" }} />
            {formatGregorianReadable(snap.scrubDateIso, locale)}
          </span>
          <span style={{ color: "var(--ink-muted)" }}>{formatUmmAlQura(snap.scrubDateIso, locale)}</span>
          <span className="font-mono-num rounded-full px-2 py-0.5 text-xs font-semibold" style={{ backgroundColor: "#F0FDFA", color: "var(--teal)" }}>
            {locale === "ar" ? `+${snap.scrubDayOffset} يوماً` : `+${snap.scrubDayOffset} days`}
          </span>
          {crossedNow.length > 0 && scrubDayOffset > 0 && (
            <span className="text-sm" style={{ color: "var(--risk)" }}>
              {t(
                locale,
                `${crossedNow.length} ${crossedNow.length === 1 ? "window has" : "windows have"} closed by this day`,
                `${crossedNow.length === 1 ? "أُغلقت مهلة واحدة" : `أُغلقت ${crossedNow.length} مهل`} بحلول هذا اليوم`
              )}
            </span>
          )}
        </div>

        <div className="px-6 pb-5 pt-3">
          {/* month axis, aligned with the tracks */}
          <div className="hidden gap-4 sm:grid sm:grid-cols-[minmax(0,14rem)_1fr_8.5rem]">
            <span />
            <div className="relative h-5">
              {dualMonthTicks.map((mt) => (
                <span
                  key={mt.day}
                  className="absolute -translate-x-1/2 whitespace-nowrap text-[11px] rtl:translate-x-1/2"
                  style={{ insetInlineStart: pct(mt.day), color: "var(--ink-subtle)" }}
                >
                  {t(locale, mt.en, mt.ar)}
                </span>
              ))}
            </div>
            <span />
          </div>

          <ol className="divide-y" aria-label={t(locale, "Contracts by notice deadline", "العقود حسب آخر موعد للإشعار")}>
            {runway.map((item) => {
              const day = item.daysUntilCutoffFromToday;
              const closed = day <= scrubDayOffset;
              const unconfirmed = item.verificationState === "needs_review";
              return (
                <li key={item.contractId} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[minmax(0,14rem)_1fr_8.5rem]">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold" style={{ color: closed ? "var(--ink-muted)" : "var(--ink)" }}>
                      {t(locale, item.counterpartyEn, item.counterpartyAr)}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs" style={{ color: "var(--ink-subtle)" }}>
                      <span dir="ltr" className="font-mono-num">{formatGregorianReadable(item.cutoffDate, locale)}</span>
                      {item.hasArEnMismatch && (
                        <span className="font-semibold" style={{ color: "var(--risk)" }}>
                          · {t(locale, "Arabic date is earlier", "الموعد العربي أبكر")}
                        </span>
                      )}
                      {item.cutoffHijri && <span style={{ color: "var(--caution)" }}>· {t(locale, "Hijri date", "تاريخ هجري")}</span>}
                      {unconfirmed && <span>· {t(locale, "unconfirmed", "غير مؤكد")}</span>}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setScrubDayOffset(day)}
                    aria-label={t(locale, `Jump to ${item.counterpartyEn}'s deadline`, `الانتقال إلى موعد ${item.counterpartyAr}`)}
                    className="group relative order-last col-span-2 h-8 w-full sm:order-none sm:col-span-1"
                  >
                    <span
                      className="absolute inset-y-1.5 start-0 rounded-s-md transition-colors"
                      style={{ width: pct(day), backgroundColor: closed ? "rgba(200,30,30,0.10)" : "rgba(15,118,110,0.18)" }}
                    />
                    <span
                      className="absolute inset-y-1.5 end-0 rounded-e-md"
                      style={{
                        width: pct(DAYS - day),
                        backgroundColor: "rgba(200,30,30,0.12)",
                        backgroundImage: unconfirmed
                          ? "repeating-linear-gradient(-45deg, transparent 0 5px, rgba(255,255,255,0.7) 5px 8px)"
                          : undefined,
                      }}
                    />
                    <span
                      className="absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-white transition-transform group-hover:scale-125"
                      style={{
                        insetInlineStart: `calc(${pct(day)} - 7px)`,
                        backgroundColor: closed ? "var(--risk)" : "var(--ink)",
                        boxShadow: "0 0 0 1px rgba(15,23,42,0.18)",
                      }}
                    />
                    {/* the day you are looking at */}
                    <span
                      className="pointer-events-none absolute -inset-y-1.5 w-0.5 rounded-full"
                      style={{ insetInlineStart: pct(scrubDayOffset), backgroundColor: "var(--ink)" }}
                    />
                  </button>

                  <div className="text-end">
                    <div className="text-sm font-semibold" style={{ color: closed ? "var(--risk)" : "var(--ink)" }}>
                      <SarAmount amount={item.annualSar} locale={locale} />
                    </div>
                    <div className="text-xs" style={{ color: closed ? "var(--risk)" : "var(--teal)" }}>
                      {closed
                        ? t(locale, "renews on its own", "يتجدد تلقائياً")
                        : t(locale, `${day - scrubDayOffset} days to act`, `متبقٍ ${day - scrubDayOffset} يوماً`)}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* the slider sits under the tracks, so it lines up with the days */}
          <div className="mt-3 grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(0,14rem)_1fr_8.5rem] sm:gap-4">
            <span className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
              {t(locale, "Move through time", "تحرّك عبر الزمن")}
            </span>
            <input
              type="range"
              dir={locale === "ar" ? "rtl" : "ltr"}
              min={0}
              max={DAYS}
              value={scrubDayOffset}
              data-testid="time-scrubber-slider"
              aria-label={t(locale, "Day to look at", "اليوم المعروض")}
              onChange={(e) => setScrubDayOffset(Number(e.target.value))}
              className="elite-scrubber w-full"
            />
            <span />
          </div>

          {renewedBeforeToday.length > 0 && (
            <p className="mt-4 border-t pt-3 text-xs" style={{ color: "var(--ink-subtle)" }}>
              {t(
                locale,
                `Already renewed before today: ${renewedBeforeToday.map((i) => i.counterpartyEn).join(", ")}.`,
                `تجددت قبل اليوم: ${renewedBeforeToday.map((i) => i.counterpartyAr).join("، ")}.`
              )}
            </p>
          )}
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
