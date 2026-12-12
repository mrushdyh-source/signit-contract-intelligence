"use client";

import { ArrowLeft, ArrowRight, Globe } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { PERSONAS, t } from "@/lib/i18n";
import { PersonaId, TODAY_HIJRI, TODAY_HIJRI_AR } from "@/types/domain";

interface LoginViewProps {
  onBackToLanding?: () => void;
}

// Same dark, photo-led world as the landing page, so the hand-off from site to product feels like one product.
export function LoginView({ onBackToLanding }: LoginViewProps) {
  const { locale, setLocale, loginAs } = useAppStore();
  const ar = locale === "ar";
  const ordered: PersonaId[] = ["noura", "khalid", "faisal"];
  const muted = { color: "var(--lp-muted)" };

  return (
    <div className="lp relative min-h-screen overflow-hidden" data-testid="login-screen">
      <img
        src="/images/riyadh-night.jpg"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-60"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(90deg, rgba(6,10,19,0.55) 0%, rgba(6,10,19,0.82) 45%, #060a13 75%)" }}
      />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6 lg:px-10">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <span className="text-lg font-bold tracking-tight">
              Signit<span style={{ color: "var(--lp-teal)" }}>.</span>
            </span>
            {onBackToLanding && (
              <button
                type="button"
                data-testid="back-to-landing-btn"
                onClick={onBackToLanding}
                className="inline-flex items-center gap-1.5 text-sm hover:text-white"
                style={muted}
              >
                <ArrowLeft size={14} strokeWidth={1.8} className="rtl:scale-x-[-1]" />
                {t(locale, "Back to overview", "العودة للصفحة الرئيسية")}
              </button>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span dir={ar ? "rtl" : "ltr"} className="font-mono-num hidden sm:inline" style={muted}>
              {ar ? `10 ديسمبر 2026 · ${TODAY_HIJRI_AR}` : `10 Dec 2026 · ${TODAY_HIJRI}`}
            </span>
            <button
              type="button"
              data-testid="locale-toggle-login"
              onClick={() => setLocale(ar ? "en" : "ar")}
              className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium hover:bg-white/10"
              style={{ borderColor: "var(--lp-line)" }}
            >
              <Globe size={14} strokeWidth={1.6} />
              {ar ? "EN" : "عربي"}
            </button>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-12 lg:gap-16">
          <div className="lp-rise lg:col-span-6">
            <p className="text-sm font-medium" style={{ color: "var(--lp-teal)" }}>
              {t(locale, "Sawari Managed Services · Riyadh", "سواري للخدمات المدارة · الرياض")}
            </p>
            <h1 className="lp-h mt-4 text-[clamp(2.2rem,4.4vw,3.6rem)]">
              {t(locale, "Who is signing in today?", "اختر حسابك للدخول")}
            </h1>
            <p className="mt-5 max-w-[46ch] text-lg leading-relaxed" style={muted}>
              {t(
                locale,
                "Every role sees the same contracts, with the questions that role is asked most put first.",
                "كل دور يرى العقود نفسها، وتظهر أولاً الأسئلة التي تُطرح عليه أكثر من غيرها."
              )}
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="space-y-3">
              {ordered.map((pid, i) => {
                const p = PERSONAS[pid];
                return (
                  <button
                    key={pid}
                    type="button"
                    data-testid={`login-as-${pid}`}
                    onClick={() => loginAs(pid)}
                    className="lp-rise group flex w-full items-center gap-4 rounded-2xl border p-5 text-start transition-colors hover:border-[var(--lp-teal)] hover:bg-white/[0.06]"
                    style={{ borderColor: "var(--lp-line)", backgroundColor: "rgba(255,255,255,0.03)", animationDelay: `${120 + i * 80}ms` }}
                  >
                    <span
                      className="font-mono-num flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                      style={{ backgroundColor: "rgba(45,212,191,0.12)", color: "var(--lp-teal)" }}
                    >
                      {p.monogram}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold">{t(locale, p.nameEn, p.nameAr)}</span>
                      <span className="mt-0.5 block text-sm" style={{ color: "var(--lp-teal)" }}>
                        {t(locale, p.roleEn, p.roleAr)}
                      </span>
                      <span className="mt-1.5 block text-sm leading-snug" style={muted}>
                        {t(locale, p.focusEn, p.focusAr)}
                      </span>
                    </span>
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors group-hover:border-transparent group-hover:bg-[var(--lp-teal)] group-hover:text-[var(--lp-teal-ink)]"
                      style={{ borderColor: "var(--lp-line)" }}
                    >
                      <ArrowRight size={17} strokeWidth={1.8} className="rtl:scale-x-[-1]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
