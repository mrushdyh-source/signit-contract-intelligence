import { NextResponse } from "next/server";
import { getCostLedgerSummary } from "@/ai/costLedger";
import { getConfiguredProviders } from "@/ai/router";
import evalReport from "@/data/eval-report.json";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    data: {
      evalReport,
      providers: getConfiguredProviders(),
      costLedger: getCostLedgerSummary(),
    },
  });
}
