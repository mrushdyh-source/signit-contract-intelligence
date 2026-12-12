import { NextResponse } from "next/server";
import { runCustomWhatIfWorkflow } from "@/ai/harness";
import { INITIAL_CONTRACTS } from "@/data/contracts";
import { Contract } from "@/types/domain";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { scenario?: string; contracts?: Contract[] };
    const scenario = (body.scenario ?? "").trim();
    if (!scenario) {
      return NextResponse.json({ ok: false, error: "Scenario is required" }, { status: 400 });
    }
    const corpus = Array.isArray(body.contracts) && body.contracts.length > 0 ? body.contracts : INITIAL_CONTRACTS;
    const result = await runCustomWhatIfWorkflow(scenario, corpus);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "What-if scan failed" },
      { status: 500 }
    );
  }
}
