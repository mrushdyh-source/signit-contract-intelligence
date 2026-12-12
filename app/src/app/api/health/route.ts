import { NextResponse } from "next/server";
import { getConfiguredProviders } from "@/ai/router";
import { TODAY_ISO, TODAY_HIJRI } from "@/types/domain";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    data: {
      status: "healthy",
      todayIso: TODAY_ISO,
      todayHijri: TODAY_HIJRI,
      providers: getConfiguredProviders(),
    },
  });
}
