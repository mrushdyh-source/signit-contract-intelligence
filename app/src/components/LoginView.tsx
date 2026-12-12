"use client";

import { ArrowLeft, ArrowRight, CalendarClock, FileSearch, GitCompare, Globe, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { PERSONAS, t } from "@/lib/i18n";
import { PersonaId, TODAY_HIJRI, TODAY_HIJRI_AR, TODAY_ISO } from "@/types/domain";

interface LoginViewProps {
  onBackToLanding?: () => void;
}

export function LoginView({ onBackToLanding }: LoginViewProps) {
  const { locale, setLocale, loginAs } = useAppStore();
  const ordered: PersonaId[] = ["noura", "khalid", "faisal"];

  const pillars = [
    {
      icon: GitCompare,
      titleEn: "Back-to-back vendor risk",
      titleAr: "كشف الفجوات بين عقود الموردين والعملاء",
      descEn: "Catch SLA, residency, and breach-notice gaps between vendor guarantees and customer promises.",
      descAr: "اكتشف أي تعارض في مستوى الخدمة (SLA) أو مكان حفظ البيانات أو مهلة الإبلاغ قبل وقوع الأزمة.",
    },
    {
      icon: CalendarClock,
      titleEn: "Arabic governing-text & Hijri deadlines",
      titleAr: "اعتماد النص العربي الحاكم والتقويم الهجري",
      descEn: "Track true renewal cutoffs when Arabic precedence or Umm al-Qura dates differ from spreadsheets.",
      descAr: "تابع مواعيد إشعار عدم التجديد الفعلية عندما يسبق النص العربي أو التاريخ الهجري الجداول الإدارية.",
    },
    {
      icon: FileSearch,
      titleEn: "Verified clause search",
      titleAr: "بحث دقيق وموثّق في البنود",
      descEn: "Turn plain questions into editable filters anchored to exact Arabic and English clauses.",
      descAr: "ابحث بأسلوبك الطبيعي واحصل على فلاتر قابلة للتعديل مرتبطة مباشرة بالنص العربي والإنجليزي.",
    },
  ];

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12" data-testid="login-screen">
      {/* LEFT PANEL: Calm Obsidian Architectural Showcase (7 cols) */}
      <section
        className="relative flex flex-col justify-between px-8 py-10 text-white lg:col-span-7 lg:px-16 lg:py-14"
        style={{ backgroundColor: "var(--rail-bg)" }}
      >
        {/* Top Wordmark */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-md border text-xs font-bold tracking-tight"
              style={{ borderColor: "rgba(255,255,255,0.16)", backgroundColor: "var(--rail-surface)", color: "#2DD4BF" }}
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
              <div className="mt-0.5 text-[11px]" style={{ color: "var(--rail-muted)" }}>
                {t(locale, "Workspace: Sawari Managed Services · Riyadh", "مساحة عمل: سواري للخدمات المدارة · الرياض")}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span dir={locale === "ar" ? "rtl" : "ltr"} className="font-mono-num hidden sm:inline" style={{ color: "var(--rail-muted)" }}>
              {locale === "ar" ? `10 ديسمبر 2026 · ${TODAY_HIJRI_AR}` : `10 Dec 2026 · ${TODAY_HIJRI}`}
            </span>
            <button
              type="button"
              data-testid="locale-toggle-login"
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/10"
              style={{ borderColor: "var(--rail-border)" }}
            >
              <Globe size={13} strokeWidth={1.5} />
              {locale === "en" ? "عربي" : "EN"}
            </button>
          </div>
        </div>

        {/* Center Thesis + 3 Clean Minimalist Pillars */}
        <div className="my-12 max-w-xl">
          <h1 className="font-legal-serif text-3xl font-medium leading-[1.2] tracking-tight text-white sm:text-4xl">
            {t(
              locale,
              "Contract intelligence, from signature to renewal.",
              "إدارة ذكية لالتزامات عقودك بعد التوقيع."
            )}
          </h1>
          <p className="mt-4 text-sm leading-relaxed" style={{ color: "var(--rail-muted)" }}>
            {t(
              locale,
              "A single shared commitment workspace for Legal, Procurement, and Finance across Sawari's bilingual portfolio.",
              "منصة موحّدة للإدارة القانونية والمشتريات والمالية لمتابعة عقود سواري ثنائية اللغة بدقة."
            )}
          </p>

          <div className="mt-10 space-y-6">
            {pillars.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.titleEn} className="flex items-start gap-4">
                  <div
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border"
                    style={{ borderColor: "rgba(255,255,255,0.12)", backgroundColor: "var(--rail-surface)", color: "#2DD4BF" }}
                  >
                    <Icon size={15} strokeWidth={1.6} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{t(locale, p.titleEn, p.titleAr)}</div>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--rail-muted)" }}>
                      {t(locale, p.descEn, p.descAr)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Residency Posture */}
        <div className="flex items-center gap-2.5 text-[11px] leading-relaxed" style={{ color: "var(--rail-subtle)" }}>
          <ShieldCheck size={15} strokeWidth={1.5} className="shrink-0 text-teal-400" />
          <span>
            {t(
              locale,
              `In-Kingdom KSA Cloud · Zero-Retention AI · SAMA & PDPL Aligned · ${TODAY_ISO}`,
              `استضافة سحابية داخل المملكة · معالجة ذكية دون تخزين بيانات العقود · متوافق مع ساما ونظام حماية البيانات الشخصية`
            )}
          </span>
        </div>
      </section>

      {/* RIGHT PANEL: Crisp Corporate Role Sign-In (5 cols) */}
      <section
        className="flex flex-col justify-center px-8 py-12 lg:col-span-5 lg:px-14"
        style={{ backgroundColor: "var(--sheet)" }}
      >
        <div className="mx-auto w-full max-w-md">
          {onBackToLanding && (
            <div className="mb-4">
              <button
                type="button"
                data-testid="back-to-landing-btn"
                onClick={onBackToLanding}
                className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
                style={{ color: "var(--accent)" }}
              >
                <ArrowLeft size={13} strokeWidth={1.7} className="rtl:scale-x-[-1]" />
                {t(locale, "Back to Signit overview", "العودة إلى صفحة المنصة التعريفية")}
              </button>
            </div>
          )}
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold" style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)", color: "var(--accent)" }}>
            <span>Signit</span>
            <span style={{ color: "var(--ink-subtle)" }}>·</span>
            <span>{t(locale, "Workspace: Sawari Managed Services", "مساحة عمل: سواري للخدمات المدارة")}</span>
          </div>
          <h2 className="text-xl font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
            {t(locale, "Sign in to Sawari Workspace", "تسجيل الدخول إلى مساحة عمل سواري")}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            {t(
              locale,
              "Choose your Sawari account to enter the shared contract workspace.",
              "اختر حسابك المؤسسي للدخول إلى مساحة عمل العقود المشتركة."
            )}
          </p>

          <div className="mt-7 space-y-3">
            {ordered.map((pid) => {
              const p = PERSONAS[pid];
              return (
                <button
                  key={pid}
                  type="button"
                  data-testid={`login-as-${pid}`}
                  onClick={() => loginAs(pid)}
                  className="group flex w-full items-center justify-between gap-3 rounded-lg border p-4 text-start transition-colors hover:border-[#0F3D5E] hover:bg-[#F8FAFC]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className="font-mono-num flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white"
                      style={{ backgroundColor: "var(--rail-bg)" }}
                    >
                      {p.monogram}
                    </div>
                    <div>
                      <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                        {t(locale, p.nameEn, p.nameAr)}
                      </div>
                      <div className="mt-0.5 text-xs font-medium" style={{ color: "var(--accent)" }}>
                        {t(locale, p.roleEn, p.roleAr)}
                      </div>
                      <p className="mt-1 text-[11.5px] leading-snug" style={{ color: "var(--ink-muted)" }}>
                        {t(locale, p.focusEn, p.focusAr)}
                      </p>
                      <div dir="ltr" className="font-mono-num mt-1 text-[10.5px]" style={{ color: "var(--ink-subtle)" }}>
                        {p.email}
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 transition-transform group-hover:translate-x-0.5 rtl:scale-x-[-1] rtl:group-hover:-translate-x-0.5"
                    style={{ color: "var(--ink-subtle)" }}
                  />
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-[11.5px] leading-relaxed" style={{ color: "var(--ink-subtle)" }}>
            {t(
              locale,
              "Assign execution obligations to IT, Cybersecurity, or Operations owners via interactive Email or Microsoft Teams — no portal account required.",
              "توزيع تلقائي للالتزامات على الفرق التنفيذية (تقنية المعلومات، الأمن السيبراني، العمليات) عبر البريد الإلكتروني التفاعلي أو Microsoft Teams دون الحاجة لحساب في المنصة."
            )}
          </p>
        </div>
      </section>
    </div>
  );
}
