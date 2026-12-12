import { NextResponse } from "next/server";
import { runExtractWorkflow } from "@/ai/harness";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { rawText?: string; ocrConfidence?: number };
    const rawText = body.rawText ?? "";
    const ocrConfidence = typeof body.ocrConfidence === "number" ? body.ocrConfidence : 0.98;
    const result = await runExtractWorkflow(rawText, ocrConfidence);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Extraction failed" },
      { status: 500 }
    );
  }
}
