import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import { runExtractWorkflow } from "@/ai/harness";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_PDF_BASE64 = 4_000_000; // ~3 MB file; Vercel's request body limit is 4.5 MB

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { rawText?: string; ocrConfidence?: number; pdfBase64?: string };
    let rawText = body.rawText ?? "";
    const ocrConfidence = typeof body.ocrConfidence === "number" ? body.ocrConfidence : 0.98;
    let pdfBase64: string | undefined;

    if (body.pdfBase64) {
      if (body.pdfBase64.length > MAX_PDF_BASE64) {
        return NextResponse.json({ ok: false, error: "PDF is larger than 3 MB" }, { status: 413 });
      }
      pdfBase64 = body.pdfBase64;
      // Text layer: feeds the scan gate, the fallback models and the verifier. Gemini also reads the PDF itself.
      const pdf = await getDocumentProxy(new Uint8Array(Buffer.from(pdfBase64, "base64")));
      const { text } = await extractText(pdf, { mergePages: true });
      rawText = text.normalize("NFKC");
    }

    const result = await runExtractWorkflow(rawText, ocrConfidence, undefined, { pdfBase64 });
    return NextResponse.json({ ...result, rawText: rawText.slice(0, 20_000) });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Extraction failed" },
      { status: 500 }
    );
  }
}
