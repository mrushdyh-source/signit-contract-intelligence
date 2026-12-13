"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, CornerDownLeft, Download, FileText } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { computeScrubberSnapshot } from "@/engines/timeScrubber";
import { computeOutageStressTest } from "@/engines/slaCredit";
import { evaluateNoticeReadiness } from "@/engines/noticeReadiness";
import { PERSONAS, formatSar, t } from "@/lib/i18n";
import { formatClauseRef } from "@/lib/formatters";
import { Contract, FilterChip, PersonaId, TODAY_HIJRI, TODAY_HIJRI_AR, TODAY_ISO } from "@/types/domain";
import type { ActiveTab, HandoverSubTab } from "./WorkspaceShell";
import type { RenewalTableFilter } from "./PortfolioTimeView";
import { RichRiyalText, SarAmount } from "./SarCurrency";
import { NoticeReadinessDrawer } from "./NoticeReadinessDrawer";
import type { ActionDraft } from "./CreateActionModal";

interface Props {
  onNavigate: (
    tab: ActiveTab,
    subTab?: HandoverSubTab,
    opts?: { portfolioFilter?: RenewalTableFilter; scrubDayOffset?: number }
  ) => void;
  onOpenClauseViewer: (contract: Contract, clauseNumber?: string) => void;
  onOpenImport: () => void;
  onOpenRescan: (contract: Contract) => void;
  onCreateAction?: (draft: ActionDraft) => void;
  onOpenClauseSearch: (opts?: { query?: string; chips?: FilterChip[]; runAi?: boolean }) => void;
}

type L = { en: string; ar: string };
interface Btn extends L {
  onClick: () => void;
  testId?: string;
}
/** One clause shown as proof: the exact words that make the decision necessary are marked. */
interface Evidence {
  contract: Contract;
  clauseId: string;
  side: L;
  marks: L[];
}
interface Decision {
  id: string;
  title: L;
  why: ReactNode;
  money?: number;
  moneyLabel?: L;
  due?: L;
  done: boolean;
  doneText: L;
  evidence: Evidence[];
  noEvidence?: L;
  primary: Btn;
  secondary?: Btn;
  /** Notes handed over from another role's decision. */
  from?: { who?: PersonaId; text: L }[];
  /** Fields the AI read from a contract, shown instead of clauses. */
  fields?: { label: L; value: ReactNode; flag?: boolean }[];
  fieldsContract?: Contract;
  /** Keep this decision selected after its button (for one-at-a-time work). */
  stay?: boolean;
}

