import { FilterChip } from "@/types/domain";

export type AiTaskType = "search" | "whatif" | "extract";
export type ProviderName = "groq" | "gemini" | "alibaba" | "sambanova" | "cloudflare" | "deterministic" | "scripted";

export interface LmMessage {
  role: "system" | "user";
  content: string;
}

export interface LmCallOptions {
  task: AiTaskType;
  messages: LmMessage[];
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
  /** A PDF sent as-is to a model that reads PDFs natively (Gemini); others get the text messages only. */
  pdfBase64?: string;
}

export interface LmCallResult {
  text: string;
  provider: ProviderName;
  model: string;
  latencyMs: number;
  cached: boolean;
  estimatedCostUsd: number;
  fallbackUsed: boolean;
  demoLoadNotice?: { ar: string; en: string };
}

export interface LmAdapter {
  complete(options: LmCallOptions): Promise<LmCallResult>;
}

export interface ApiMeta {
  provider: ProviderName;
  model: string;
  latencyMs: number;
  cached: boolean;
  fallbackUsed: boolean;
  demoLoadNotice?: { ar: string; en: string };
  injectionFlagged?: boolean;
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data: T;
  meta: ApiMeta;
  error?: string;
}

export interface SearchParseOutput {
  chips: FilterChip[];
  keywords?: string[];
  explanationEn: string;
  explanationAr: string;
}

export interface WhatIfAffectedContract {
  contractId: string;
  clauseNumber: string;
  impactSummaryEn: string;
  impactSummaryAr: string;
  quotedExcerpt: string;
}

export interface WhatIfScanOutput {
  scenarioSummaryEn: string;
  scenarioSummaryAr: string;
  affected: WhatIfAffectedContract[];
  silentContractIds: string[];
  disclaimerEn: string;
  disclaimerAr: string;
}

export interface ExtractOutput {
  status: "extracted" | "excluded_scan";
  titleEn: string;
  titleAr: string;
  counterpartyEn: string;
  counterpartyAr: string;
  category?: string;
  categoryLabelEn?: string;
  categoryLabelAr?: string;
  direction?: "revenue" | "expense";
  annualSar?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  governingLang: "ar" | "en" | "unreadable";
  precedenceClause: string;
  dataResidency: "ksa_only" | "outside_ksa" | "silent" | "na" | "unreadable";
  breachNoticeHours: number | null;
  slaUptimePct: number | null;
  noticeDaysGoverning: number | null;
  /** Notice days stated in the non-governing language, when it differs (e.g. English 60 vs Arabic 90). */
  noticeDaysAlternate?: number | null;
  liabilityCapSar?: number | null;
  autoRenewYears?: number | null;
  autoRenewUpliftPct?: number | null;
  deliveryMethod?: "registered_mail" | "email" | "courier_or_email" | null;
  /** Other companies this contract depends on or serves (subcontractor, end customer), in English. */
  relatedParties?: string[];
  /** Short verbatim quotes; quoteVerified = the English quote was found in the document text. */
  clauses?: ExtractedClause[];
  commitmentsCount: number;
  autoVerifiedCount: number;
  flaggedForLegalCount: number;
  flaggedReasons: string[];
}

export interface ExtractedClause {
  topic: "sla" | "residency" | "breach_notice" | "liability" | "notice" | "renewal" | "fee" | "precedence";
  clauseNumber: string;
  quoteEn: string;
  quoteAr: string;
  quoteVerified: boolean;
}
