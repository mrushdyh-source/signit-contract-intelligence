import { ProviderName } from "./types";

export interface CostEntry {
  timestamp: string;
  task: string;
  provider: ProviderName;
  model: string;
  estimatedCostUsd: number;
  latencyMs: number;
  cached: boolean;
}

const DAILY_CAP_USD = Number(process.env.DAILY_AI_BUDGET_USD ?? "2.00");
const entries: CostEntry[] = [];

export function recordCost(entry: CostEntry): void {
  entries.push(entry);
  if (entries.length > 500) entries.shift();
}

export function getTodaySpendUsd(): number {
  const today = new Date().toISOString().slice(0, 10);
  return entries
    .filter((e) => e.timestamp.startsWith(today))
    .reduce((sum, e) => sum + e.estimatedCostUsd, 0);
}

export function isWithinDailyBudget(): boolean {
  return getTodaySpendUsd() < DAILY_CAP_USD;
}

export function getCostLedgerSummary() {
  return {
    dailyCapUsd: DAILY_CAP_USD,
    todaySpendUsd: Number(getTodaySpendUsd().toFixed(5)),
    totalCalls: entries.length,
    recentEntries: entries.slice(-15),
  };
}

export function resetCostLedger(): void {
  entries.length = 0;
}