/** Wraps every marked phrase in <mark>; phrases that are not in the text are skipped. */
function Marked({ text, marks }: { text: string; marks: string[] }) {
  const found = marks.filter((m) => m && text.includes(m));
  if (!found.length) return <>{text}</>;
  const re = new RegExp(`(${found.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return (
    <>
      {text.split(re).map((part, i) =>
        found.includes(part) ? (
          <mark key={i} className="rounded-[3px] px-0.5" style={{ backgroundColor: "rgba(245, 158, 11, 0.28)", color: "inherit" }}>
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function arCount(n: number, one: string, two: string, many: string) {
  return n === 1 ? one : n === 2 ? two : `${n} ${many}`;
}

export function OverviewView({ onNavigate, onOpenClauseViewer, onOpenRescan, onCreateAction, onOpenClauseSearch }: Props) {
  const {
    locale,
    activePersona,
    contracts,
    links,
    majedTasks,
    ambiguousReading,
    selectedOutageHours,
    protectiveNoticesPrepared,
    decideLink,
    selectReading,
    prepareProtectiveNotice,
    verifyContract,
    todayDone,
    markTodayDone,
  } = useAppStore();

  const [noticeContractId, setNoticeContractId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // The headline stays pinned under the header while scrolling (same as Renewals), compact once pinned.
  const markerRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = markerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), { rootMargin: "-70px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ar = locale === "ar";
  const persona = PERSONAS[activePersona ?? "noura"];
  const snap0 = computeScrubberSnapshot(contracts, 0, TODAY_ISO);
  const snap45 = computeScrubberSnapshot(contracts, 45, TODAY_ISO);
  const stress = computeOutageStressTest(contracts, links, ambiguousReading, selectedOutageHours, "CNT-01");

  const wadi = contracts.find((c) => c.id === "CNT-01")!;
  const bank = contracts.find((c) => c.id === "CNT-02")!;
  const scan = contracts.find((c) => c.id === "CNT-08");
  const bankLink = links.find((l) => l.id === "LNK-01");
  const noticeContract = noticeContractId ? contracts.find((c) => c.id === noticeContractId) ?? null : null;
  const wadiNotice = evaluateNoticeReadiness(wadi, contracts, links);
  const nextReview = contracts.find((c) => c.verificationState === "needs_review");
  const mismatchCount = contracts.filter((c) => c.clauses.some((cl) => cl.hasArEnMismatch)).length;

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
    const url = URL.createObjectURL(new Blob([lines], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "sawari-board-coverage-2026-12-10.txt";
    a.click();
    URL.revokeObjectURL(url);
    markTodayDone("board");
  }

  const openMismatchSearch = () =>
    onOpenClauseSearch({
      query: t(locale, "Show contracts with Arabic vs English clause conflicts", "اعرض العقود ذات الاختلاف بين النص العربي والإنجليزي"),
      chips: [{ id: "deep-mismatch", field: "hasArEnMismatch", operator: "eq", value: true, source: "preset" }],
    });

  const noticeEvidence = (side: L): Evidence => ({
    contract: wadi,
    clauseId: "CNT-01-CL-14.1",
    side,
    marks: [
      { en: "sixty (60) days", ar: "تسعين (90) يوماً" },
      { en: "registered mail", ar: "البريد المسجل" },
    ],
  });

  // ---------- The decisions each role is asked to make today ----------
  const byPersona: Record<string, Decision[]> = {
    noura: [
      {
        id: "link",
        title: { en: "Confirm that WadiGrid backs Masraf Al-Rimal", ar: "اعتماد ارتباط مصرف الرمال بوادي جريد" },
        why: t(
          locale,
          "The bank is promised KSA-only data and a 4-hour incident notice. WadiGrid backs a Bahrain copy and 48 hours.",
          "وُعد المصرف ببيانات داخل المملكة فقط وإبلاغ خلال 4 ساعات، بينما يضمن وادي جريد نسخة في البحرين وإبلاغاً خلال 48 ساعة."
        ),
        money: bank.annualSar,
        moneyLabel: { en: "customer revenue / yr", ar: "إيراد العميل سنوياً" },
        done: bankLink?.status !== "pending",
        doneText: { en: "Link confirmed. The gaps are now tracked in Dependencies & Risk.", ar: "تم اعتماد الارتباط، والفجوات الآن في صفحة الارتباطات والمخاطر." },
        evidence: [
          {
            contract: bank,
            clauseId: "CNT-02-CL-12.1",
            side: { en: "What you promised the bank", ar: "ما وعدتم به المصرف" },
            marks: [
              { en: "strictly within the Kingdom of Saudi Arabia", ar: "داخل المملكة العربية السعودية فقط" },
              { en: "4 hours", ar: "4 ساعات" },
            ],
          },
          {
            contract: wadi,
            clauseId: "CNT-01-CL-9.3",
            side: { en: "What WadiGrid backs", ar: "ما يضمنه وادي جريد" },
            marks: [
              { en: "Manama (Kingdom of Bahrain)", ar: "المنامة (مملكة البحرين)" },
              { en: "48 hours", ar: "ثمانٍ وأربعين (48) ساعة" },
            ],
          },
        ],
        primary: {
          en: "Confirm link",
          ar: "اعتماد الارتباط",
          onClick: () => {
            decideLink("LNK-01", "confirmed");
            markTodayDone("link");
          },
        },
        secondary: { en: "See every gap", ar: "عرض كل الفجوات", onClick: () => onNavigate("handover", "dependencies") },
      },
      {
        id: "mismatch",
        title: { en: "Use the Arabic notice date: 20 Jan 2027", ar: "اعتماد موعد الإشعار وفق النص العربي: 20 يناير 2027" },
        why: t(
          locale,
          "Arabic says 90 days, English says 60. Arabic governs (Clause 18.2), so the window closes 30 days before the spreadsheet says.",
          "النص العربي يذكر 90 يوماً والإنجليزي 60 يوماً. العربي هو الحاكم (البند 18.2)، فتُغلق المهلة قبل موعد الجدول بثلاثين يوماً."
        ),
        money: wadiNotice.honestSavings.totalHikeAvoidedSar,
        moneyLabel: { en: "price rise avoidable", ar: "زيادة يمكن تجنّبها" },
        due: { en: "41 days left", ar: "متبقٍ 41 يوماً" },
        done: !!todayDone.mismatch,
        doneText: { en: "Arabic date accepted for WadiGrid.", ar: "تم اعتماد الموعد العربي لعقد وادي جريد." },
        evidence: [noticeEvidence({ en: "WadiGrid, the same clause in both languages", ar: "وادي جريد، البند نفسه باللغتين" })],
        primary: { en: "Accept Arabic date", ar: "اعتماد الموعد العربي", onClick: () => markTodayDone("mismatch") },
        secondary: {
          en: `All ${mismatchCount} conflicts`,
          ar: `كل الاختلافات (${mismatchCount})`,
          onClick: openMismatchSearch,
          testId: "kpi-noura-mismatch",
        },
      },
      {
        id: "reading",
        title: { en: "Decide who carries the 9-hour outage", ar: "حسم المسؤولية عن انقطاع 9 ساعات" },
        why: t(
          locale,
          "WadiGrid calls its power contractor a third party. Sawari reads it as WadiGrid's own subcontractor.",
          "يعتبر وادي جريد مقاول الطاقة طرفاً خارجياً، بينما ترى سواري أنه مقاول باطن يتحمّل المورّد مسؤوليته."
        ),
        money: stress.upstreamMaxCreditSar,
        moneyLabel: { en: "recoverable at most", ar: "أقصى مبلغ قابل للاسترداد" },
        done: ambiguousReading.selectedReading !== "undecided",
        doneText:
          ambiguousReading.selectedReading === "A"
            ? { en: "Position set: the vendor's reading. Nothing to recover.", ar: "تم الحسم: تفسير المورّد، ولا استرداد." }
            : { en: "Position set: WadiGrid answers for its subcontractors.", ar: "تم الحسم: وادي جريد مسؤول عن مقاولي الباطن." },
        evidence: [
          {
            contract: wadi,
            clauseId: "CNT-01-CL-11.4",
            side: { en: "The clause both sides read differently", ar: "البند الذي يفسّره كل طرف بشكل مختلف" },
            marks: [{ en: "failures of third-party service providers", ar: "تعطل مزودي الخدمات الخارجيين" }],
          },
        ],
        primary: {
          en: "Take Sawari's reading",
          ar: "اعتماد تفسير سواري",
          onClick: () => {
            selectReading("B", "Subcontractors retained by WadiGrid sit inside its performance sphere (CTL Art. 125).");
            markTodayDone("reading");
          },
        },
        secondary: {
          en: "Accept vendor's reading",
          ar: "قبول تفسير المورّد",
          onClick: () => {
            selectReading("A", "Upstream contractor accepted as an excused third-party failure.");
            markTodayDone("reading");
          },
        },
      },
      {
        id: "review",
        title: nextReview
          ? {
              en: `Confirm what the AI read: ${nextReview.counterparty.en}`,
              ar: `تأكيد ما قرأه الذكاء الاصطناعي: ${nextReview.counterparty.ar}`,
            }
          : { en: "Confirm the AI-read data", ar: "تأكيد البيانات المستخرجة" },
        why: t(
          locale,
          `${snap0.needsReviewCount} left. Until Legal confirms them, their amounts stay out of the CFO's verified totals.`,
          `متبقٍ ${arCount(snap0.needsReviewCount, "عقد واحد", "عقدان", "عقود")}. إلى أن تؤكدها الإدارة القانونية تبقى مبالغها خارج الأرقام المؤكدة لدى المدير المالي.`
        ),
        money: nextReview?.annualSar,
        moneyLabel: { en: "a year", ar: "سنوياً" },
        done: !nextReview,
        doneText: { en: "Every readable contract is confirmed.", ar: "كل العقود المقروءة مؤكدة." },
        evidence: [],
        fieldsContract: nextReview,
        fields: nextReview
          ? [
              { label: { en: "Counterparty", ar: "الطرف المتعاقد" }, value: t(locale, nextReview.counterparty.en, nextReview.counterparty.ar) },
              { label: { en: "Agreement", ar: "العقد" }, value: t(locale, nextReview.title.en, nextReview.title.ar) },
              { label: { en: "Annual value", ar: "القيمة السنوية" }, value: <SarAmount amount={nextReview.annualSar} locale={locale} /> },
              {
                label: { en: "Notice cutoff", ar: "آخر موعد للإشعار" },
                value: (
                  <span dir="ltr" className="font-mono-num">
                    {nextReview.noticeCutoffDate ?? "—"}
                    {nextReview.noticeCutoffHijri ? ` · ${nextReview.noticeCutoffHijri}` : ""}
                  </span>
                ),
              },
              {
                label: { en: "Governing text", ar: "النص الحاكم" },
                value: `${nextReview.governingLang === "ar" ? t(locale, "Arabic", "العربي") : t(locale, "English", "الإنجليزي")} · ${formatClauseRef(nextReview.precedenceClause, locale)}`,
              },
              {
                label: { en: "Data location", ar: "موقع البيانات" },
                value:
                  nextReview.dataResidency === "outside_ksa"
                    ? t(locale, "Outside KSA", "خارج المملكة")
                    : nextReview.dataResidency === "ksa_only"
                    ? t(locale, "KSA only", "داخل المملكة فقط")
                    : t(locale, "Not applicable", "لا ينطبق"),
                flag: nextReview.dataResidency === "outside_ksa",
              },
            ]
          : undefined,
        stay: true,
        primary: {
          en: "Confirm data",
          ar: "تأكيد البيانات",
          onClick: () => nextReview && verifyContract(nextReview.id),
        },
        secondary: { en: "Review queue", ar: "قائمة المراجعة", onClick: () => onNavigate("handover", "triage") },
      },
    ],
    khalid: [
      {
        id: "notice",
        title: { en: "Send WadiGrid a protective non-renewal notice", ar: "إرسال إشعار عدم تجديد احترازي لوادي جريد" },
        why: t(
          locale,
          "Without it the contract renews for 3 years at +7%. The Arabic text needs registered mail before 20 Jan 2027.",
          "دون الإشعار يتجدد العقد 3 سنوات بزيادة 7%. النص العربي يشترط البريد المسجل قبل 20 يناير 2027."
        ),
        money: wadiNotice.honestSavings.totalHikeAvoidedSar,
        moneyLabel: { en: "price rise avoided", ar: "زيادة يتم تجنّبها" },
        due: { en: "41 days left", ar: "متبقٍ 41 يوماً" },
        done: !!protectiveNoticesPrepared["CNT-01"],
        doneText: { en: "Notice pack ready to send.", ar: "حزمة الإشعار جاهزة للإرسال." },
        from: todayDone.mismatch
          ? [
              {
                who: todayDone.mismatch,
                text: {
                  en: "Arabic date confirmed: 20 Jan 2027. The notice must reach WadiGrid before then.",
                  ar: "تم اعتماد الموعد العربي: 20 يناير 2027. يجب أن يصل الإشعار إلى وادي جريد قبله.",
                },
              },
            ]
          : undefined,
        evidence: [noticeEvidence({ en: "WadiGrid renewal clause, both languages", ar: "بند التجديد في عقد وادي جريد باللغتين" })],
        primary: { en: "Prepare notice", ar: "تجهيز الإشعار", onClick: () => setNoticeContractId("CNT-01") },
        secondary: { en: "Renewal timeline", ar: "مواعيد التجديد", onClick: () => onNavigate("portfolio") },
      },
      {
        id: "nitaqat",
        title: { en: "Al-Diriyah: collect Nitaqat and CR confirmation", ar: "الدرعية: تحصيل شهادة نطاقات وتأكيد السجل التجاري" },
        why: t(
          locale,
          "Masraf Al-Rimal requires both every quarter for branch subcontractors. Due 28 Dec 2026.",
          "يشترط مصرف الرمال الشهادتين كل ربع سنة لمقاولي الباطن في الفروع. الموعد 28 ديسمبر 2026."
        ),
        due: { en: "18 days left", ar: "متبقٍ 18 يوماً" },
        done: majedTasks.some((m) => m.contractId === "CNT-02" && m.clauseNumber === "Clause 16.3"),
        doneText: { en: "Assigned. Follow it in Actions & Follow-ups.", ar: "تم الإسناد، وتتابعه من صفحة المهام والمتابعة." },
        evidence: [
          {
            contract: bank,
            clauseId: "CNT-02-CL-16.3",
            side: { en: "What the bank requires", ar: "ما يشترطه المصرف" },
            marks: [
              { en: "3-month Nitaqat", ar: "نطاقات — صلاحية 3 أشهر" },
              { en: "Annual CR electronic confirmations", ar: "التأكيد السنوي الإلكتروني للسجل التجاري" },
            ],
          },
        ],
        primary: {
          en: "Assign an owner",
          ar: "إسناد لمسؤول",
          onClick: () =>
            onCreateAction?.({
              contractId: "CNT-02",
              clauseNumber: "Clause 16.3",
              kind: "custom_action",
              titleEn: "Collect Al-Diriyah Nitaqat certificate and Annual CR confirmation",
              titleAr: "تحصيل شهادة نطاقات وتأكيد السجل التجاري من مؤسسة الدرعية",
              bodyEn: "Required quarterly under Masraf Al-Rimal Clause 16.3. Due 28 Dec 2026.",
              bodyAr: "التزام ربع سنوي بموجب البند 16.3 في عقد مصرف الرمال. الموعد 28 ديسمبر 2026.",
              dueDate: "2026-12-28",
            }),
        },
      },
      ...(scan
        ? [
            {
              id: "scan",
              title: {
                en: `Get a readable copy of the ${scan.counterparty.en} contract`,
                ar: `طلب نسخة واضحة من عقد ${scan.counterparty.ar}`,
              },
              why: t(
                locale,
                `The scan is ${Math.round((scan.ocrConfidence ?? 0.34) * 100)}% readable, so its value is kept out of every total.`,
                `المسح مقروء بنسبة ${Math.round((scan.ocrConfidence ?? 0.34) * 100)}% فقط، لذلك تبقى قيمته خارج كل المجاميع.`
              ),
              money: scan.excludedMaterialitySar,
              moneyLabel: { en: "outside the totals", ar: "خارج المجاميع" },
              done: !!scan.reScanRequested || scan.verificationState === "verified",
              doneText:
                scan.verificationState === "verified"
                  ? { en: "Clean copy in. Its value now counts.", ar: "وصلت النسخة الواضحة وأصبحت قيمتها محسوبة." }
                  : { en: "Request sent. Waiting for the reply.", ar: "تم إرسال الطلب، بانتظار الرد." },
              evidence: [],
              noEvidence: {
                en: "Nothing to quote: the scan cannot be read. That is why it is on this list.",
                ar: "لا يوجد نص للاقتباس: المسح غير مقروء، ولهذا هو في هذه القائمة.",
              },
              primary: { en: "Request a clean copy", ar: "طلب نسخة واضحة", onClick: () => onOpenRescan(scan) },
            } as Decision,
          ]
        : []),
    ],
    faisal: [
      {
        id: "renewals",
        title: { en: "Auto-renewals in the next 45 days", ar: "تجديدات تلقائية خلال 45 يوماً" },
        why:
          snap0.uncertaintyBandSar > 0 ? (
            <span className="inline-flex flex-wrap items-center gap-1">
              <span>{t(locale, "Plus", "إضافة إلى")}</span>
              <SarAmount amount={snap0.uncertaintyBandSar} locale={locale} />
              <span>{t(locale, "that Legal has not confirmed yet.", "لم تؤكدها الإدارة القانونية بعد.")}</span>
            </span>
          ) : (
            t(locale, "Legal has confirmed every amount behind this figure.", "أكدت الإدارة القانونية كل المبالغ وراء هذا الرقم.")
          ),
        money: snap45.lockedInSar,
        moneyLabel: { en: "locks in", ar: "تُلزم الشركة" },
        due: { en: "45 days", ar: "45 يوماً" },
        done: !!todayDone.renewals,
        doneText: { en: "Reviewed. It stays on your watch list.", ar: "تمت المراجعة، ويبقى المبلغ في قائمة المتابعة." },
        from: protectiveNoticesPrepared["CNT-01"]
          ? [
              {
                text: {
                  en: "WadiGrid non-renewal notice is prepared, so its 3-year +7% renewal can be stopped in time.",
                  ar: "تم تجهيز إشعار عدم التجديد لوادي جريد، فيمكن إيقاف تجديده 3 سنوات بزيادة 7% في الوقت المناسب.",
                },
              },
            ]
          : undefined,
        evidence: [
          {
            contract: wadi,
            clauseId: "CNT-01-CL-14.1",
            side: { en: "Why it renews on its own: WadiGrid", ar: "لماذا يتجدد تلقائياً: وادي جريد" },
            marks: [
              { en: "automatically renews for three (3) years at a 7% uplift", ar: "يتجدد العقد تلقائياً لمدة ثلاث (3) سنوات إضافية بزيادة سنوية قدرها 7%" },
            ],
          },
        ],
        primary: { en: "Mark as reviewed", ar: "تمت المراجعة", onClick: () => markTodayDone("renewals") },
        secondary: { en: "Open the timeline", ar: "فتح الجدول الزمني", onClick: () => onNavigate("portfolio", undefined, { scrubDayOffset: 45 }) },
      },
      {
        id: "outage",
        title: { en: "WadiGrid outage: what we owe and what we recover", ar: "انقطاع وادي جريد: ما ندفعه وما نسترده" },
        why: <RichRiyalText text={t(locale, stress.cfoRecoveryStatusLabel.en, stress.cfoRecoveryStatusLabel.ar)} />,
        money: stress.confirmedDownstreamSar,
        moneyLabel: { en: "owed to customers", ar: "مستحق للعملاء" },
        done: !!todayDone.outage,
        doneText: { en: "Reviewed. The credit claim stays with IT Operations.", ar: "تمت المراجعة، ومطالبة التعويض لدى فريق العمليات." },
        from: [
          ...(bankLink?.status === "confirmed"
            ? [
                {
                  who: todayDone.link,
                  text: {
                    en: "Masraf Al-Rimal link confirmed, so the bank's outage claim now counts here.",
                    ar: "تم اعتماد ارتباط مصرف الرمال، فأصبحت مطالبة المصرف عن الانقطاع محسوبة هنا.",
                  },
                },
              ]
            : []),
          ...(ambiguousReading.selectedReading !== "undecided"
            ? [
                {
                  who: todayDone.reading,
                  text:
                    ambiguousReading.selectedReading === "B"
                      ? { en: "Clause 11.4 decided: WadiGrid answers for its subcontractors.", ar: "تم حسم البند 11.4: وادي جريد مسؤول عن مقاولي الباطن." }
                      : { en: "Clause 11.4 decided: the vendor's reading, nothing to recover.", ar: "تم حسم البند 11.4: تفسير المورّد، ولا استرداد." },
                },
              ]
            : []),
        ],
        evidence: [
          {
            contract: wadi,
            clauseId: "CNT-01-CL-8.1",
            side: { en: "How we claim from WadiGrid", ar: "كيف نطالب وادي جريد" },
            marks: [{ en: "within 30 days", ar: "خلال ثلاثين (30) يوماً" }],
          },
        ],
        primary: { en: "Mark as reviewed", ar: "تمت المراجعة", onClick: () => markTodayDone("outage") },
        secondary: { en: "See the impact", ar: "عرض الأثر", onClick: () => onNavigate("handover", "outage") },
      },
      {
        id: "board",
        title: { en: "Board coverage report", ar: "تقرير تغطية العقود لمجلس الإدارة" },
        why: t(
          locale,
          `${snap0.readableCount} of ${snap0.totalCount} contracts are readable. The unreadable scan is disclosed, not counted.`,
          `${snap0.readableCount} من ${snap0.totalCount} عقود مقروءة. المسح غير المقروء مُفصح عنه وغير محسوب.`
        ),
        money: snap0.readablePortfolioSar,
        moneyLabel: { en: "covered", ar: "مغطى" },
        done: !!todayDone.board,
        doneText: { en: "Report exported.", ar: "تم تصدير التقرير." },
        evidence: [],
        noEvidence: {
          en: "The report lists every contract with its status and cutoff date. Amounts are contractual, not reconciled to the ledger.",
          ar: "يسرد التقرير كل عقد وحالته وآخر موعد للإشعار. المبالغ تعاقدية وغير مطابقة مع النظام المحاسبي.",
        },
        primary: { en: "Export report", ar: "تصدير التقرير", onClick: handleBoardExport, testId: "cfo-dashboard-export-btn" },
      },
    ],
  };

  const decisions = byPersona[persona.id] ?? [];
  const ordered = [...decisions.filter((d) => !d.done), ...decisions.filter((d) => d.done)];
  const open = decisions.filter((d) => !d.done);
  const doneCount = decisions.length - open.length;
  const selected = ordered.find((d) => d.id === selectedId) ?? ordered[0];
  const biggest = open.reduce<Decision | undefined>((b, d) => ((d.money ?? 0) > (b?.money ?? 0) ? d : b), undefined);

  const headline: ReactNode =
    open.length === 0 ? (
      t(locale, "Nothing needs you today.", "لا شيء ينتظرك اليوم.")
    ) : persona.id === "faisal" ? (
      <>
        <span style={{ color: "var(--teal)" }}>
          <SarAmount amount={snap45.lockedInSar} locale={locale} />
        </span>{" "}
        {t(locale, "renews on its own in 45 days", "تتجدد تلقائياً خلال 45 يوماً")}
      </>
    ) : persona.id === "khalid" ? (
      ar ? `${arCount(open.length, "مهمة واحدة", "مهمتان", "مهام")} قبل أن تُغلق المهل` : `${open.length} ${open.length === 1 ? "thing" : "things"} to do before windows close`
    ) : ar ? (
      `${arCount(open.length, "قرار واحد", "قراران", "قرارات")} ${open.length === 1 ? "ينتظر" : "تنتظر"} اعتمادك`
    ) : (
      `${open.length} ${open.length === 1 ? "decision needs" : "decisions need"} your sign-off`
    );

  return (
    <div className="space-y-8" data-testid="view-overview">
      <div data-testid={`dashboard-${persona.id}`} className="space-y-8">
        {/* The one sentence that answers "what needs me today?" */}
        <div ref={markerRef} className="h-0" aria-hidden />
        <section
          data-testid="today-headline"
          className="sticky top-[68px] z-20 -mx-6 px-6 pb-4 pt-2 transition-shadow duration-200 lg:-mx-8 lg:px-8"
          style={{
            backgroundColor: "var(--ground)",
            boxShadow: stuck ? "0 1px 0 var(--hairline-strong), 0 10px 24px -12px rgba(15,23,42,0.18)" : "none",
          }}
        >
          <p className={`text-sm ${stuck ? "hidden" : ""}`} style={{ color: "var(--ink-muted)" }}>
            {t(locale, `Good morning, ${persona.nameEn.split(" ")[0]}`, `صباح الخير، ${persona.nameAr.split(" ")[0]}`)}
            <span className="mx-2" aria-hidden>·</span>
            <span className="font-mono-num" dir={ar ? "rtl" : "ltr"}>
              {ar ? `10 ديسمبر 2026 · ${TODAY_HIJRI_AR}` : `10 Dec 2026 · ${TODAY_HIJRI}`}
            </span>
          </p>
          <h2
            className={`today-h ${stuck ? "mt-1" : "mt-2"}`}
            style={{ color: "var(--ink)", fontSize: stuck ? "clamp(1.05rem,2.2vw,1.35rem)" : "clamp(1.9rem,3.4vw,2.9rem)" }}
          >
            {headline}
          </h2>
          <div className={`flex flex-wrap items-center gap-x-6 ${stuck ? "mt-1.5 gap-y-1" : "mt-4 gap-y-3"}`}>
            {biggest?.money !== undefined && persona.id !== "faisal" && (
              <p className={`inline-flex flex-wrap items-center gap-1.5 ${stuck ? "text-sm" : "text-base"}`} style={{ color: "var(--ink-muted)" }}>
                <span>{t(locale, "The largest protects", "أكبرها يحمي")}</span>
                <span className="font-semibold" style={{ color: "var(--teal)" }}>
                  <SarAmount amount={biggest.money} locale={locale} />
                </span>
                <span>{t(locale, biggest.moneyLabel?.en ?? "", biggest.moneyLabel?.ar ?? "")}</span>
              </p>
            )}
            {open.length === 0 && !stuck && (
              <p className="text-base" style={{ color: "var(--ink-muted)" }}>
                {t(locale, "New decisions appear here when a contract changes.", "تظهر القرارات الجديدة هنا عندما يتغيّر أي عقد.")}
              </p>
            )}
            <div className="flex items-center gap-3" data-testid="today-progress">
              <div className="h-1.5 w-32 overflow-hidden rounded-full" style={{ backgroundColor: "var(--surface)" }}>
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${(doneCount / Math.max(decisions.length, 1)) * 100}%`, backgroundColor: "var(--teal)" }}
                />
              </div>
              <span className="font-mono-num text-sm" style={{ color: "var(--ink-muted)" }}>
                {t(locale, `${doneCount} of ${decisions.length} done`, `تم ${doneCount} من ${decisions.length}`)}
              </span>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* The list: open first, done sinks to the bottom */}
          <ol className="space-y-3 lg:col-span-5" aria-label={t(locale, "Today's decisions", "قرارات اليوم")}>
            {ordered.map((d) => {
              const isSel = d.id === selected?.id;
              return (
                <li
                  key={d.id}
                  data-testid={`today-${d.id}`}
                  className="rounded-xl border bg-white transition-[border-color,box-shadow,opacity] duration-200"
                  style={{
                    borderColor: isSel ? "var(--teal)" : "var(--hairline-strong)",
                    boxShadow: isSel ? "0 0 0 3px rgba(15,118,110,0.12), var(--shadow-sm)" : "var(--shadow-xs)",
                    opacity: d.done && !isSel ? 0.72 : 1,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(d.id)}
                    aria-pressed={isSel}
                    className="block w-full rounded-t-xl px-5 pt-4 text-start"
                  >
                    {!d.done &&
                      d.from?.map((f, i) => (
                        <span
                          key={i}
                          data-testid={`handoff-${d.id}`}
                          className="mb-3 flex items-start gap-2.5 rounded-lg px-3 py-2.5 text-[13px] leading-snug"
                          style={{ backgroundColor: "#F0FDFA", color: "var(--ink)", border: "1px solid rgba(15,118,110,0.18)" }}
                        >
                          <span
                            className="font-mono-num mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                            style={{ backgroundColor: "var(--teal)" }}
                          >
                            {f.who ? PERSONAS[f.who].monogram : <CornerDownLeft size={12} strokeWidth={2} className="rtl:scale-x-[-1]" />}
                          </span>
                          <span>
                            <span className="font-semibold" style={{ color: "var(--teal)" }}>
                              {f.who
                                ? t(locale, `From ${PERSONAS[f.who].nameEn.split(" ")[0]}, ${PERSONAS[f.who].roleEn}`, `من ${PERSONAS[f.who].nameAr.split(" ")[0]}، ${PERSONAS[f.who].roleAr}`)
                                : t(locale, "Update today", "تحديث اليوم")}
                            </span>
                            <span className="block" style={{ color: "var(--ink-muted)" }}>
                              {t(locale, f.text.en, f.text.ar)}
                            </span>
                          </span>
                        </span>
                      ))}
                    <span className="flex items-start justify-between gap-3">
                      <span className="flex items-start gap-2.5">
                        {d.done && <CheckCircle2 size={17} strokeWidth={1.8} className="mt-0.5 shrink-0" style={{ color: "var(--verified)" }} />}
                        <span className="text-[15px] font-semibold leading-snug" style={{ color: "var(--ink)" }}>
                          {t(locale, d.title.en, d.title.ar)}
                        </span>
                      </span>
                      {d.due && !d.done && (
                        <span
                          className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold"
                          style={{ backgroundColor: "var(--caution-tint)", color: "var(--caution)" }}
                        >
                          {t(locale, d.due.en, d.due.ar)}
                        </span>
                      )}
                    </span>
                    {d.done ? (
                      <span className="mt-1.5 block text-sm" style={{ color: "var(--verified)" }}>
                        {t(locale, d.doneText.en, d.doneText.ar)}
                      </span>
                    ) : (
                      <>
                        <span className="mt-1.5 block text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                          {d.why}
                        </span>
                        {d.money !== undefined && (
                          <span className="mt-2.5 flex flex-wrap items-center gap-1.5 text-sm">
                            <span className="font-semibold" style={{ color: "var(--ink)" }}>
                              <SarAmount amount={d.money} locale={locale} />
                            </span>
                            <span style={{ color: "var(--ink-subtle)" }}>{t(locale, d.moneyLabel?.en ?? "", d.moneyLabel?.ar ?? "")}</span>
                          </span>
                        )}
                      </>
                    )}
                  </button>
                  <div className="flex flex-wrap items-center gap-2 px-5 pb-4 pt-3.5">
                    {!d.done && (
                      <button
                        type="button"
                        data-testid={d.primary.testId}
                        onClick={() => {
                          // Finishing a decision hands the evidence panel to the next open one,
                          // except one-at-a-time work, which stays put for the next item.
                          setSelectedId(d.stay ? d.id : null);
                          d.primary.onClick();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold text-white hover:brightness-110"
                        style={{ backgroundColor: "var(--teal)" }}
                      >
                        {d.primary.testId === "cfo-dashboard-export-btn" && <Download size={14} strokeWidth={1.8} />}
                        {t(locale, d.primary.en, d.primary.ar)}
                      </button>
                    )}
                    {d.secondary && (
                      <button
                        type="button"
                        data-testid={d.secondary.testId}
                        onClick={d.secondary.onClick}
                        className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium hover:bg-[var(--ground)]"
                        style={{ borderColor: "var(--hairline-strong)", color: "var(--ink)" }}
                      >
                        {t(locale, d.secondary.en, d.secondary.ar)}
                        <ArrowRight size={14} className="rtl:scale-x-[-1]" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {/* The proof, next to the decision: the exact words, in both languages */}
          {open.length === 0 ? (
            <section className="lp-rise surface-card overflow-hidden lg:col-span-7" data-testid="today-record">
              <div className="flex items-center gap-4 border-b px-6 py-5" style={{ backgroundColor: "#F0FDFA" }}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white" style={{ backgroundColor: "var(--teal)" }}>
                  <CheckCircle2 size={22} strokeWidth={2} />
                </span>
                <div>
                  <p className="text-xs font-semibold" style={{ color: "var(--teal)" }}>
                    {t(locale, "Today's record", "سجل اليوم")}
                  </p>
                  <h3 className="mt-0.5 text-lg font-semibold" style={{ color: "var(--ink)" }}>
                    {t(locale, `All ${decisions.length} done`, `تم إنجاز الكل (${decisions.length})`)}
                  </h3>
                </div>
              </div>
              <ul className="divide-y px-6">
                {decisions.map((d) => (
                  <li key={d.id} className="flex items-start gap-3 py-3.5">
                    <CheckCircle2 size={16} strokeWidth={1.8} className="mt-0.5 shrink-0" style={{ color: "var(--verified)" }} />
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                        {t(locale, d.title.en, d.title.ar)}
                      </p>
                      <p className="mt-0.5 text-sm" style={{ color: "var(--ink-muted)" }}>
                        {t(locale, d.doneText.en, d.doneText.ar)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              {persona.id !== "faisal" && (
                <p className="border-t px-6 py-3 text-sm" style={{ color: "var(--ink-muted)" }}>
                  {t(
                    locale,
                    "What you decided now shows on the Today screen of whoever acts on it next.",
                    "ما قررته يظهر الآن في شاشة «اليوم» لمن يتولى الخطوة التالية."
                  )}
                </p>
              )}
            </section>
          ) : selected && (
            <section
              key={selected.id}
              className="lp-rise surface-card overflow-hidden lg:sticky lg:top-40 lg:col-span-7"
              data-testid="today-evidence"
              aria-label={t(locale, "Evidence", "الدليل")}
            >
              <div className="border-b px-6 py-4" style={{ backgroundColor: "var(--ground)" }}>
                <p className="text-xs font-semibold" style={{ color: "var(--teal)" }}>
                  {selected.fields
                    ? t(locale, "What the AI read from the contract", "ما قرأه الذكاء الاصطناعي من العقد")
                    : t(locale, "The evidence, from the signed contracts", "الدليل من العقود الموقّعة")}
                </p>
                <h3 className="mt-1 text-lg font-semibold leading-snug" style={{ color: "var(--ink)" }}>
                  {t(locale, selected.title.en, selected.title.ar)}
                </h3>
              </div>

              {selected.fields && selected.fieldsContract ? (
                <div className="px-6 py-2">
                  <dl className="divide-y">
                    {selected.fields.map((f) => (
                      <div key={f.label.en} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                        <dt className="text-sm" style={{ color: "var(--ink-muted)" }}>
                          {t(locale, f.label.en, f.label.ar)}
                        </dt>
                        <dd className="text-sm font-semibold" style={{ color: f.flag ? "var(--risk)" : "var(--ink)" }}>
                          {f.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <button
                    type="button"
                    onClick={() => onOpenClauseViewer(selected.fieldsContract!, selected.fieldsContract!.clauses[0]?.clauseNumber)}
                    className="mb-3 mt-2 inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    <FileText size={14} strokeWidth={1.7} />
                    {t(locale, "Read the contract before confirming", "اقرأ العقد قبل التأكيد")}
                  </button>
                </div>
              ) : selected.evidence.length === 0 ? (
                <p className="px-6 py-8 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                  {t(locale, selected.noEvidence?.en ?? "", selected.noEvidence?.ar ?? "")}
                </p>
              ) : (
                <div className="divide-y">
                  {selected.evidence.map((ev) => {
                    const cl = ev.contract.clauses.find((c) => c.id === ev.clauseId);
                    if (!cl) return null;
                    return (
                      <article key={ev.clauseId} className="px-6 py-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                            {t(locale, ev.side.en, ev.side.ar)}
                          </p>
                          <button
                            type="button"
                            onClick={() => onOpenClauseViewer(ev.contract, cl.clauseNumber)}
                            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                            style={{ color: "var(--accent)" }}
                          >
                            <FileText size={12} strokeWidth={1.7} />
                            {t(locale, ev.contract.counterparty.en, ev.contract.counterparty.ar)} ·{" "}
                            {ar ? formatClauseRef(cl.clauseNumber, locale).replace(" & ", " و") : cl.clauseNumber}
                          </button>
                        </div>
                        <div className="mt-3 grid gap-3 md:grid-cols-2">
                          <blockquote
                            lang="ar"
                            dir="rtl"
                            className="rounded-lg border px-4 py-3 text-[15px] leading-loose"
                            style={{ borderColor: "var(--hairline)", backgroundColor: "#FCFCFD" }}
                          >
                            <span className="mb-1 block text-xs font-semibold" style={{ color: "var(--ink-subtle)" }}>
                              العربي{cl.governingLang === "ar" ? " · النص الحاكم" : ""}
                            </span>
                            <Marked text={cl.textAr} marks={ev.marks.map((m) => m.ar)} />
                          </blockquote>
                          <blockquote
                            lang="en"
                            dir="ltr"
                            className="rounded-lg border px-4 py-3 text-sm leading-relaxed"
                            style={{ borderColor: "var(--hairline)", backgroundColor: "#FCFCFD" }}
                          >
                            <span className="mb-1 block text-xs font-semibold" style={{ color: "var(--ink-subtle)" }}>
                              English{cl.governingLang === "en" ? " · governing text" : ""}
                            </span>
                            <Marked text={cl.textEn} marks={ev.marks.map((m) => m.en)} />
                          </blockquote>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
              {!selected.fields && (
              <p className="border-t px-6 py-3 text-xs" style={{ color: "var(--ink-subtle)" }}>
                {t(
                  locale,
                  "Marked words are where the AI found the issue. Dates and amounts come from tested rules, not the AI.",
                  "الكلمات المظللة هي موضع المشكلة كما وجدها الذكاء الاصطناعي. التواريخ والمبالغ تحسبها قواعد مُختبرة، لا الذكاء الاصطناعي."
                )}
              </p>
              )}
            </section>
          )}
        </div>
      </div>

      <NoticeReadinessDrawer
        contract={noticeContract}
        allContracts={contracts}
        links={links}
        locale={locale}
        alreadyPreparedAt={noticeContractId ? protectiveNoticesPrepared[noticeContractId] : undefined}
        onPrepareProtectiveNotice={prepareProtectiveNotice}
        onAssignDispatch={onCreateAction}
        onViewActions={() => onNavigate("actions")}
        onClose={() => setNoticeContractId(null)}
      />
    </div>
  );
}
