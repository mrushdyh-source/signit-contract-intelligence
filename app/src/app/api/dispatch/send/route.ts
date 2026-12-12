import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_CONTRACTS, INITIAL_MAJED_TASKS, VAULT_IMPORT_ITEMS } from "@/data/contracts";
import {
  buildDispatchEmail,
  checkDispatchRateLimit,
  dispatchStore,
  signDispatchToken,
} from "@/lib/dispatch";

const CustomTaskSchema = z
  .object({
    contractId: z.string().trim().min(2).max(40),
    contractNameEn: z.string().trim().min(2).max(120),
    contractNameAr: z.string().trim().min(2).max(120),
    clauseNumber: z.string().trim().min(1).max(60).default("General"),
    titleEn: z.string().trim().min(3).max(180),
    titleAr: z.string().trim().min(3).max(180),
    bodyEn: z.string().trim().min(3).max(600),
    bodyAr: z.string().trim().min(3).max(600),
    explainerEn: z.string().trim().max(300).optional(),
    explainerAr: z.string().trim().max(300).optional(),
    amountSar: z.number().nonnegative().max(1_000_000_000).optional(),
    dueDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
    daysLeft: z.number().int().min(0).max(3650).default(14),
  })
  .optional();

const SendDispatchSchema = z.object({
  taskId: z.string().min(2).max(60),
  assigneeName: z.string().trim().min(2).max(80),
  assigneeRole: z.string().trim().min(2).max(80),
  assigneeEmail: z.string().trim().email().max(120),
  locale: z.enum(["en", "ar"]).default("en"),
  senderName: z.string().trim().min(2).max(80).default("Noura Al-Qahtani"),
  isReminder: z.boolean().optional().default(false),
  customTask: CustomTaskSchema,
});

