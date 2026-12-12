"use client";

import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  FileCheck2,
  FileSearch,
  GitCompare,
  Globe,
  Lock,
  Mail,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { PERSONAS, t } from "@/lib/i18n";
import { PersonaId, TODAY_HIJRI, TODAY_HIJRI_AR, TODAY_ISO } from "@/types/domain";
import { SarAmount } from "./SarCurrency";

interface LandingViewProps {
  onEnterWorkspace: () => void;
}

export function LandingView({ onEnterWorkspace }: LandingViewProps) {
  const { locale, setLocale, loginAs } = useAppStore();
  const orderedPersonas: PersonaId[] = ["noura", "khalid", "faisal"];

  const painCards = [
    {
      icon: GitCompare,
      tagEn: "01 · Cross-Contract Exposure",
      tagAr: "01 · فجوات الترابط التعاقدي",
      titleEn: "The costliest risk lives between contracts, not inside one",
      titleAr: "أكبر المخاطر يقع بين العقود لا داخل عقد واحد",
      descEn:
        "Promise a bank 99.9% uptime, KSA-only data residency, and 4-hour SAMA breach notice while your upstream vendor guarantees 99.5%, Bahrain backups, and 48-hour notice — and every outage becomes an unhedged liability.",
      descAr:
        "عندما تلتزم لعميل مصرفي بنسبة توافر 99.9% وحفظ البيانات داخل المملكة والإبلاغ خلال 4 ساعات وفق ساما، بينما لا يلتزم المورّد إلا بنسبة 99.5% ونسخ احتياطي في البحرين وإبلاغ خلال 48 ساعة، يتحول كل انقطاع إلى التزام مالي غير مغطّى.",
    },
    {
      icon: CalendarClock,
      tagEn: "02 · Bilingual & Hijri Traps",
      tagAr: "02 · فخ النص الحاكم والتقويم الهجري",
      titleEn: "Arabic precedence and Umm al-Qura dates beat spreadsheets",
      titleAr: "النص العربي الحاكم وتقويم أم القرى يسبقان الجداول الإدارية",
      descEn:
        "When the governing Arabic clause requires 90 days notice while the English summary says 60 days — or when a lease runs on Hijri dates — teams miss cutoffs by a full month and lock into costly auto-renewals.",
      descAr:
        "عندما ينص البند العربي الحاكم على مهلة 90 يوماً بينما يذكر الملخص الإنجليزي 60 يوماً — أو عند احتساب عقد الإيجار بالتقويم الهجري — تفوت فرق المشتريات الموعد النظامي بشهر كامل وتُفرض عليها زيادات التجديد التلقائي.",
    },
    {
      icon: Mail,
      tagEn: "03 · Day-0 Execution Handover",
      tagAr: "03 · فجوة التسليم بعد التوقيع",
      titleEn: "Non-lawyers never log into CLM portals",
      titleAr: "فرق التنفيذ لا تفتح بوابات إدارة العقود اليومية",
      descEn:
        "IT and Operations own SLA credits and compliance deliverables, yet obligations die in archived PDFs. Interactive Email and Teams cards turn clauses into 1-click tracked execution with zero extra accounts.",
      descAr:
        "فرق تقنية المعلومات والعمليات هي المسؤولة عن المطالبة بتعويضات الانقطاع وتنفيذ التزامات الامتثال، لكن البنود تبقى حبيسة ملفات PDF. بطاقات البريد التفاعلي و Teams تحوّل البنود إلى مهام متابَعة بضغطة واحدة دون حسابات إضافية.",
    },
  ];

  const capabilityModules = [
    {
      icon: Scale,
      titleEn: "Role-Tailored Dashboards on One Live Store",
      titleAr: "ثلاث لوحات مخصّصة على مخزن التزامات تفاعلي واحد",
      descEn:
        "Dedicated views for General Counsel, Procurement, and CFO where every legal verification or link confirmation recalculates downstream risk and uncertainty bands in real time.",
      descAr:
        "واجهات مصممة خصيصاً للإدارة القانونية والمشتريات والمالية؛ كل توثيق قانوني أو تأكيد ارتباط يحدّث المخاطر المالية ونطاق عدم اليقين فورياً لدى جميع الفرق.",
    },
    {
      icon: CalendarClock,
      titleEn: "Dual-Calendar Renewal Step Timeline",
      titleAr: "الشريط الزمني ثنائي التقويم (ميلادي + أم القرى)",
      descEn:
        "Scrub forward day-by-day across 180 days with exact Gregorian and Umm al-Qura Hijri readouts, an explicit Uncertainty Band for unverified contracts, and protective non-renewal packs.",
      descAr:
        "استعرض أفق 180 يوماً يوماً بيوم بقراءة مزدوجة للتقويم الميلادي وتقويم أم القرى، مع توضيح نطاق عدم اليقين للعقود قيد المراجعة وتجهيز مسودات الإشعار الوقائي.",
    },
    {
      icon: FileCheck2,
      titleEn: "Bilingual Verbatim Viewer & Honest Scan Gate",
      titleAr: "عارض ثنائي اللغة مع بوابة فحص صادق للمسح الضوئي",
      descEn:
        "Inspect side-by-side Arabic/English clauses, realistic signed A4 paper copies, and raw blurry scans rejected by our Stage-0 OCR gate — zero fabricated text, instant Vault replacement.",
      descAr:
        "قارن النص العربي والإنجليزي جنباً إلى جنب مع معاينة النسخة الموقّعة A4 والنسخ الممسوحة غير الواضحة التي ترفضها بوابة الجودة دون اختلاق أي بند، مع استبدال فوري من خزينة Signit.",
    },
    {
      icon: FileSearch,
      titleEn: "Editable AI Filter Chips & Board Coverage Export",
      titleAr: "بحث ذكي في البنود بفلاتر شفافة وتقرير لمجلس الإدارة",
      descEn:
        "Natural Arabic or English questions translate into transparent 3-cell Filter Chips (Field | Operator | Value) anchored directly to exact clauses — never opaque chat paragraphs.",
      descAr:
        "تتحول الأسئلة الطبيعية بالعربية أو الإنجليزية إلى فلاتر شفافة قابلة للتعديل مرتبطة مباشرة بالنص الحرفي للبنود، مع تصدير فوري لملخص التغطية لمجلس الإدارة.",
    },
  ];

  const trustPillars = [
    {
      icon: Building2,
      titleEn: "In-Kingdom KSA Deployment",
      titleAr: "استضافة سيادية داخل المملكة",
      descEn: "Architected for Riyadh cloud regions in alignment with PDPL, NCA, and SAMA cybersecurity frameworks.",
      descAr: "مصممة للاستضافة السحابية داخل الرياض بما يتوافق مع نظام حماية البيانات الشخصية وضوابط الهيئة الوطنية للأمن السيبراني وساما.",
    },
    {
      icon: Lock,
      titleEn: "Zero-Retention AI & Deterministic Math",
      titleAr: "معالجة ذكية دون تخزين وحسابات مالية حتمية",
      descEn: "0% financial hallucination: every SAR exposure, SLA tier, and Hijri cutoff is computed by audited deterministic engines.",
      descAr: "صفر هلوسة مالية: كل مبالغ التعويض وشرائح مستوى الخدمة ومواعيد أم القرى تُحسب بمحركات برمجية حتمية مدقّقة.",
    },
    {
      icon: ShieldCheck,
      titleEn: "Signit DGA-Licensed Trust Chain",
      titleAr: "سلسلة توثيق Signit المرخّصة",
      descEn: "Direct handoff from Signit signed vault envelopes into verified post-signature commitments with full audit trail.",
      descAr: "امتداد مباشر من خزينة العقود الموقّعة في Signit إلى سجل التزامات موثّق مع سجل تدقيق كامل لكل إجراء.",
    },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--ground)", color: "var(--ink)" }} data-testid="landing-page">
      {/* STICKY OBSIDIAN NAVIGATION BAR */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: "rgba(10, 15, 28, 0.92)",
          borderColor: "rgba(255, 255, 255, 0.08)",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
          {/* Clarified Signit Product Brand */}
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border text-xs font-bold tracking-tight"
              style={{
                borderColor: "rgba(45, 212, 191, 0.3)",
                backgroundColor: "var(--rail-surface)",
                color: "#2DD4BF",
              }}
            >
              S
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-white">Signit</span>
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: "rgba(45, 212, 191, 0.14)", color: "#2DD4BF" }}
                >
                  {t(locale, "Post-Signature AI", "ذكاء ما بعد التوقيع")}
                </span>
              </div>
              <div className="hidden text-[10.5px] sm:block" style={{ color: "var(--rail-muted)" }}>
                {t(locale, "Contract Intelligence Platform · Riyadh", "منصة ذكاء العقود المؤسسية · الرياض")}
              </div>
            </div>
          </div>

          {/* Anchor Links */}
          <nav className="hidden items-center gap-6 text-xs font-medium md:flex" style={{ color: "var(--rail-muted)" }}>
            <a href="#gap" className="transition-colors hover:text-white">
              {t(locale, "The Gap", "التحدي")}
            </a>
            <a href="#capabilities" className="transition-colors hover:text-white">
              {t(locale, "Capabilities", "القدرات")}
            </a>
            <a href="#sovereignty" className="transition-colors hover:text-white">
              {t(locale, "Sovereignty", "الأمان والسيادة")}
            </a>
            <a href="#live-demo" className="transition-colors hover:text-white">
              {t(locale, "Sawari Workspace", "مساحة عمل سواري")}
            </a>
          </nav>

          {/* Header Controls */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-testid="locale-toggle-landing"
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/10"
              style={{ borderColor: "rgba(255, 255, 255, 0.14)" }}
            >
              <Globe size={13} strokeWidth={1.6} />
              {locale === "en" ? "عربي" : "EN"}
            </button>
            <button
              type="button"
              data-testid="launch-workspace-cta"
              onClick={onEnterWorkspace}
              className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:brightness-105"
              style={{ backgroundColor: "#2DD4BF" }}
            >
              <span>{t(locale, "Launch Live Workspace", "جرّب المنصة الآن")}</span>
              <ArrowRight size={13} strokeWidth={2} className="rtl:scale-x-[-1]" />
            </button>
          </div>
        </div>
      </header>

      {/* EDITORIAL HERO WITH REAL RIYADH KAFD ARCHITECTURAL PHOTOGRAPHY */}
      <section className="relative overflow-hidden" style={{ backgroundColor: "var(--rail-bg)" }}>
        {/* Full-bleed KAFD Riyadh Twilight Photograph */}
        <img
          src="/images/riyadh-kafd-hero.jpg"
          alt="King Abdullah Financial District skyline in Riyadh at twilight"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        {/* Crisp Architectural Gradient Scrim for Guaranteed Contrast in LTR & RTL */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10, 15, 28, 0.78) 0%, rgba(10, 15, 28, 0.68) 45%, rgba(10, 15, 28, 0.96) 100%)",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-16 sm:pb-20 sm:pt-24">
          <div className="max-w-3xl">
            <div
              className="inline-flex flex-wrap items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium"
              style={{
                borderColor: "rgba(45, 212, 191, 0.28)",
                backgroundColor: "rgba(10, 15, 28, 0.72)",
                color: "#CBD5E1",
              }}
            >
              <Sparkles size={12} strokeWidth={1.8} className="text-teal-400" />
              <span>{t(locale, "Signit Intelligence · Built for Saudi Enterprises", "Signit Intelligence · مصممة للمؤسسات السعودية")}</span>
              <span className="opacity-40">·</span>
              <span dir={locale === "ar" ? "rtl" : "ltr"} className="font-mono-num text-teal-300">
                {locale === "ar" ? `10 ديسمبر 2026 · ${TODAY_HIJRI_AR}` : `10 Dec 2026 · ${TODAY_HIJRI}`}
              </span>
            </div>

            <h1 className="font-legal-serif mt-6 text-3xl font-semibold leading-[1.18] tracking-tight text-white sm:text-5xl">
              {t(
                locale,
                "From signature to renewal, turn every contract into a live commitment graph.",
                "من لحظة التوقيع حتى التجديد، حوّل عقودك إلى شبكة التزامات حيّة."
              )}
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {t(
                locale,
                "A bilingual post-signature workspace for Legal, Procurement, and Finance teams — exposing back-to-back vendor gaps, enforcing Arabic governing-text and Umm al-Qura deadlines, and activating operational execution before silence costs you.",
                "مساحة عمل ثنائية اللغة للإدارة القانونية والمشتريات والمالية — تكشف فجوات الترابط بين الموردين والعملاء، وتعتمد النص العربي الحاكم ومواعيد تقويم أم القرى، وتفعّل التنفيذ التشغيلي قبل أن تكلّفك الغفلة."
              )}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="hero-launch-cta"
                onClick={onEnterWorkspace}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-slate-950 shadow-md transition-all hover:brightness-105"
                style={{ backgroundColor: "#2DD4BF" }}
              >
                <span>{t(locale, "Launch Live Workspace", "جرّب المنصة الآن")}</span>
                <ArrowRight size={16} strokeWidth={2} className="rtl:scale-x-[-1]" />
              </button>
              <a
                href="#live-demo"
                className="inline-flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/10"
                style={{ borderColor: "rgba(255, 255, 255, 0.22)", backgroundColor: "rgba(10, 15, 28, 0.55)" }}
              >
                <span>{t(locale, "Choose a Sawari Role Directly", "اختر حساباً في مساحة عمل سواري")}</span>
              </a>
            </div>
          </div>

          {/* 4-Metric Institutional Proof Bar */}
          <div
            className="mt-12 grid grid-cols-2 gap-4 rounded-xl border p-5 backdrop-blur-md lg:grid-cols-4"
            style={{
              backgroundColor: "rgba(17, 24, 41, 0.82)",
              borderColor: "rgba(255, 255, 255, 0.12)",
            }}
          >
            <div>
              <div className="text-[11px] font-medium text-slate-400">
                {t(locale, "Live Bilingual Portfolio", "محفظة العقود الحيّة")}
              </div>
              <div className="mt-1.5 text-lg font-semibold text-white">
                <SarAmount amount={17440000} locale={locale} />
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {t(locale, "15 verified/review + 1 excluded scan", "15 عقداً مقروءاً + 1 ملف غير واضح")}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-slate-400">
                {t(locale, "Arabic Precedence Lead Time", "أسبقية النص العربي الحاكم")}
              </div>
              <div dir={locale === "ar" ? "rtl" : "ltr"} className="font-mono-num mt-1.5 inline-block text-lg font-semibold text-teal-300">
                {t(locale, "30 Days Earlier", "30 يوماً أبكر")}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {t(locale, "90d AR cutoff vs 60d EN spreadsheet", "90 يوماً بالعربي مقابل 60 يوماً بالإنجليزي")}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-slate-400">
                {t(locale, "Avoided Renewal Hike", "وفورات تفادي الزيادة التلقائية")}
              </div>
              <div className="mt-1.5 text-lg font-semibold text-white">
                <SarAmount amount={252000} locale={locale} />
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {t(locale, "+7% hike & 3-year lock-in prevented", "منع زيادة 7% وتجديد تلقائي لثلاث سنوات")}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-slate-400">
                {t(locale, "Financial AI Guardrail", "دقة الحسابات المالية")}
              </div>
              <div dir={locale === "ar" ? "rtl" : "ltr"} className="font-mono-num mt-1.5 inline-block text-lg font-semibold text-teal-300">
                {t(locale, "0% Hallucinated SAR", "100% حسابات حتمية")}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {t(locale, "Audited engines + verbatim clause proof", "محركات مدقّقة ومرتبطة بالنص الحرفي")}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: THE POST-SIGNATURE GAP */}
      <section id="gap" className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-bright)" }}>
            {t(locale, "Why Contracts Leak Value After Signature", "لماذا تتسرّب قيمة العقود بعد التوقيع")}
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl" style={{ color: "var(--ink)" }}>
            {t(
              locale,
              "Reminders alone miss the structural traps costing Saudi enterprises millions.",
              "التنبيهات التقليدية لا تكشف الفجوات الهيكلية التي تكلّف المؤسسات ملايين الريالات."
            )}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {painCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.tagEn} className="surface-card flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-[11px] font-semibold" style={{ color: "var(--accent)" }}>
                      {t(locale, card.tagEn, card.tagAr)}
                    </span>
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-md"
                      style={{ backgroundColor: "var(--accent-tint)", color: "var(--accent)" }}
                    >
                      <Icon size={16} strokeWidth={1.6} />
                    </div>
                  </div>
                  <h3 className="mt-4 text-base font-semibold leading-snug" style={{ color: "var(--ink)" }}>
                    {t(locale, card.titleEn, card.titleAr)}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {t(locale, card.descEn, card.descAr)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: CORE CAPABILITIES */}
      <section id="capabilities" className="border-y py-16" style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline)" }}>
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-bright)" }}>
                {t(locale, "Platform Capabilities", "قدرات منصة Signit")}
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl" style={{ color: "var(--ink)" }}>
                {t(
                  locale,
                  "Built as an institutional instrument — not a chat sidebar.",
                  "مصممة كأداة مؤسسية دقيقة — وليست مجرد نافذة محادثة نصية."
                )}
              </h2>
            </div>
            <button
              type="button"
              onClick={onEnterWorkspace}
              className="inline-flex items-center gap-1.5 rounded-md border px-4 py-2 text-xs font-semibold hover:bg-[var(--ground)]"
              style={{ borderColor: "var(--hairline-strong)", color: "var(--accent)" }}
            >
              <span>{t(locale, "Open Interactive Workspace", "الدخول إلى مساحة العمل التفاعلية")}</span>
              <ArrowRight size={13} strokeWidth={1.8} className="rtl:scale-x-[-1]" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {capabilityModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.titleEn}
                  className="rounded-xl border p-6 transition-colors hover:border-[#0F3D5E]/40"
                  style={{ backgroundColor: "var(--ground)", borderColor: "var(--hairline-strong)" }}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: "var(--rail-bg)" }}
                    >
                      <Icon size={18} strokeWidth={1.6} className="text-teal-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                        {t(locale, mod.titleEn, mod.titleAr)}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                        {t(locale, mod.descEn, mod.descAr)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: KSA SOVEREIGNTY & GOVERNANCE STRIP */}
      <section id="sovereignty" style={{ backgroundColor: "var(--rail-bg)", color: "#FFFFFF" }}>
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {trustPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.titleEn}
                  className="rounded-xl border p-5"
                  style={{ backgroundColor: "var(--rail-surface)", borderColor: "var(--rail-border)" }}
                >
                  <Icon size={18} strokeWidth={1.6} className="text-teal-400" />
                  <h3 className="mt-3 text-sm font-semibold text-white">{t(locale, pillar.titleEn, pillar.titleAr)}</h3>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--rail-muted)" }}>
                    {t(locale, pillar.descEn, pillar.descAr)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: INSTANT 1-CLICK LIVE DEMO ACCESS (SAWARI WORKSPACE) */}
      <section id="live-demo" className="mx-auto max-w-6xl px-6 py-16">
        <div className="surface-card overflow-hidden p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-6" style={{ borderColor: "var(--hairline)" }}>
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold" style={{ borderColor: "var(--verified-border)", backgroundColor: "var(--verified-tint)", color: "var(--verified)" }}>
                <CheckCircle2 size={12} strokeWidth={1.8} />
                <span>{t(locale, "Live Interactive Workspace · Sawari Managed Services", "بيئة تفاعلية حيّة · مساحة عمل: سواري للخدمات المدارة")}</span>
              </div>
              <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl" style={{ color: "var(--ink)" }}>
                {t(
                  locale,
                  "Experience the shared commitment workspace as Legal, Procurement, or Finance",
                  "اختبر مساحة عمل الالتزامات المشتركة من منظور القانونية أو المشتريات أو المالية"
                )}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                {t(
                  locale,
                  "Every click mutates live portfolio state across all three accounts — including AI clause search, scanned PDF inspection, and interactive email dispatch.",
                  "كل إجراء يُحدّث حالة المحفظة لحظياً عبر جميع الحسابات الثلاثة — شاملاً البحث الذكي في البنود ومعاينة النسخ الممسوحة وإرسال طلبات البريد التفاعلي."
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={onEnterWorkspace}
              className="rounded-md px-4 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: "var(--rail-bg)" }}
            >
              {t(locale, "Open Role Sign-In Screen", "فتح شاشة اختيار الحساب")}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {orderedPersonas.map((pid) => {
              const p = PERSONAS[pid];
              return (
                <button
                  key={pid}
                  type="button"
                  data-testid={`landing-enter-${pid}`}
                  onClick={() => loginAs(pid)}
                  className="group flex flex-col justify-between rounded-lg border p-5 text-start transition-colors hover:border-[#0F3D5E] hover:bg-[#F8FAFC]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="font-mono-num flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold text-white"
                        style={{ backgroundColor: "var(--rail-bg)" }}
                      >
                        {p.monogram}
                      </div>
                      <ArrowRight
                        size={15}
                        strokeWidth={1.75}
                        className="transition-transform group-hover:translate-x-0.5 rtl:scale-x-[-1] rtl:group-hover:-translate-x-0.5"
                        style={{ color: "var(--ink-subtle)" }}
                      />
                    </div>
                    <div className="mt-3.5 text-sm font-semibold" style={{ color: "var(--ink)" }}>
                      {t(locale, p.nameEn, p.nameAr)}
                    </div>
                    <div className="mt-0.5 text-xs font-medium" style={{ color: "var(--accent)" }}>
                      {t(locale, p.roleEn, p.roleAr)}
                    </div>
                    <p className="mt-2 text-[11.5px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                      {t(locale, p.focusEn, p.focusAr)}
                    </p>
                  </div>
                  <div className="mt-4 border-t pt-3 text-[11px] font-semibold" style={{ borderColor: "var(--hairline)", color: "var(--accent)" }}>
                    {t(locale, "Enter Workspace →", "دخول مباشر للمساحة ←")}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* CLEAN INSTITUTIONAL FOOTER */}
      <footer className="border-t py-6 text-xs" style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline)", color: "var(--ink-subtle)" }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} strokeWidth={1.6} style={{ color: "var(--verified)" }} />
            <span>
              {t(
                locale,
                "Signit · Post-Signature Contract Intelligence · Workspace: Sawari Managed Services (Riyadh)",
                "Signit · ذكاء ما بعد التوقيع · مساحة عمل: سواري للخدمات المدارة (الرياض)"
              )}
            </span>
          </div>
          <span dir="ltr" className="font-mono-num">
            {TODAY_ISO} · {locale === "ar" ? TODAY_HIJRI_AR : TODAY_HIJRI}
          </span>
        </div>
      </footer>
    </div>
  );
}
