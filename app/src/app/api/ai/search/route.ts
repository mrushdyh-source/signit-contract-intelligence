import { NextResponse } from "next/server";
import { DynamicCategoryHint, runSearchWorkflow } from "@/ai/harness";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      query?: string;
      availableCategories?: DynamicCategoryHint[];
    };
    const query = (body.query ?? "").trim();
    if (!query) {
      return NextResponse.json({ ok: false, error: "Query is required" }, { status: 400 });
    }
    const result = await runSearchWorkflow(query, undefined, body.availableCategories);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Search failed" },
      { status: 500 }
    );
  }
}
