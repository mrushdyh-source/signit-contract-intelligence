import { NextRequest, NextResponse } from "next/server";
import { dispatchStore } from "@/lib/dispatch";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const dispatchId = searchParams.get("dispatchId") || "";
  if (!dispatchId) {
    return NextResponse.json({ ok: false, record: null }, { status: 400 });
  }
  const record = dispatchStore.get(dispatchId) ?? null;
  return NextResponse.json({ ok: true, record });
}
