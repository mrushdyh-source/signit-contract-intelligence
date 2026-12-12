import { NextRequest, NextResponse } from "next/server";
import { escapeHtml, rescanStore, verifyRescanToken } from "@/lib/dispatch";
import type { RescanRequestStatus } from "@/types/domain";

const ALLOWED_ACTIONS: ReadonlyArray<Exclude<RescanRequestStatus, "sent">> = [
  "uploaded_clean",
  "in_progress",
  "unavailable",
];

const ACTION_COPY: Record<
  Exclude<RescanRequestStatus, "sent">,
  {
    enTitle: string;
    arTitle: string;
    enBody: string;
    arBody: string;
    badgeBg: string;
    badgeColor: string;
    enBadge: string;
    arBadge: string;
  }
> = {
  uploaded_clean: {
    enTitle: "Clean Signed Copy Attached & Indexed",
    arTitle: "تم اعتماد النسخة الواضحة وإدراجها في المحفظة",
    enBody:
      "The verified clean copy from Signit Vault has been linked to the contract. Portfolio active totals and extracted clauses have been updated live.",
    arBody:
      "تم ربط النسخة الأصلية الواضحة من خزينة Signit بالعقد، وتحديث إجمالي المحفظة والبنود المستخرجة تلقائياً في لوحة سواري.",
    badgeBg: "#ECFDF5",
    badgeColor: "#047857",
    enBadge: "Clean Copy Indexed",
    arBadge: "تم اعتماد النسخة الواضحة",
  },
  in_progress: {
    enTitle: 'Request Marked as "Sourcing Clean Copy"',
    arTitle: "تم تحديث الحالة إلى «جارٍ تجهيز النسخة»",
    enBody:
      "Legal and Procurement have been notified that you are sourcing the clear signed PDF. The contract remains excluded from active totals until the clean copy is uploaded.",
    arBody:
      "تم إشعار الإدارة القانونية والمشتريات بأنك بصدد تجهيز النسخة الواضحة. سيبقى العقد مستبعداً من المجاميع النشطة لحين رفع النسخة.",
    badgeBg: "#EFF6FF",
    badgeColor: "#1D4ED8",
    enBadge: "In Progress",
    arBadge: "جارٍ التجهيز",
  },
  unavailable: {
    enTitle: "Escalated to Legal — Original Copy Unavailable",
    arTitle: "تم رفع الحالة للإدارة القانونية لعدم توفر النسخة",
    enBody:
      "Sawari Legal has been alerted that a clean copy is unavailable internally and will request a re-executed copy directly from the counterparty.",
    arBody:
      "تم تنبيه الإدارة القانونية في سواري بعدم توفر النسخة الواضحة داخلياً لمتابعة طلب نسخة معتمدة مباشرة من الطرف المتعاقد.",
    badgeBg: "#FEF3C7",
    badgeColor: "#B45309",
    enBadge: "Escalated to Legal",
    arBadge: "مرفوعة للإدارة القانونية",
  },
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  const rawAction = searchParams.get("action") || "";

  const payload = verifyRescanToken(token);
  const action = ALLOWED_ACTIONS.includes(rawAction as Exclude<RescanRequestStatus, "sent">)
    ? (rawAction as Exclude<RescanRequestStatus, "sent">)
    : null;

  if (!payload || !action) {
    return new NextResponse(
      `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Invalid Link · Signit</title></head>
      <body style="font-family:system-ui,sans-serif;background:#F6F8FB;padding:48px;text-align:center;color:#0F172A;">
        <div style="max-width:460px;margin:0 auto;background:#FFF;border:1px solid #E2E8F0;border-radius:12px;padding:32px;">
          <h2 style="margin:0 0 8px;">Invalid or Expired Request Link</h2>
          <p style="font-size:14px;color:#475569;margin:0;">This clean-copy request link is no longer valid. Please request a fresh email from Signit Intelligence.</p>
        </div>
      </body></html>`,
      { status: 400, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  const nowIso = new Date().toISOString();
  rescanStore.set(payload.dispatchId, {
    dispatchId: payload.dispatchId,
    contractId: payload.contractId,
    recipientName: payload.recipientName,
    recipientRole: payload.recipientRole,
    recipientEmail: payload.recipientEmail,
    status: action,
    updatedAt: nowIso,
    respondedViaEmail: true,
  });

  const isAr = payload.locale === "ar";
  const copy = ACTION_COPY[action];
  const syncPayload = Buffer.from(
    JSON.stringify({
      contractId: payload.contractId,
      status: action,
      recipientName: payload.recipientName,
      recipientRole: payload.recipientRole,
      recipientEmail: payload.recipientEmail,
    }),
    "utf8"
  ).toString("base64url");

  const returnUrl = `/?rescanSync=${encodeURIComponent(syncPayload)}`;

  const html = `<!DOCTYPE html>
<html lang="${isAr ? "ar" : "en"}" dir="${isAr ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${isAr ? "تحديث طلب النسخة الواضحة · Signit" : "Clean Copy Request Updated · Signit"}</title>
</head>
<body style="margin:0;padding:40px 20px;background:#F6F8FB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Tahoma,Arial,sans-serif;color:#0F172A;">
  <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;box-shadow:0 8px 24px rgba(15,23,42,0.06);">
    <div style="background:#0A0F1C;padding:18px 24px;color:#FFFFFF;">
      <div style="font-size:15px;font-weight:700;">Signit Intelligence</div>
      <div style="font-size:12px;color:#94A3B8;margin-top:2px;">${isAr ? "سواري للخدمات المدارة" : "Sawari Managed Services"}</div>
    </div>
    <div style="padding:28px 24px;">
      <div style="display:inline-block;padding:5px 12px;border-radius:999px;font-size:12px;font-weight:600;background:${copy.badgeBg};color:${copy.badgeColor};margin-bottom:14px;">
        ${isAr ? copy.arBadge : copy.enBadge}
      </div>
      <h1 style="margin:0 0 10px;font-size:20px;line-height:1.35;">
        ${isAr ? copy.arTitle : copy.enTitle}
      </h1>
      <p style="margin:0 0 14px;font-size:13.5px;color:#334155;line-height:1.65;">
        ${
          isAr
            ? `شكراً <strong>${escapeHtml(payload.recipientName)}</strong> (${escapeHtml(payload.recipientRole)}).`
            : `Thank you, <strong>${escapeHtml(payload.recipientName)}</strong> (${escapeHtml(payload.recipientRole)}).`
        }
      </p>
      <p style="margin:0 0 22px;font-size:13.5px;color:#475569;line-height:1.65;">
        ${isAr ? copy.arBody : copy.enBody}
      </p>
      <div>
        <a href="${returnUrl}" style="display:inline-block;background:#0A0F1C;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:11px 20px;border-radius:7px;">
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
