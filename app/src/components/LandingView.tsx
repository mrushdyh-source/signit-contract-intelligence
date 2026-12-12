"use client";

import { ArrowRight, Globe } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { PERSONAS, t } from "@/lib/i18n";
import { PersonaId, TODAY_HIJRI, TODAY_HIJRI_AR, TODAY_ISO } from "@/types/domain";
import { SarAmount } from "./SarCurrency";

interface LandingViewProps {
  onEnterWorkspace: () => void;
}

// Photos: Unsplash (free licence), sources in public/images/CREDITS.md. app-*.jpg are screenshots of this prototype.
const QUESTIONS: Partial<Record<PersonaId, { en: string; ar: string }>> = {
  noura: { en: "A new bank addendum was just signed. Are we covered?", ar: "وُقّع ملحق مصرفي جديد. هل نحن مغطّون؟" },
  khalid: { en: "Can we leave WadiGrid, and by when?", ar: "هل نستطيع ترك WadiGrid، وبحلول متى؟" },
  faisal: { en: "What is the money, and how sure are we?", ar: "كم المبلغ، وما مدى يقيننا منه؟" },
};

function Shot({ src, alt, tilt = false, eager = false }: { src: string; alt: string; tilt?: boolean; eager?: boolean }) {
  const frame = (
    <div className={`lp-frame ${tilt ? "lp-tilt" : ""}`}>
      <img src={src} alt={alt} width={2880} height={1800} loading={eager ? "eager" : "lazy"} />
    </div>
  );
  return tilt ? <div className="lp-tilt-wrap">{frame}</div> : frame;
}

