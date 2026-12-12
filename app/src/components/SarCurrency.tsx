"use client";

import type { Locale } from "@/types/domain";

export const SAMA_RIYAL_PATHS = [
  "M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z",
  "M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z",
] as const;

export function RiyalSymbol({ className = "h-[0.82em] w-auto" }: { className?: string }) {
  return (
    <svg
      data-symbol="sar"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1124.14 1256.39"
      fill="currentColor"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
    >
      <path d={SAMA_RIYAL_PATHS[0]} />
      <path d={SAMA_RIYAL_PATHS[1]} />
    </svg>
  );
}

interface SarAmountProps {
  amount: number;
  locale: Locale;
  perYear?: boolean;
  prefix?: string;
  className?: string;
}

export function SarAmount({ amount, locale, perYear = false, prefix, className = "" }: SarAmountProps) {
  const formatted = amount.toLocaleString("en-US");
  const core = (
    <span
      dir="ltr"
      className={`font-mono-num inline-flex items-center gap-[0.26em] whitespace-nowrap ${perYear ? "" : className}`}
    >
      {prefix ? <span>{prefix}</span> : null}
      <RiyalSymbol />
      <span className="sr-only">SAR </span>
      <span>{formatted}</span>
    </span>
  );

  if (!perYear) return core;

  return (
    <span className={`inline-flex items-baseline gap-1 whitespace-nowrap ${className}`}>
      {core}
      <span className="text-[0.85em] opacity-80">{locale === "ar" ? "/ سنة" : "/yr"}</span>
    </span>
  );
}

interface SarRangeProps {
  min: number;
  max: number;
  className?: string;
}

export function SarRange({ min, max, className = "" }: SarRangeProps) {
  return (
    <span
      dir="ltr"
      className={`font-mono-num inline-flex items-center gap-[0.26em] whitespace-nowrap ${className}`}
    >
      <RiyalSymbol />
      <span className="sr-only">SAR </span>
      <span>
        {min.toLocaleString("en-US")} – {max.toLocaleString("en-US")}
      </span>
    </span>
  );
}

export function RichRiyalText({ text }: { text: string }) {
  const parts = text.split(/(ر\.س)/g);
  return (
    <>
      {parts.map((part, i) =>
        part === "ر.س" ? (
          <span key={i} className="inline-flex items-center align-baseline">
            <span className="sr-only">SAR</span>
            <RiyalSymbol className="mx-[0.2em] h-[0.82em] w-auto translate-y-[0.06em]" />
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
