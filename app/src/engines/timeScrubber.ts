import { Contract, TODAY_ISO } from "@/types/domain";
import { addDaysIso, daysBetweenIso } from "./dateCalendar";

export interface ScrubberItem {
  contractId: string;
  titleAr: string;
  titleEn: string;
  counterpartyAr: string;
  counterpartyEn: string;
  annualSar: number;
  cutoffDate: string;
  cutoffHijri?: string;
  daysUntilCutoffFromScrub: number;
  daysUntilCutoffFromToday: number;
  statusAtScrubDate: "locked_in" | "urgent_window" | "decidable";
  verificationState: Contract["verificationState"];
  hasArEnMismatch: boolean;
  autoRenewUpliftPct: number;
  autoRenewYears: number;
  autoRenewHikeSar: number;
}

export interface ScrubberSnapshot {
  scrubDayOffset: number;
  scrubDateIso: string;
  grossPortfolioSar: number;
  readablePortfolioSar: number;
  readableCount: number;
  totalCount: number;
  excludedScanCount: number;
  excludedMaterialitySar: number;
  verifiedCount: number;
  verifiedSar: number;
  needsReviewCount: number;
  uncertaintyBandSar: number; // Shrinks live as Legal verifies contracts
  lockedInSar: number;
  lockedInWithUncertaintySar: number;
  decidableSar: number;
  items: ScrubberItem[];
}

export function computeScrubberSnapshot(
  contracts: Contract[],
  scrubDayOffset: number,
  todayIso: string = TODAY_ISO
): ScrubberSnapshot {
  const clampedOffset = Math.max(0, Math.min(180, Math.round(scrubDayOffset)));
  const scrubDateIso = addDaysIso(todayIso, clampedOffset);

  const readable = contracts.filter((c) => c.verificationState !== "excluded_scan");
  const excluded = contracts.filter((c) => c.verificationState === "excluded_scan");

  const readablePortfolioSar = readable.reduce((s, c) => s + c.annualSar, 0);
  const excludedMaterialitySar = excluded.reduce((s, c) => s + (c.excludedMaterialitySar ?? 0), 0);
  const grossPortfolioSar = readablePortfolioSar + excludedMaterialitySar;

  const verified = readable.filter((c) => c.verificationState === "verified");
  const needsReview = readable.filter((c) => c.verificationState === "needs_review");

  const verifiedSar = verified.reduce((s, c) => s + c.annualSar, 0);
  const uncertaintyBandSar = needsReview.reduce((s, c) => s + c.annualSar, 0);

  let lockedInSar = 0;
  let decidableSar = 0;
  const items: ScrubberItem[] = [];

  for (const c of readable) {
    if (!c.noticeCutoffDate || c.direction !== "expense") continue;
    const daysFromScrub = daysBetweenIso(scrubDateIso, c.noticeCutoffDate);
    const daysFromToday = daysBetweenIso(todayIso, c.noticeCutoffDate);
    // Track expense contracts with cutoff within the 180-day window (or already passed)
    if (daysFromToday > 210) continue;

    let statusAtScrubDate: ScrubberItem["statusAtScrubDate"] = "decidable";
    if (daysFromScrub <= 0) {
      statusAtScrubDate = "locked_in";
      lockedInSar += c.annualSar;
    } else if (daysFromScrub <= 30) {
      statusAtScrubDate = "urgent_window";
      decidableSar += c.annualSar;
    } else {
      statusAtScrubDate = "decidable";
      decidableSar += c.annualSar;
    }

    const autoRenewHikeSar = Math.round(c.annualSar * (c.autoRenewUpliftPct / 100) * Math.max(1, c.autoRenewYears));

    items.push({
      contractId: c.id,
      titleAr: c.title.ar,
      titleEn: c.title.en,
      counterpartyAr: c.counterparty.ar,
      counterpartyEn: c.counterparty.en,
      annualSar: c.annualSar,
      cutoffDate: c.noticeCutoffDate,
      cutoffHijri: c.noticeCutoffHijri,
      daysUntilCutoffFromScrub: daysFromScrub,
      daysUntilCutoffFromToday: daysFromToday,
      statusAtScrubDate,
      verificationState: c.verificationState,
      hasArEnMismatch: c.clauses.some((cl) => Boolean(cl.hasArEnMismatch)),
      autoRenewUpliftPct: c.autoRenewUpliftPct,
      autoRenewYears: c.autoRenewYears,
      autoRenewHikeSar,
    });
  }

  items.sort((a, b) => a.daysUntilCutoffFromToday - b.daysUntilCutoffFromToday);

  return {
    scrubDayOffset: clampedOffset,
    scrubDateIso,
    grossPortfolioSar,
    readablePortfolioSar,
    readableCount: readable.length,
    totalCount: contracts.length,
    excludedScanCount: excluded.length,
    excludedMaterialitySar,
    verifiedCount: verified.length,
    verifiedSar,
    needsReviewCount: needsReview.length,
    uncertaintyBandSar,
    lockedInSar,
    lockedInWithUncertaintySar: lockedInSar + uncertaintyBandSar,
    decidableSar,
    items,
  };
}