export function LandingView({ onEnterWorkspace }: LandingViewProps) {
  const { locale, setLocale, loginAs } = useAppStore();
  const ar = locale === "ar";
  const lang = ar ? "ar" : "en";
  const orderedPersonas: PersonaId[] = ["noura", "khalid", "faisal"];
  const muted = { color: "var(--lp-muted)" };

  const features = [
    {
      id: "upload",
      titleEn: "Drop in two PDFs. They connect themselves.",
      titleAr: "ارفع ملفّي PDF. يرتبطان وحدهما.",
      bodyEn: "The AI reads each contract. Plain, tested rules link the customer contract to the vendor behind it and list every gap, with the clause.",
      bodyAr: "الذكاء الاصطناعي يقرأ كل عقد، وقواعد مختبَرة تربط عقد العميل بالمورّد الذي يقف خلفه وتسرد كل فجوة مع بندها.",
      img: `/images/app-upload-${lang}.jpg`,
      altEn: "Two uploaded contracts read and connected, with four gaps listed",
      altAr: "عقدان مرفوعان تمت قراءتهما وربطهما مع أربع فجوات",
    },
    {
      id: "time",
      titleEn: "Count to the date that binds, not the one in the spreadsheet.",
      titleAr: "احسب من التاريخ الذي يُلزمك، لا من تاريخ الجدول.",
      bodyEn: "Arabic text that prevails, Hijri calendars, registered-mail notices. Drag across 180 days and watch what renews.",
      bodyAr: "نص عربي يسود، وتقويم هجري، وإشعارات بالبريد المسجّل. اسحب عبر 180 يوماً وشاهد ما يتجدد.",
      img: `/images/app-time-${lang}.jpg`,
      altEn: "Renewals timeline with Gregorian and Hijri dates",
      altAr: "الشريط الزمني للتجديدات بالتاريخين الميلادي والهجري",
    },
    {
      id: "clauses",
      titleEn: "Ask in Arabic or English. Get the clause, side by side.",
      titleAr: "اسأل بالعربية أو الإنجليزية. يصلك البند بالنصين.",
      bodyEn: "Your question becomes a filter you can read and edit, tied to the exact clause in both languages. Not a paragraph of chat.",
      bodyAr: "يتحول سؤالك إلى فلتر تقرؤه وتعدّله، مرتبط بالبند نفسه باللغتين. لا فقرة محادثة.",
      img: "/images/app-clauses-en.jpg",
      altEn: "Clause search showing Arabic and English clauses side by side",
      altAr: "البحث في البنود يعرض النص العربي والإنجليزي جنباً إلى جنب",
    },
  ];

  return (
    <div className="lp min-h-screen" data-testid="landing-page">
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <img
          src="/images/riyadh-night.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-20 h-[880px] w-full object-cover opacity-90"
          style={{ objectPosition: "50% 60%" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-[880px]"
          style={{ background: "linear-gradient(180deg, rgba(6,10,19,0.35) 0%, rgba(6,10,19,0.6) 40%, rgba(6,10,19,0.82) 70%, #060a13 100%)" }}
        />

        <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5">
          <span className="text-xl font-bold tracking-tight">
            Signit<span style={{ color: "var(--lp-teal)" }}>.</span>
          </span>
          <nav className="hidden items-center gap-8 text-sm md:flex" style={muted}>
            <a href="#features" className="hover:text-white">{t(locale, "Product", "المنتج")}</a>
            <a href="#roles" className="hover:text-white">{t(locale, "Roles", "الأدوار")}</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-testid="locale-toggle-landing"
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium hover:bg-white/10"
              style={{ borderColor: "var(--lp-line)" }}
            >
              <Globe size={13} strokeWidth={1.6} />
              {ar ? "EN" : "عربي"}
            </button>
            <button
              type="button"
              data-testid="launch-workspace-cta"
              onClick={onEnterWorkspace}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition hover:brightness-110"
              style={{ backgroundColor: "var(--lp-teal)", color: "var(--lp-teal-ink)" }}
            >
              <span>{t(locale, "Launch Live Workspace", "جرّب المنصة الآن")}</span>
              <ArrowRight size={13} strokeWidth={2.2} className="rtl:scale-x-[-1]" />
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-6 pt-20 text-center sm:pt-28">
          <h1 className="lp-h lp-rise mx-auto max-w-[17ch] text-[clamp(2.7rem,6.6vw,5.6rem)]">
            {t(locale, "Know what your contracts really promise.", "اعرف ما تعِد به عقودك فعلاً.")}
          </h1>
          <p className="lp-rise mx-auto mt-6 max-w-[54ch] text-lg leading-relaxed sm:text-xl" style={{ ...muted, animationDelay: "120ms" }}>
            {t(
              locale,
              "Signit links every customer contract to the vendor contract behind it, counts deadlines to the clause that binds, and gives each risk an owner.",
              "يربط Signit كل عقد عميل بعقد المورّد الذي يقف خلفه، ويحسب المواعيد من البند الذي يُلزم، ويمنح كل خطر مسؤولاً عنه."
            )}
          </p>
          <div className="lp-rise mt-9 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "220ms" }}>
            <button
              type="button"
              data-testid="hero-launch-cta"
              onClick={onEnterWorkspace}
              className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold transition hover:brightness-110"
              style={{ backgroundColor: "var(--lp-teal)", color: "var(--lp-teal-ink)" }}
            >
              <span>{t(locale, "Open the live workspace", "افتح مساحة العمل الحيّة")}</span>
              <ArrowRight size={16} strokeWidth={2.2} className="rtl:scale-x-[-1]" />
            </button>
            <a
              href="#roles"
              className="inline-flex items-center rounded-full border px-7 py-3.5 text-sm font-medium hover:bg-white/10"
              style={{ borderColor: "rgba(255,255,255,0.22)" }}
            >
              {t(locale, "Choose a role", "اختر دوراً")}
            </a>
          </div>

          <div className="mx-auto mt-16 max-w-6xl sm:mt-20">
            <Shot
              tilt
              eager
              src={`/images/app-deps-${lang}.jpg`}
              alt={t(locale, "Dependencies and Risk: three customer contracts against the vendor behind them, gaps in red", "الترابط والمخاطر: ثلاثة عقود عملاء مقابل المورّد الذي يقف خلفها، والفجوات بالأحمر")}
            />
          </div>
        </div>

        {/* Three proof lines from the test portfolio */}
        <div className="mx-auto mt-20 grid max-w-6xl gap-10 px-6 pb-8 sm:grid-cols-3 sm:gap-0">
          {[
            {
              big: <SarAmount amount={3600000} locale={locale} />,
              en: "promised to a bank customer and not covered by the vendor behind it.",
              ar: "التزمتَ بها لعميل مصرفي ولا يغطيها المورّد الذي يقف خلفه.",
            },
            {
              big: t(locale, "30 days", "30 يوماً"),
              en: "how late the spreadsheet date is against the binding Arabic clause.",
              ar: "تأخّر تاريخ الجدول عن البند العربي الحاكم.",
            },
            {
              big: t(locale, "4 gaps", "4 فجوات"),
              en: "found between two PDFs the system had just read.",
              ar: "وُجدت بين ملفّي PDF قرأهما النظام للتو.",
            },
          ].map((p, i) => (
            <div key={i} className={`sm:px-8 ${i > 0 ? "sm:border-s" : ""}`} style={{ borderColor: "var(--lp-line)" }}>
              <div className="text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--lp-teal)" }}>{p.big}</div>
              <p className="mt-2 text-sm leading-relaxed" style={muted}>{t(locale, p.en, p.ar)}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto max-w-6xl px-6 text-xs sm:px-14" style={{ color: "rgba(163,175,191,0.8)" }}>
          {t(locale, "Figures from the test portfolio: 16 invented contracts of Sawari Managed Services, Riyadh.", "الأرقام من المحفظة التجريبية: 16 عقداً مُختلقاً لشركة سواري للخدمات المدارة، الرياض.")}
        </p>
      </section>

      {/* FEATURES: big real screens, one idea each */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-28">
        {features.map((f, i) => (
          <div key={f.id} className={`grid items-center gap-10 lg:grid-cols-12 lg:gap-14 ${i > 0 ? "mt-32" : ""}`}>
            <div className={`lg:col-span-4 ${i % 2 === 1 ? "lg:order-2" : ""}`}>
              <h2 className="lp-h text-[clamp(1.9rem,3.4vw,2.8rem)]">{t(locale, f.titleEn, f.titleAr)}</h2>
              <p className="mt-5 text-base leading-relaxed" style={muted}>{t(locale, f.bodyEn, f.bodyAr)}</p>
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline hover:underline-offset-4"
                style={{ color: "var(--lp-teal)" }}
              >
                {t(locale, "Try it in the workspace", "جرّبه في مساحة العمل")}
                <ArrowRight size={14} strokeWidth={2.2} className="rtl:scale-x-[-1]" />
              </button>
            </div>
            <div className={`lg:col-span-8 ${i % 2 === 1 ? "lg:order-1" : ""}`}>
              <Shot src={f.img} alt={t(locale, f.altEn, f.altAr)} />
            </div>
          </div>
        ))}
      </section>

      {/* RIYADH BAND: the honesty statement */}
      <section className="relative isolate overflow-hidden">
        <img
          src="/images/riyadh-kingdom-dusk.jpg"
          alt={t(locale, "The Kingdom Centre tower in Riyadh at dusk", "برج المملكة في الرياض وقت الغروب")}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          style={{ objectPosition: "50% 35%" }}
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: "linear-gradient(180deg, #060a13 0%, rgba(6,10,19,0.55) 30%, rgba(6,10,19,0.6) 70%, #060a13 100%)" }} />
        <div className="mx-auto max-w-4xl px-6 py-40 text-center sm:py-52">
          <p className="lp-h text-[clamp(2rem,4.6vw,3.6rem)]">
            {t(locale, "The AI reads. Tested rules do the math.", "الذكاء الاصطناعي يقرأ. والقواعد المختبَرة تحسب.")}
          </p>
          <p className="mx-auto mt-6 max-w-[52ch] text-lg leading-relaxed" style={{ color: "rgba(232,238,246,0.88)" }}>
            {t(
              locale,
              "Every date and riyal is computed by code with tests. What the AI cannot read is disclosed, never guessed.",
              "كل تاريخ وكل ريال تحسبه شيفرة مختبَرة. وما لا يستطيع الذكاء الاصطناعي قراءته يُعلَن، ولا يُخمَّن أبداً."
            )}
          </p>
        </div>
      </section>

      {/* ROLES */}
      <section id="roles" className="mx-auto max-w-7xl px-6 py-28">
        <h2 className="lp-h max-w-[20ch] text-[clamp(2rem,4vw,3.2rem)]">
          {t(locale, "Open it as the person who asks.", "افتحها بصفة من يطرح السؤال.")}
        </h2>
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl md:grid-cols-3" style={{ backgroundColor: "var(--lp-line)" }}>
          {orderedPersonas.map((pid) => {
            const p = PERSONAS[pid];
            const q = QUESTIONS[pid];
            return (
              <button
                key={pid}
                type="button"
                data-testid={`landing-enter-${pid}`}
                onClick={() => loginAs(pid)}
                className="group flex min-h-[260px] flex-col justify-between p-8 text-start transition-colors hover:bg-[#0c1424]"
                style={{ backgroundColor: "var(--lp-bg)" }}
              >
                <span className="text-xl font-semibold leading-snug sm:text-2xl">
                  {q ? t(locale, `“${q.en}”`, `«${q.ar}»`) : t(locale, p.focusEn, p.focusAr)}
                </span>
                <span className="mt-8 flex items-end justify-between gap-4">
                  <span>
                    <span className="block text-sm font-semibold">{t(locale, p.nameEn, p.nameAr)}</span>
                    <span className="block text-sm" style={muted}>{t(locale, p.roleEn, p.roleAr)}</span>
                  </span>
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition group-hover:brightness-110"
                    style={{ backgroundColor: "var(--lp-teal)", color: "var(--lp-teal-ink)" }}
                  >
                    <ArrowRight size={18} strokeWidth={2.2} className="rtl:scale-x-[-1]" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <footer className="border-t py-10 text-sm" style={{ borderColor: "var(--lp-line)", color: "var(--lp-muted)" }}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-6 px-6">
          <p className="max-w-2xl leading-relaxed">
            {t(
              locale,
              "A prototype for the Signit AI Product Manager assignment. The portfolio is invented, role sign-in is a demo, and workspace state lives in your browser.",
              "نموذج أولي لمهمة مدير المنتج للذكاء الاصطناعي في Signit. المحفظة مُختلقة، وتسجيل الدخول بالأدوار تجريبي، وحالة مساحة العمل تبقى في متصفحك."
            )}
          </p>
          <div className="text-xs leading-relaxed sm:text-end">
            <div dir={ar ? "rtl" : "ltr"} className="font-mono-num">{TODAY_ISO} · {ar ? TODAY_HIJRI_AR : TODAY_HIJRI}</div>
            <div className="mt-1">{t(locale, "Photographs from Unsplash, free licence.", "الصور من Unsplash بترخيص مجاني.")}</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
