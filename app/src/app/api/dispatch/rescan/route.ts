import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_CONTRACTS, VAULT_IMPORT_ITEMS } from "@/data/contracts";
import {
  buildRescanEmail,
  checkDispatchRateLimit,
  rescanStore,
  signRescanToken,
} from "@/lib/dispatch";

const RescanRequestSchema = z.object({
  contractId: z.string().min(2).max(40),
  recipientName: z.string().trim().min(2).max(80),
  recipientRole: z.string().trim().min(2).max(80),
  recipientEmail: z.string().trim().email().max(120),
  locale: z.enum(["en", "ar"]).default("ar"),
  requestedBy: z.string().trim().min(2).max(80).default("Sawari Legal"),
});

function resolveBaseUrl(req: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto =
    req.headers.get("x-forwarded-proto") ||
    (host?.includes("localhost") || host?.startsWith("127.0.0.1") ? "http" : "https");
  if (host) return `${proto}://${host}`;
  return new URL(req.url).origin;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "local";

    const rate = checkDispatchRateLimit(`rescan:${ip}`, 8);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "Rate limit reached (8 emails/hour in demo mode).",
          errorAr: "تم بلوغ الحد الأقصى للإرسال التجريبي (8 رسائل في الساعة).",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = RescanRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please provide a valid name, role, and email address.",
          errorAr: "يرجى إدخال اسم ووظيفة وبريد إلكتروني صحيح.",
        },
        { status: 400 }
      );
    }

    const { contractId, recipientName, recipientRole, recipientEmail, locale, requestedBy } = parsed.data;
    const allKnown = [...INITIAL_CONTRACTS, ...VAULT_IMPORT_ITEMS.map((v) => v.contractPayload)];
    const contract = allKnown.find((c) => c.id === contractId);
    if (!contract) {
      return NextResponse.json(
        { ok: false, error: "Contract not found.", errorAr: "العقد غير موجود." },
        { status: 404 }
      );
    }

    const baseUrl = resolveBaseUrl(req);
    const isAr = locale === "ar";
    const dispatchId = `RSC-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const token = signRescanToken({
      dispatchId,
      contractId: contract.id,
      recipientName,
      recipientRole,
      recipientEmail,
      locale,
      exp: Date.now() + 48 * 60 * 60 * 1000,
    });

    rescanStore.set(dispatchId, {
      dispatchId,
      contractId: contract.id,
      recipientName,
      recipientRole,
      recipientEmail,
      status: "sent",
      updatedAt: new Date().toISOString(),
      respondedViaEmail: false,
    });

    const { subject, htmlContent } = buildRescanEmail({
      locale,
      baseUrl,
      token,
      recipientName,
      recipientRole,
      requestedBy,
      counterpartyEn: contract.counterparty.en,
      counterpartyAr: contract.counterparty.ar,
      titleEn: contract.title.en,
      titleAr: contract.title.ar,
      excludedSar: contract.excludedMaterialitySar ?? contract.annualSar ?? 0,
    });

    const uploadUrl = `${baseUrl}/api/dispatch/rescan/respond?token=${encodeURIComponent(token)}&action=uploaded_clean`;
    const brevoKey = process.env.BREVO_API_KEY?.trim();
    const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || "no-reply@sawari-signit.demo";
    let delivered = false;
    let providerNote = "";

    if (brevoKey) {
      try {
        const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            accept: "application/json",
            "api-key": brevoKey,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            sender: {
              name: isAr ? "سواري × Signit Intelligence" : "Sawari × Signit Intelligence",
              email: senderEmail,
            },
            to: [{ email: recipientEmail, name: recipientName }],
            subject,
            htmlContent,
          }),
          signal: AbortSignal.timeout(12_000),
        });
        if (brevoRes.ok) {
          delivered = true;
        } else {
          providerNote = `Brevo HTTP ${brevoRes.status}`;
        }
      } catch (err) {
        providerNote = err instanceof Error ? err.message : "Network error";
      }
    } else {
      providerNote = "Email provider key not configured";
    }

    return NextResponse.json({
      ok: true,
      delivered,
      dispatchId,
      uploadUrl,
      providerNote: delivered ? undefined : providerNote,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unexpected error sending clean scan request.", errorAr: "حدث خطأ أثناء إرسال الطلب." },
      { status: 500 }
    );
  }
}
