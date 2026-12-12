import { TODAY_ISO } from "@/types/domain";

const MS_PER_DAY = 86_400_000;

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDaysIso(iso: string, days: number): string {
  const dt = parseIsoDate(iso);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function daysBetweenIso(fromIso: string, toIso: string): number {
  const a = parseIsoDate(fromIso).getTime();
  const b = parseIsoDate(toIso).getTime();
  return Math.round((b - a) / MS_PER_DAY);
}

export function daysFromToday(targetIso: string, todayIso: string = TODAY_ISO): number {
  return daysBetweenIso(todayIso, targetIso);
}

/**
 * Deterministic Umm al-Qura Hijri date formatter using Node/Browser Intl API.
 * Uses Latin numerals (-nu-latn) to match Readex Pro tabular numerals across the UI.
 */
export function formatUmmAlQura(iso: string, locale: "en" | "ar" = "en"): string {
  const dt = parseIsoDate(iso);
  try {
    const fmt = new Intl.DateTimeFormat(
      locale === "ar" ? "ar-SA-u-ca-islamic-umalqura-nu-latn" : "en-u-ca-islamic-umalqura",
      { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }
    );
    return fmt.format(dt);
  } catch {
    return iso;
  }
}

/**
 * Readable Gregorian date formatter (e.g., "10 ديسمبر 2026" / "10 Dec 2026").
 */
export function formatGregorianReadable(iso: string, locale: "en" | "ar" = "en"): string {
  const dt = parseIsoDate(iso);
  try {
    const fmt = new Intl.DateTimeFormat(
      locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB",
      { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }
    );
    return fmt.format(dt);
  } catch {
    return iso;
  }
}

export interface HijriDriftComparison {
  hijriCutoff: string;
  exactGregorianCutoff: string;
  naiveGregorianEnd: string;
  naiveDriftDays: number;
}

/**
 * Computes the exact drift between a Hijri 3-year lease (CNT-07: 1446-01-01 -> 1448-12-30 AH)
 * and a naive Gregorian "+3 years" spreadsheet calculation.
 */
export function computeHijriDrift(startIso: string, exactEndIso: string, exactCutoffIso: string, hijriCutoff: string): HijriDriftComparison {
  const [y, m, d] = startIso.split("-").map(Number);
  const naiveGregorianEnd = `${y + 3}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const naiveDriftDays = daysBetweenIso(exactEndIso, naiveGregorianEnd);
  return {
    hijriCutoff,
    exactGregorianCutoff: exactCutoffIso,
    naiveGregorianEnd,
    naiveDriftDays,
  };
}
