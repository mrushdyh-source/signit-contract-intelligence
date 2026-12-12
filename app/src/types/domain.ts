import { z } from "zod";

export const TODAY_ISO = "2026-12-10" as const;
export const TODAY_HIJRI = "1448-07-01 AH" as const;
export const TODAY_HIJRI_AR = "1 رجب 1448 هـ" as const;

export type Locale = "en" | "ar";
export type PersonaId = "noura" | "khalid" | "faisal";

export type ContractDirection = "revenue" | "expense";
export type StandardContractCategory =
  | "hosting"
  | "customer_managed_it"
  | "cybersecurity"
  | "lease"
  | "procurement_supply"
  | "cloud_saas"
  | "telecom"
  | "subcontractor"
  | "software_license"
  | "insurance"
  | "compliance_audit";

export type ContractCategory = StandardContractCategory | (string & {});

export type VerificationState = "verified" | "needs_review" | "excluded_scan";
export type RescanRequestStatus = "sent" | "in_progress" | "uploaded_clean" | "unavailable";
export type GoverningLanguage = "ar" | "en" | "unreadable";
export type DataResidencyStatus = "ksa_only" | "outside_ksa" | "silent" | "na" | "unreadable";
export type DeliveryMethod = "registered_mail" | "courier_or_email" | "email" | "ejar_and_mail" | "etimad" | "unreadable";

export interface BilingualText {
  ar: string;
  en: string;
}

export interface BilingualClause {
  id: string; // e.g., "CNT-01-CL-14.1"
  clauseNumber: string; // e.g., "Clause 14.1"
  topic: "sla" | "residency" | "notice" | "renewal" | "force_majeure" | "breach_notice" | "compliance" | "fee" | "precedence" | "liability";
  title: BilingualText;
  textAr: string;
  textEn: string;
  governingLang: GoverningLanguage;
  precedenceClauseRef?: string;
  confidence: number; // 0..1
  flaggedForLegal: boolean;
  hasArEnMismatch?: boolean;
  mismatchNote?: BilingualText;
  supersededBy?: {
    contractId: string;
    clauseNumber: string;
    effectiveDate: string;
  };
  hijriDateNote?: {
    hijriStart?: string;
    hijriEnd?: string;
    hijriNoticeCutoff?: string;
    gregorianCutoff?: string;
  };
}

export interface SlaTier {
  outageHours: 4 | 9 | 24;
  uptimePct: number;
  creditPct: number;
}

export interface Obligation {
  id: string;
  contractId: string;
  clauseNumber: string;
  title: BilingualText;
  ownerName: BilingualText;
  ownerRole: "legal" | "procurement" | "cfo" | "it_ops";
  dueDate: string; // YYYY-MM-DD
  hijriDueDate?: string;
  category: "notice_cutoff" | "credit_claim" | "compliance_cert" | "residency_gap" | "sla_gap" | "renewal_quote";
  status: "pending" | "in_progress" | "done" | "escalated";
  verifiedByLegal: boolean;
  confidence: number;
  amountSar?: number;
  plainLanguageNote?: BilingualText;
  sourceNote?: BilingualText;
}

export interface AmbiguousReading {
  id: string;
  contractId: string;
  clauseNumber: string;
  title: BilingualText;
  selectedReading: "undecided" | "A" | "B";
  readingA: {
    label: BilingualText;
    summary: BilingualText;
    recoveryMultiplier: number; // 0
  };
  readingB: {
    label: BilingualText;
    summary: BilingualText;
    recoveryMultiplier: number; // 1 (contingent)
  };
  legalRationale: string;
  decidedBy?: string;
  decidedAt?: string;
}

