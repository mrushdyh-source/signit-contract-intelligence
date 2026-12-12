import crypto from "crypto";
import { LmCallResult } from "./types";

const memoryCache = new Map<string, LmCallResult>();

export function buildCacheKey(task: string, payload: string, corpusVersion: string = "v1-16"): string {
  return crypto.createHash("sha256").update(`${corpusVersion}|${task}|${payload}`).digest("hex");
}

export function getCachedResult(key: string): LmCallResult | null {
  const hit = memoryCache.get(key);
  if (!hit) return null;
  return { ...hit, cached: true, latencyMs: 1 };
}

export function setCachedResult(key: string, result: LmCallResult): void {
  if (memoryCache.size > 200) {
    const firstKey = memoryCache.keys().next().value;
    if (firstKey) memoryCache.delete(firstKey);
  }
  memoryCache.set(key, result);
}

export function clearAiCache(): void {
  memoryCache.clear();
}
