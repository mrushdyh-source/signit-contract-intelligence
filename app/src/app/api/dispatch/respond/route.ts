import { NextRequest, NextResponse } from "next/server";
import { dispatchStore, escapeHtml, verifyDispatchToken } from "@/lib/dispatch";
import type { MajedTask } from "@/types/domain";

const ALLOWED_STATUSES: ReadonlyArray<MajedTask["status"]> = ["on_it", "done", "reassigned", "escalated"];

const STATUS_COPY: Record<MajedTask["status"], { en: string; ar: string; color: string }> = {
  pending: { en: "Waiting", ar: "بانتظار الرد", color: "#64748B" },
  on_it: { en: "In Progress", ar: "قيد التنفيذ", color: "#0F3D5E" },
  done: { en: "Completed", ar: "تم الإنجاز", color: "#047857" },
  reassigned: { en: "Reassigned", ar: "أُعيد توجيهها", color: "#B45309" },
  escalated: { en: "Escalated to Legal", ar: "رُفعت للإدارة القانونية", color: "#B45309" },
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  const rawStatus = searchParams.get("status") || "";

  const payload = verifyDispatchToken(token);
  const status = ALLOWED_STATUSES.includes(rawStatus as MajedTask["status"])
    ? (rawStatus as MajedTask["status"])
    : null;

  if (!payload || !status) {
    return new NextResponse(
      `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Invalid Link · Signit</title></head>
      <body style="font-family:system-ui,sans-serif;background:#F6F8FB;padding:48px;text-align:center;color:#0F172A;">
        <div style="max-width:460px;margin:0 auto;background:#FFF;border:1px solid #E2E8F0;border-radius:12px;padding:32px;">
          <h2 style="margin:0 0 8px;">Invalid or Expired Action Link</h2>
          <p style="font-size:14px;color:#475569;margin:0;">This obligation response link is no longer valid. Please request a fresh dispatch from Signit Intelligence.</p>
        </div>
      </body></html>`,
      { status: 400, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  const nowIso = new Date().toISOString();
  dispatchStore.set(payload.dispatchId, {
    dispatchId: payload.dispatchId,
    taskId: payload.taskId,
    assigneeName: payload.assigneeName,
    assigneeRole: payload.assigneeRole,
    assigneeEmail: payload.assigneeEmail,
    status,
    updatedAt: nowIso,
    respondedViaEmail: true,
  });

  const isAr = payload.locale === "ar";
  const copy = STATUS_COPY[status];
  const syncData = Buffer.from(
    JSON.stringify({
      taskId: payload.taskId,
      status,
      assigneeName: payload.assigneeName,
      assigneeRole: payload.assigneeRole,
      assigneeEmail: payload.assigneeEmail,
    }),
    "utf8"
  ).toString("base64url");

  const returnUrl = `/?dispatchSync=${encodeURIComponent(syncData)}`;

  const html = `<!DOCTYPE html>
<html lang="${isAr ? "ar" : "en"}" dir="${isAr ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${isAr ? "تم تحديث الالتزام · Signit" : "Obligation Updated · Signit"}</title>
</head>
<body style="margin:0;padding:40px 20px;background:#F6F8FB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Tahoma,Arial,sans-serif;color:#0F172A;">
  <div style="max-width:500px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;box-shadow:0 8px 24px rgba(15,23,42,0.06);">
    <div style="background:#0A0F1C;padding:18px 24px;color:#FFFFFF;">
      <div style="font-size:15px;font-weight:700;">Signit Intelligence</div>
      <div style="font-size:12px;color:#94A3B8;margin-top:2px;">${isAr ? "سواري للخدمات المدارة" : "Sawari Managed Services"}</div>
    </div>
    <div style="padding:28px 24px;">
      <div style="display:inline-block;padding:5px 12px;border-radius:999px;font-size:12px;font-weight:600;background:#ECFDF5;color:#047857;margin-bottom:14px;">
        ${isAr ? "تم التحديث بنجاح" : "Status Recorded Live"}
      </div>
      <h1 style="margin:0 0 10px;font-size:20px;line-height:1.35;">
        ${isAr ? `تم تحديث حالة المهمة إلى «${copy.ar}»` : `Obligation marked as "${copy.en}"`}
      </h1>
      <p style="margin:0 0 18px;font-size:13.5px;color:#475569;line-height:1.65;">
        ${
          isAr
            ? `شكراً <strong>${escapeHtml(payload.assigneeName)}</strong> (${escapeHtml(payload.assigneeRole)}). تم إشعار الإدارة القانونية والمالية فوراً دون الحاجة لتسجيل الدخول.`
            : `Thank you, <strong>${escapeHtml(payload.assigneeName)}</strong> (${escapeHtml(payload.assigneeRole)}). Legal and Finance dashboards have been updated live — no portal sign-in required.`
        }
      </p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="${returnUrl}" style="display:inline-block;background:#0A0F1C;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:7px;">
          ${isAr ? "العودة إلى لوحة سواري" : "Return to Sawari Workspace"}
        </a>
      </div>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