function resolveBaseUrl(req: NextRequest): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
  }
  const forwardedHost = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || (forwardedHost?.includes("localhost") ? "http" : "https");
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return new URL(req.url).origin;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkDispatchRateLimit(ip, 8);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            en: "Rate limit reached (max 8 dispatches/hour per session) to prevent spam.",
            ar: "تم بلوغ الحد الأقصى للإرسال (8 رسائل في الساعة) حمايةً من الإساءة.",
          },
        },
        { status: 429 }
      );
    }

    const raw = await req.json();
    const parsed = SendDispatchSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            en: "Please enter a valid name, role, and email address.",
            ar: "يُرجى إدخال الاسم والوظيفة وبريد إلكتروني صحيح.",
          },
        },
        { status: 400 }
      );
    }

    const { taskId, assigneeName, assigneeRole, assigneeEmail, locale, senderName, isReminder, customTask } = parsed.data;

    const allKnownContracts = [...INITIAL_CONTRACTS, ...VAULT_IMPORT_ITEMS.map((v) => v.contractPayload)];

    const builtInTask =
      INITIAL_MAJED_TASKS.find((t) => t.id === taskId) ??
      (taskId === "MJD-IMP-01"
        ? {
            id: "MJD-IMP-01",
            contractId: "CNT-02",
            clauseNumber: "Clause 3.1 & 4.1",
            title: {
              ar: "إعداد ما بعد التوقيع: تفعيل تنبيهات الحوادث خلال 4 ساعات وخطة النسخ داخل المملكة",
              en: "Day-0 Setup: Configure 4h SAMA incident alerting & KSA-only DR plan",
            },
            body: {
              ar: "تم توقيع ملحق مصرف الرمال اليوم — يرجى ضبط تنبيهات الحوادث الحرجة على 4 ساعات ومراجعة خيار النسخ الاحتياطي داخل المملكة.",
              en: "Masraf Al-Rimal SAMA Addendum signed today — configure 4h critical cyber-incident escalation and review KSA-only DR migration options.",
            },
            plainCreditExplainer: {
              ar: "مهمة تفعيل فورية بعد التوقيع لضمان الالتزام بضوابط البنك المركزي.",
              en: "Day-1 operational setup task to maintain SAMA compliance from signature.",
            },
            amountSar: undefined,
            dueDate: "2026-12-17",
            daysLeft: 7,
          }
        : null);

    const task =
      builtInTask ??
      (customTask
        ? {
            id: taskId,
            contractId: customTask.contractId,
            clauseNumber: customTask.clauseNumber,
            title: { en: customTask.titleEn, ar: customTask.titleAr },
            body: { en: customTask.bodyEn, ar: customTask.bodyAr },
            plainCreditExplainer: {
              en: customTask.explainerEn || customTask.bodyEn,
              ar: customTask.explainerAr || customTask.bodyAr,
            },
            amountSar: customTask.amountSar,
            dueDate: customTask.dueDate,
            daysLeft: customTask.daysLeft,
          }
        : null);

    if (!task) {
      return NextResponse.json(
        { ok: false, error: { en: "Unknown action task.", ar: "التكليف المطلوب غير موجود." } },
        { status: 404 }
      );
    }

    const matchedContract = allKnownContracts.find((c) => c.id === task.contractId);
    const contractNameEn = matchedContract?.counterparty.en ?? customTask?.contractNameEn ?? "Portfolio Contract";
    const contractNameAr = matchedContract?.counterparty.ar ?? customTask?.contractNameAr ?? "عقد في المحفظة";
    const dispatchId = `DSP-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const baseUrl = resolveBaseUrl(req);
    const token = signDispatchToken({
      dispatchId,
      taskId: task.id,
      assigneeName,
      assigneeRole,
      assigneeEmail,
      locale,
      exp: Date.now() + 48 * 60 * 60 * 1000,
    });

    dispatchStore.set(dispatchId, {
      dispatchId,
      taskId: task.id,
      assigneeName,
      assigneeRole,
      assigneeEmail,
      status: "pending",
      updatedAt: new Date().toISOString(),
      respondedViaEmail: false,
    });

    const { subject, htmlContent } = buildDispatchEmail({
      locale,
      baseUrl,
      token,
      assigneeName,
      assigneeRole,
      senderName,
      taskTitleEn: task.title.en,
      taskTitleAr: task.title.ar,
      taskBodyEn: task.body.en,
      taskBodyAr: task.body.ar,
      explainerEn: task.plainCreditExplainer.en,
      explainerAr: task.plainCreditExplainer.ar,
      contractNameEn,
      contractNameAr,
      clauseNumber: task.clauseNumber,
      amountSar: task.amountSar,
      dueDate: task.dueDate,
      daysLeft: task.daysLeft,
      isReminder,
    });

    const apiKey = process.env.BREVO_API_KEY?.trim();
    const senderEmail = (process.env.BREVO_SENDER_EMAIL || process.env.FROM_EMAIL || "").trim();

    if (!apiKey || !senderEmail) {
      return NextResponse.json({
        ok: true,
        delivered: false,
        mode: "preview_fallback",
        dispatchId,
        remainingQuota: rl.remaining,
        notice: {
          en: "Email provider is not configured in this environment — interactive response links are ready below.",
          ar: "خدمة البريد الإلكتروني غير مُفعّلة في هذه البيئة — يمكنك تجربة رابط الرد التفاعلي مباشرة.",
        },
        recipient: { name: assigneeName, role: assigneeRole, email: assigneeEmail },
        respondUrl: `${baseUrl}/api/dispatch/respond?token=${encodeURIComponent(token)}&status=on_it`,
      });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: locale === "ar" ? "Signit · سواري لإدارة العقود" : "Signit Intelligence · Sawari",
            email: senderEmail,
          },
          to: [{ email: assigneeEmail, name: assigneeName }],
          subject,
          htmlContent,
        }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (brevoRes.ok) {
        const brevoJson = (await brevoRes.json().catch(() => ({}))) as { messageId?: string };
        return NextResponse.json({
          ok: true,
          delivered: true,
          mode: "brevo_live",
          dispatchId,
          messageId: brevoJson.messageId ?? null,
          remainingQuota: rl.remaining,
          recipient: { name: assigneeName, role: assigneeRole, email: assigneeEmail },
        });
      }

      const errText = await brevoRes.text().catch(() => "");
      return NextResponse.json({
        ok: true,
        delivered: false,
        mode: "preview_fallback",
        dispatchId,
        remainingQuota: rl.remaining,
        notice: {
          en: `Brevo email API returned ${brevoRes.status} — you can still test the interactive card or click the preview response link.`,
          ar: `تعذر الإرسال الفوري عبر Brevo (${brevoRes.status}) — لا يزال بإمكانك اختبار التحديث المباشر من الرابط التفاعلي.`,
        },
        debugCode: errText.slice(0, 120),
        recipient: { name: assigneeName, role: assigneeRole, email: assigneeEmail },
        respondUrl: `${baseUrl}/api/dispatch/respond?token=${encodeURIComponent(token)}&status=on_it`,
      });
    } catch {
      clearTimeout(timer);
      return NextResponse.json({
        ok: true,
        delivered: false,
        mode: "preview_fallback",
        dispatchId,
        remainingQuota: rl.remaining,
        notice: {
          en: "Email delivery timed out on this network — interactive card and response link remain active.",
          ar: "انتهت مهلة الاتصال بخدمة البريد في هذه الشبكة — البطاقة التفاعلية ورابط الرد متاحان للاختبار.",
        },
        recipient: { name: assigneeName, role: assigneeRole, email: assigneeEmail },
        respondUrl: `${baseUrl}/api/dispatch/respond?token=${encodeURIComponent(token)}&status=on_it`,
      });
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: { en: "Invalid dispatch request.", ar: "طلب إرسال غير صالح." } },
      { status: 400 }
    );
  }
}
