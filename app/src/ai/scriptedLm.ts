import { LmAdapter, LmCallOptions, LmCallResult } from "./types";

/**
 * CS329Z ScriptedLM — zero-cost, zero-network deterministic test double
 * for CI harness tests (malformed JSON, prompt injection, failover, budget cap).
 */
export class ScriptedLmAdapter implements LmAdapter {
  private responses: Array<string | Error>;
  public calls: LmCallOptions[] = [];

  constructor(responses: Array<string | Error>) {
    this.responses = [...responses];
  }

  async complete(options: LmCallOptions): Promise<LmCallResult> {
    this.calls.push(options);
    const next = this.responses.shift();
    if (next instanceof Error) {
      throw next;
    }
    return {
      text: next ?? "",
      provider: "scripted",
      model: "scripted-lm-v1",
      latencyMs: 2,
      cached: false,
      estimatedCostUsd: 0,
      fallbackUsed: false,
    };
  }
}
