import { BilingualClause, Contract, FilterChip } from "@/types/domain";
import { daysFromToday } from "@/engines/dateCalendar";

export interface ClauseSearchHit {
  contract: Contract;
  matchedClause: BilingualClause | null;
  matchScore: number;
  matchType: "filter" | "exact" | "synonym";
  matchedTerms: string[];
}

export interface ClauseSearchResult {
  totalSearched: number;
  readableSearched: number;
  hits: ClauseSearchHit[];
  exactHitCount: number;
  synonymHitCount: number;
  excludedScans: Contract[];
  excludedMaterialitySar: number;
  silentContracts: Contract[];
}

function evaluateChip(contract: Contract, chip: FilterChip): boolean {
  const { field, operator, value } = chip;

  let actual: string | number | boolean | null = null;
  switch (field) {
    case "category":
      actual = contract.category;
      break;
    case "dataResidency":
      actual = contract.dataResidency;
      break;
    case "governingLang":
      actual = contract.governingLang;
      break;
    case "hasArEnMismatch":
      actual = contract.clauses.some((cl) => Boolean(cl.hasArEnMismatch));
      break;
    case "annualSar":
      actual = contract.annualSar;
      break;
    case "noticeDaysGoverning":
      actual = contract.noticeDaysGoverning;
      break;
    case "liabilityCapSar":
      actual = contract.liabilityCapSar ?? null;
      break;
    case "daysToNoticeCutoff": {
      if (!contract.noticeCutoffDate) break;
      const days = daysFromToday(contract.noticeCutoffDate);
      actual = days >= 0 ? days : null; // a passed cutoff is no longer actionable
      break;
    }
    case "verificationState":
      actual = contract.verificationState;
      break;
    case "direction":
      actual = contract.direction;
      break;
  }

  if (actual === null || actual === undefined) return false;

  if (operator === "eq") return String(actual) === String(value);
  if (operator === "neq") return String(actual) !== String(value);
  if (operator === "gte") return Number(actual) >= Number(value);
  if (operator === "lte") return Number(actual) <= Number(value);
  return true;
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // strip Arabic diacritics
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

function stripArabicPrefix(word: string): string {
  const norm = normalizeText(word);
  if (norm.length > 4 && (norm.startsWith("وال") || norm.startsWith("بال") || norm.startsWith("كال") || norm.startsWith("فال"))) {
    return norm.slice(3);
  }
  if (norm.length > 3 && (norm.startsWith("ال") || norm.startsWith("لل"))) {
    return norm.slice(2);
  }
  return norm;
}

const LEGAL_SYNONYM_GROUPS: string[][] = [
  ["غرام", "غرامه", "غرامات", "جزائي", "شرط جزائي", "خصم", "تعويض", "تعويضات", "تاخير", "عقوبه", "penalty", "penalties", "fine", "fines", "credit", "credits", "liquidated", "delay"],
  ["انقطاع", "توقف", "توافر", "مستوي الخدمه", "sla", "outage", "downtime", "uptime", "availability"],
  ["قوه قاهره", "ظرف طارئ", "قاهره", "force majeure", "excused", "third-party"],
  ["بيانات", "استضافه", "نسخ احتياطي", "البحرين", "خارج المملكه", "داخل المملكه", "residency", "hosting", "bahrain", "frankfurt", "ksa"],
  ["اختراق", "حادث امني", "سيبراني", "بلاغ", "ابلاغ", "ساما", "breach", "cyber", "incident", "sama", "pdpl", "nca"],
  ["تجديد", "اشعار", "اخطار", "انهاء", "مهله", "تلقائي", "renewal", "auto-renew", "notice", "termination", "cutoff"],
  ["سعوده", "نطاقات", "سجل تجاري", "مقاول باطن", "nitaqat", "saudization", "subcontractor", "commercial registration"],
  ["سريه", "معلومات سريه", "مسؤوليه", "سقف المسؤوليه", "confidentiality", "liability", "cap", "indemnity"],
];

function splitDirectAndSynonymTerms(rawQuery?: string, aiKeywords?: string[]): {
  directTerms: string[];
  synonymTerms: string[];
  allTerms: string[];
} {
  const directSet = new Set<string>();
  const rawWords = rawQuery ? rawQuery.split(/[\s،,./؟?]+/).filter((w) => w.length > 1) : [];
  for (const w of rawWords) {
    const norm = normalizeText(w);
    const stem = stripArabicPrefix(w);
    if (norm.length > 1) directSet.add(norm);
    if (stem.length > 1) directSet.add(stem);
  }

  const synonymSet = new Set<string>();
  const seedWords = [...rawWords, ...(aiKeywords ?? []).filter((w) => w.length > 1)];
  for (const w of seedWords) {
    const norm = normalizeText(w);
    const stem = stripArabicPrefix(w);
    if (norm.length > 1 && !directSet.has(norm)) synonymSet.add(norm);
    if (stem.length > 1 && !directSet.has(stem)) synonymSet.add(stem);
    for (const group of LEGAL_SYNONYM_GROUPS) {
      if (
        group.some((term) => {
          const nt = normalizeText(term);
          return nt === norm || nt === stem || (stem.length >= 3 && (nt.includes(stem) || stem.includes(nt)));
        })
      ) {
        for (const term of group) {
          const nt = normalizeText(term);
          if (!directSet.has(nt)) synonymSet.add(nt);
        }
      }
    }
  }

  const directTerms = Array.from(directSet);
  const synonymTerms = Array.from(synonymSet);
  return { directTerms, synonymTerms, allTerms: [...directTerms, ...synonymTerms] };
}

function expandSearchTerms(rawQuery?: string, aiKeywords?: string[]): string[] {
  return splitDirectAndSynonymTerms(rawQuery, aiKeywords).allTerms;
}

function pickBestClause(
  contract: Contract,
  chips: FilterChip[],
  rawQuery?: string,
  aiKeywords?: string[]
): BilingualClause | null {
  if (contract.clauses.length === 0) return null;

  // When semantic text search is active, prioritize the clause matching those search terms
  const terms = expandSearchTerms(rawQuery, aiKeywords);
  if (terms.length > 0) {
    let best = contract.clauses[0];
    let bestScore = -1;
    for (const cl of contract.clauses) {
      const hay = normalizeText(`${cl.title.ar} ${cl.title.en} ${cl.textAr} ${cl.textEn} ${cl.topic}`);
      const score = terms.reduce((s, tok) => s + (hay.includes(tok) ? 1 : 0), 0);
      if (score > bestScore) {
        bestScore = score;
        best = cl;
      }
    }
    if (bestScore > 0) return best;
  }

  // Otherwise prefer clause matching active structured chip topics
  if (chips.some((c) => c.field === "dataResidency")) {
    const res = contract.clauses.find((cl) => cl.topic === "residency");
    if (res) return res;
  }
  if (chips.some((c) => c.field === "liabilityCapSar")) {
    const cap = contract.clauses.find((cl) => cl.topic === "liability");
    if (cap) return cap;
  }
  if (chips.some((c) => c.field === "hasArEnMismatch" || c.field === "noticeDaysGoverning" || c.field === "daysToNoticeCutoff")) {
    const notice = contract.clauses.find((cl) => cl.hasArEnMismatch || cl.topic === "notice");
    if (notice) return notice;
  }
  // A review-status filter shows the clause behind the reason the contract was flagged
  if (chips.some((c) => c.field === "verificationState")) {
    const reason = reviewReason(contract);
    const cl =
      reason === "mismatch" ? contract.clauses.find((x) => x.hasArEnMismatch)
      : reason === "hijri" ? contract.clauses.find((x) => x.topic === "notice")
      : reason === "residency" ? contract.clauses.find((x) => x.topic === "residency")
      : contract.clauses.find((x) => x.flaggedForLegal);
    if (cl) return cl;
  }
  return contract.clauses[0];
}

/** Why a contract sits in the Legal queue, in the same order the queue explains it. */
function reviewReason(contract: Contract): "mismatch" | "hijri" | "residency" | null {
  if (contract.clauses.some((cl) => cl.hasArEnMismatch)) return "mismatch";
  if (contract.noticeCutoffHijri) return "hijri";
  if (contract.dataResidency === "outside_ksa") return "residency";
  return null;
}

// ponytail: one distinctive word per Hijri month (normalized), enough to mark a cutoff month in a clause.
const HIJRI_MONTH_WORDS = [
  ["محرم", "muharram"], ["صفر", "safar"], ["ربيع", "rabi"], ["ربيع", "rabi"], ["جمادي", "jumada"], ["جمادي", "jumada"],
  ["رجب", "rajab"], ["شعبان", "shaban"], ["رمضان", "ramadan"], ["شوال", "shawwal"], ["القعده", "qadah"], ["الحجه", "hijjah"],
];

// ponytail: words that describe KSA itself or are filler; extend if new contracts surface noise.
const RESIDENCY_NOISE = new Set(["riyadh", "الرياض", "ksa", "المملكه", "داخل", "فقط", "only", "primary", "اساسي", "بيانات", "data"]);

/** Words to highlight for a hit found by filters alone: the contract's own residency place names, notice day counts or Hijri cutoff month (for the review filter, whichever explains the flag), kept only if they occur in the shown clause. */
export function chipHighlightTerms(contract: Contract, chips: FilterChip[], clause: BilingualClause): string[] {
  const terms: string[] = [];
  const reason = chips.some((c) => c.field === "verificationState") ? reviewReason(contract) : null;
  if (reason === "hijri" && contract.noticeCutoffHijri) {
    terms.push(...(HIJRI_MONTH_WORDS[Number(contract.noticeCutoffHijri.slice(5, 7)) - 1] ?? []));
  }
  if (chips.some((c) => c.field === "dataResidency") || reason === "residency") {
    const words = normalizeText(`${contract.residencyDetail.en} ${contract.residencyDetail.ar}`).split(/[^\p{L}\p{N}-]+/u);
    terms.push(...words.filter((w) => w.length >= 3 && !RESIDENCY_NOISE.has(w)));
  }
  if (chips.some((c) => c.field === "hasArEnMismatch" || c.field === "noticeDaysGoverning" || c.field === "daysToNoticeCutoff") || reason === "mismatch") {
    for (const d of [contract.noticeDaysGoverning, contract.noticeDaysAlternate]) if (d) terms.push(String(d));
  }
  const hay = normalizeText(`${clause.textAr} ${clause.textEn}`);
  return [...new Set(terms)].filter((w) => hay.includes(w));
}

/**
 * Deterministic Filter Chip + Arabic/English Legal Keyword Search Engine.
 * Executes editable 3-cell FilterChips (Field + Operator + Value) across all contracts,
 * expands Arabic stems & legal synonyms, tracks excluded scans honestly, and returns deep-linkable clause hits.
 */
export function runClauseSearch(
  contracts: Contract[],
  chips: FilterChip[],
  rawQuery?: string,
  aiKeywords?: string[]
): ClauseSearchResult {
  const excludedScans = contracts.filter((c) => c.verificationState === "excluded_scan");
  const excludedMaterialitySar = excludedScans.reduce((s, c) => s + (c.excludedMaterialitySar ?? 0), 0);
  const readable = contracts.filter((c) => c.verificationState !== "excluded_scan");

  const hits: ClauseSearchHit[] = [];
  const silentContracts: Contract[] = [];

  const residencyQuery = chips.some((c) => c.field === "dataResidency");
  const hasSemanticInput = Boolean((rawQuery && rawQuery.trim().length > 0) || (aiKeywords && aiKeywords.length > 0));
  const { directTerms, synonymTerms, allTerms: expandedTerms } = hasSemanticInput
    ? splitDirectAndSynonymTerms(rawQuery, aiKeywords)
    : { directTerms: [], synonymTerms: [], allTerms: [] };

  let exactHitCount = 0;
  let synonymHitCount = 0;

  for (const contract of readable) {
    if (residencyQuery && (contract.dataResidency === "silent" || contract.dataResidency === "na")) {
      silentContracts.push(contract);
    }

    const passesChips = chips.every((chip) => evaluateChip(contract, chip));
    if (!passesChips) continue;

    // Compose semantic clause matching WITH any active structured chips (logical AND)
    let matchScore = 100;
    let matchType: "filter" | "exact" | "synonym" = "filter";
    let matchedTerms: string[] = [];

    if (expandedTerms.length > 0) {
      const hay = normalizeText(
        [
          contract.id,
          contract.title.ar,
          contract.title.en,
          contract.counterparty.ar,
          contract.counterparty.en,
          contract.residencyDetail.ar,
          contract.residencyDetail.en,
          ...contract.clauses.flatMap((cl) => [cl.title.ar, cl.title.en, cl.textAr, cl.textEn, cl.topic]),
        ].join(" ")
      );
      const directMatched = directTerms.filter((w) => hay.includes(w));
      const synonymMatched = synonymTerms.filter((w) => hay.includes(w));
      const totalMatched = directMatched.length + synonymMatched.length;
      if (totalMatched === 0) continue;

      if (directMatched.length > 0) {
        matchType = "exact";
        exactHitCount += 1;
        matchedTerms = [...directMatched, ...synonymMatched];
        matchScore = Math.min(100, 75 + directMatched.length * 10 + synonymMatched.length * 5);
      } else {
        matchType = "synonym";
        synonymHitCount += 1;
        matchedTerms = synonymMatched;
        matchScore = Math.min(74, Math.max(40, synonymMatched.length * 15));
      }
    }

    const bestClause = pickBestClause(contract, chips, rawQuery, aiKeywords);
    // Prefer displaying the matched terms that actually occur inside the shown clause
    if (bestClause && matchedTerms.length > 0) {
      const clauseHay = normalizeText(`${bestClause.title.ar} ${bestClause.title.en} ${bestClause.textAr} ${bestClause.textEn}`);
      const inClause = matchedTerms.filter((tok) => clauseHay.includes(tok));
      if (inClause.length > 0) {
        matchedTerms = inClause;
      }
    }

    // A filter-only hit has no typed words, so highlight what the filter is about, taken from the contract itself
    if (bestClause && matchedTerms.length === 0) {
      matchedTerms = chipHighlightTerms(contract, chips, bestClause);
    }

    hits.push({
      contract,
      matchedClause: bestClause,
      matchScore,
      matchType,
      matchedTerms,
    });
  }

  hits.sort((a, b) => b.matchScore - a.matchScore || b.contract.annualSar - a.contract.annualSar);

  return {
    totalSearched: contracts.length,
    readableSearched: readable.length,
    hits,
    exactHitCount,
    synonymHitCount,
    excludedScans,
    excludedMaterialitySar,
    silentContracts,
  };
}

/**
 * Deterministic fallback parser when live LLM APIs are temporarily rate-limited.
 */
export function deterministicQueryToChips(query: string): FilterChip[] {
  const low = query.toLowerCase();
  const chips: FilterChip[] = [];

  if (/استضاف|hosting|cloud\s*host|wadigrid/.test(low)) {
    chips.push({ id: "det-cat", field: "category", operator: "eq", value: "hosting", source: "ai" });
  }
  if (/بره|برّه|خارج|بحرين|فرانكفورت|دبي|outside|bahrain|pdpl|residency|cross-border|توطين|بيانات/.test(low)) {
    chips.push({ id: "det-res", field: "dataResidency", operator: "eq", value: "outside_ksa", source: "ai" });
  }
  if (/فرق|تعارض|mismatch|discrepanc|عربي.*إنجليز|arabic.*english/.test(low)) {
    chips.push({ id: "det-mis", field: "hasArEnMismatch", operator: "eq", value: true, source: "ai" });
  }
  if (/مراجعة|unverified|needs.?review|غير مؤك/.test(low)) {
    chips.push({ id: "det-rev", field: "verificationState", operator: "eq", value: "needs_review", source: "ai" });
  }
  if (/vendor|supplier|مورد|موردين|الموردين/.test(low)) {
    chips.push({ id: "det-dir", field: "direction", operator: "eq", value: "expense", source: "ai" });
  }
  const numMatch = low.match(/(\$|usd\s*)?(\d[\d,.]*)\s*(m|million|مليون)/);
  if (numMatch) {
    const usd = Boolean(numMatch[1]) || /\busd\b|dollar|دولار/.test(low);
    const val = Math.round(Number(numMatch[2].replace(/,/g, "")) * 1_000_000 * (usd ? 3.75 : 1));
    const op = /أقل|اقل|below|under|less|</.test(low) ? "lte" : "gte";
    const field = /liability|cap\b|سقف|مسؤولية|مسئولية/.test(low) ? "liabilityCapSar" : "annualSar";
    chips.push({ id: "det-sar", field, operator: op, value: val, source: "ai" });
  }
  const daysMatch = low.match(/(\d+)\s*(days|day|يوم|يوما|يومًا|أيام|ايام)/);
  if (daysMatch && /renew|renegotiat|notice|تجديد|إشعار|اشعار|تفاوض/.test(low)) {
    chips.push({ id: "det-days", field: "daysToNoticeCutoff", operator: "lte", value: Number(daysMatch[1]), source: "ai" });
  }
  return chips;
}
