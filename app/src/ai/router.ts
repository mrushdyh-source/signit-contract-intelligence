import { AiTaskType, LmAdapter, LmCallOptions, LmCallResult, ProviderName } from "./types";
import { isWithinDailyBudget, recordCost } from "./costLedger";

const DEMO_LOAD_NOTICE = {
  ar: "تشهد خدمة الذكاء الاصطناعي ضغطاً مؤقتاً في هذه النسخة التجريبية — يُعرض حالياً البحث الفوري المباشر في نصوص العقود.",
  en: "Temporary AI provider load on this preview environment — showing instant direct clause matching.",
};

interface CircuitState {
  failures: number;
  openUntil: number;
}

const circuits = new Map<ProviderName, CircuitState>();

function isCircuitOpen(p: ProviderName): boolean {
  const st = circuits.get(p);
  if (!st) return false;
  if (Date.now() > st.openUntil) {
    circuits.delete(p);
    return false;
  }
  return st.failures >= 2;
}

function recordFailure(p: ProviderName): void {
  const st = circuits.get(p) ?? { failures: 0, openUntil: 0 };
  st.failures += 1;
  if (st.failures >= 2) st.openUntil = Date.now() + 60_000;
  circuits.set(p, st);
}

function recordSuccess(p: ProviderName): void {
  circuits.delete(p);
}