export interface Contract {
  id: string; // CNT-01..CNT-16 or IMP-01..03
  direction: ContractDirection;
  title: BilingualText;
  counterparty: BilingualText;
  category: ContractCategory;
  categoryLabel?: BilingualText;
  annualSar: number; // 0 for excluded_scan; delta for amendment CNT-06
  monthlySar: number;
  excludedMaterialitySar?: number; // 420000 for CNT-08
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  hijriStart?: string;
  hijriEnd?: string;
  governingLang: GoverningLanguage;
  precedenceClause: string;
  noticeDaysGoverning: number | null;
  noticeDaysAlternate?: number | null;
  noticeCutoffDate: string | null; // YYYY-MM-DD
  noticeCutoffHijri?: string;
  spreadsheetNaiveCutoffDate?: string | null; // e.g., 2027-02-19 for CNT-01
  deliveryMethod: DeliveryMethod;
  deliveryClauseRef: string;
  autoRenewYears: number;
  autoRenewUpliftPct: number;
  dataResidency: DataResidencyStatus;
  residencyDetail: BilingualText;
  residencyClauseRef?: string;
  breachNoticeHours?: number | null;
  breachNoticeFramework?: "SAMA" | "PDPL" | "NCA" | "INSURER" | "NONE";
  slaUptimePct?: number | null;
  slaTiers?: SlaTier[];
  verificationState: VerificationState;
  ocrConfidence?: number;
  reScanRequested?: boolean;
  reScanRequestedTo?: {
    name: string;
    role: string;
    email?: string;
    requestedAt: string;
    dispatchId?: string;
    status?: RescanRequestStatus;
    updatedAt?: string;
  };
  amendsContractId?: string;
  liabilityCapSar?: number | null;
  /** Other companies this contract names (subcontractor / end customer). Only set for uploaded contracts. */
  relatedParties?: string[];
  clauses: BilingualClause[];
  obligations: Obligation[];
}

export interface ContractLink {
  id: string;
  downstreamContractId: string; // Customer contract (e.g., CNT-02)
  upstreamContractId: string; // Vendor contract (e.g., CNT-01)
  serviceName: BilingualText;
  status: "confirmed" | "pending" | "rejected";
  matchReason: BilingualText;
  confidence: number;
  gaps: Array<{
    type: "sla_gap" | "residency_mismatch" | "breach_notice_gap" | "liability_gap";
    severity: "high" | "medium";
    summary: BilingualText;
    downstreamClause: string;
    upstreamClause: string;
  }>;
  confirmedBy?: string;
}

export type FilterField =
  | "category"
  | "dataResidency"
  | "governingLang"
  | "hasArEnMismatch"
  | "annualSar"
  | "noticeDaysGoverning"
  | "liabilityCapSar"
  | "daysToNoticeCutoff" // derived: days from TODAY_ISO to noticeCutoffDate; passed cutoffs never match
  | "verificationState"
  | "direction";

export type FilterOperator = "eq" | "neq" | "gte" | "lte";

export interface FilterChip {
  id: string;
  field: FilterField;
  operator: FilterOperator;
  value: string | number | boolean;
  source: "ai" | "user" | "preset";
}

export interface PinnedWatch {
  id: string;
  title: string;
  titleAr?: string;
  query: string;
  queryAr?: string;
  chips: FilterChip[];
  createdAt: string;
}

export interface MajedTask {
  id: string;
  contractId: string;
  clauseNumber: string;
  kind: "day1_setup" | "credit_claim" | "liability_gap" | "residency_review" | "renewal_notice" | "custom_action";
  title: BilingualText;
  body: BilingualText;
  plainCreditExplainer: BilingualText;
  amountSar?: number;
  dueDate: string;
  daysLeft: number;
  verifiedByLegal: boolean;
  status: "pending" | "on_it" | "done" | "reassigned" | "escalated";
  updatedAt?: string;
  assigneeName?: string;
  assigneeRole?: string;
  assigneeEmail?: string;
  dispatchId?: string;
  dispatchChannel?: "teams" | "email";
  dispatchedAt?: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: PersonaId | "majed" | "system";
  action: string;
  detail: string;
  detailAr?: string;
}

export interface VaultImportItem {
  id: string; // IMP-01, IMP-02, IMP-03
  fileName: string;
  sourceLabel: BilingualText;
  signedDate: string;
  fileSizeKb: number;
  pageCount: number;
  ocrConfidence: number;
  rawTextExcerpt: string;
  contractPayload: Contract;
  suggestedLink?: ContractLink;
  triageSummary: {
    totalExtracted: number;
    autoVerifiedCount: number;
    flaggedForLegalCount: number;
  };
}

export const ContractZodSchema = z.object({
  id: z.string().min(4),
  direction: z.enum(["revenue", "expense"]),
  annualSar: z.number().min(0),
  monthlySar: z.number().min(0),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  governingLang: z.enum(["ar", "en", "unreadable"]),
  verificationState: z.enum(["verified", "needs_review", "excluded_scan"]),
  clauses: z.array(z.any()),
});