async function callOpenAiCompatible(
  url: string,
  apiKey: string,
  model: string,
  options: LmCallOptions,
  timeoutMs: number = 12_000
): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: options.messages,
        temperature: options.temperature ?? 0.1,
        max_tokens: Math.max(options.maxTokens ?? 900, 700),
        ...(options.jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error("Empty choice content");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(apiKey: string, model: string, options: LmCallOptions, timeoutMs: number = 14_000): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const systemMsg = options.messages.find((m) => m.role === "system")?.content ?? "";
    const userMsg = options.messages
      .filter((m) => m.role === "user")
      .map((m) => m.content)
      .join("\n\n");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(systemMsg ? { system_instruction: { parts: [{ text: systemMsg }] } } : {}),
        contents: [
          {
            role: "user",
            parts: [
              ...(options.pdfBase64 ? [{ inline_data: { mime_type: "application/pdf", data: options.pdfBase64 } }] : []),
              { text: userMsg },
            ],
          },
        ],
        generationConfig: {
          temperature: options.temperature ?? 0.1,
          // Gemini 3 spends output tokens on thinking first; long extractions need headroom or the JSON is cut off.
          maxOutputTokens: Math.max(options.maxTokens ?? 1024, options.pdfBase64 ? 8192 : 1024),
          ...(options.pdfBase64 ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
          ...(options.jsonMode ? { responseMimeType: "application/json" } : {}),
        },
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
    };
    // A long answer can arrive split across several parts; thought parts are not part of the answer.
    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .filter((p) => !p.thought)
      .map((p) => p.text ?? "")
      .join("");
    if (!text) throw new Error("Empty Gemini text");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

function getProviderOrder(task: AiTaskType, hasPdf = false): ProviderName[] {
  // Only Gemini reads the PDF itself (Arabic text layers in PDFs are often garbled); others get extracted text.
  if (hasPdf) return ["gemini", "groq", "alibaba", "sambanova", "cloudflare"];
  if (task === "search") {
    return ["groq", "gemini", "alibaba", "sambanova", "cloudflare"];
  }
  if (task === "extract") {
    return ["groq", "gemini", "alibaba", "sambanova", "cloudflare"];
  }
  return ["groq", "gemini", "alibaba", "sambanova", "cloudflare"];
}

async function invokeProvider(provider: ProviderName, options: LmCallOptions): Promise<{ text: string; model: string; cost: number } | null> {
  if (isCircuitOpen(provider)) return null;

  if (provider === "groq") {
    const key = process.env.GROQ_API_KEY;
    if (!key) return null;
    const model = "openai/gpt-oss-120b";
    const text = await callOpenAiCompatible("https://api.groq.com/openai/v1/chat/completions", key, model, options);
    return { text, model, cost: 0.0004 };
  }

  if (provider === "gemini") {
    const key = process.env.GEMINI_FREE_API_KEY || process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
    if (!key) return null;
    // PDF reading: flash-lite is fast and has a far larger free daily quota than gemini-3-flash (20/day); 3-flash is the retry.
    const models = options.pdfBase64 ? ["gemini-flash-lite-latest", "gemini-3-flash-preview"] : ["gemini-3-flash-preview"];
    let lastErr: unknown;
    for (const model of models) {
      try {
        const text = await callGemini(key, model, options, options.pdfBase64 ? 30_000 : 14_000);
        return { text, model, cost: 0.0005 };
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr;
  }

  if (provider === "alibaba") {
    const key = process.env.ALIBABA_API_KEY;
    if (!key) return null;
    const model = "qwen-plus";
    const text = await callOpenAiCompatible(
      "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions",
      key,
      model,
      options
    );
    return { text, model, cost: 0.0006 };
  }

  if (provider === "sambanova") {
    const key = process.env.SAMBANOVA_API_KEY;
    if (!key) return null;
    const model = "Meta-Llama-3.3-70B-Instruct";
    const text = await callOpenAiCompatible("https://api.sambanova.ai/v1/chat/completions", key, model, options);
    return { text, model, cost: 0.0005 };
  }

  if (provider === "cloudflare") {
    const url = process.env.CF2_AI_URL;
    const key = process.env.CF2_AI_KEY || process.env.CLOUDFLARE_AI_TOKEN;
    if (!url || !key) return null;
    const model = "@cf/meta/llama-3.1-70b-instruct";
    const text = await callOpenAiCompatible(url, key, model, options);
    return { text, model, cost: 0.0002 };
  }

  return null;
}

export class SixTierRouterAdapter implements LmAdapter {
  async complete(options: LmCallOptions): Promise<LmCallResult> {
    const start = Date.now();
    if (!isWithinDailyBudget()) {
      return {
        text: "",
        provider: "deterministic",
        model: "budget-cap-fallback",
        latencyMs: Date.now() - start,
        cached: false,
        estimatedCostUsd: 0,
        fallbackUsed: true,
        demoLoadNotice: DEMO_LOAD_NOTICE,
      };
    }

    const order = getProviderOrder(options.task, Boolean(options.pdfBase64));
    for (const provider of order) {
      try {
        const res = await invokeProvider(provider, options);
        if (res) {
          recordSuccess(provider);
          const latencyMs = Date.now() - start;
          recordCost({
            timestamp: new Date().toISOString(),
            task: options.task,
            provider,
            model: res.model,
            estimatedCostUsd: res.cost,
            latencyMs,
            cached: false,
          });
          return {
            text: res.text,
            provider,
            model: res.model,
            latencyMs,
            cached: false,
            estimatedCostUsd: res.cost,
            fallbackUsed: provider !== order[0],
          };
        }
      } catch {
        recordFailure(provider);
      }
    }

    return {
      text: "",
      provider: "deterministic",
      model: "local-deterministic-engine",
      latencyMs: Date.now() - start,
      cached: false,
      estimatedCostUsd: 0,
      fallbackUsed: true,
      demoLoadNotice: DEMO_LOAD_NOTICE,
    };
  }
}

export function getConfiguredProviders(): ProviderName[] {
  const configured: ProviderName[] = [];
  if (process.env.GROQ_API_KEY) configured.push("groq");
  if (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || process.env.GEMINI_FREE_API_KEY)
    configured.push("gemini");
  if (process.env.ALIBABA_API_KEY) configured.push("alibaba");
  if (process.env.SAMBANOVA_API_KEY) configured.push("sambanova");
  if (process.env.CF2_AI_URL && (process.env.CF2_AI_KEY || process.env.CLOUDFLARE_AI_TOKEN))
    configured.push("cloudflare");
  configured.push("deterministic");
  return configured;
}
