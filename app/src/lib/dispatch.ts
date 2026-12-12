import crypto from "crypto";
import type { Locale, MajedTask, RescanRequestStatus } from "@/types/domain";

export interface DispatchTokenPayload {
  dispatchId: string;
  taskId: string;
  assigneeName: string;
  assigneeRole: string;
  assigneeEmail: string;
  locale: Locale;
  exp: number; // unix ms
}

export interface DispatchStateRecord {
  dispatchId: string;
  taskId: string;
  assigneeName: string;
  assigneeRole: string;
  assigneeEmail: string;
  status: MajedTask["status"];
  updatedAt: string;
  respondedViaEmail: boolean;
}

export interface RescanTokenPayload {
  dispatchId: string;
  contractId: string;
  recipientName: string;
  recipientRole: string;
  recipientEmail: string;
  locale: Locale;
  exp: number; // unix ms
}

export interface RescanStateRecord {
  dispatchId: string;
  contractId: string;
  recipientName: string;
  recipientRole: string;
  recipientEmail: string;
  status: RescanRequestStatus;
  updatedAt: string;
  respondedViaEmail: boolean;
}

const globalForDispatch = globalThis as unknown as {
  __signitDispatchMap?: Map<string, DispatchStateRecord>;
  __signitRescanMap?: Map<string, RescanStateRecord>;
  __signitRateMap?: Map<string, number[]>;
};

export const dispatchStore: Map<string, DispatchStateRecord> =
  globalForDispatch.__signitDispatchMap ?? new Map<string, DispatchStateRecord>();
globalForDispatch.__signitDispatchMap = dispatchStore;

export const rescanStore: Map<string, RescanStateRecord> =
  globalForDispatch.__signitRescanMap ?? new Map<string, RescanStateRecord>();
globalForDispatch.__signitRescanMap = rescanStore;

const rateStore: Map<string, number[]> =
  globalForDispatch.__signitRateMap ?? new Map<string, number[]>();
globalForDispatch.__signitRateMap = rateStore;

function getHmacSecret(): string {
  return process.env.DISPATCH_HMAC_SECRET || "sawari-signit-dispatch-dev-secret-2026";
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function signDispatchToken(payload: DispatchTokenPayload): string {
  const json = JSON.stringify(payload);
  const body = Buffer.from(json, "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getHmacSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyDispatchToken(token: string): DispatchTokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", getHmacSecret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as DispatchTokenPayload;
    if (!parsed.dispatchId || !parsed.taskId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function checkDispatchRateLimit(ip: string, maxPerHour = 8, nowMs = Date.now()): { allowed: boolean; remaining: number } {
  const oneHourAgo = nowMs - 60 * 60 * 1000;
  const prev = (rateStore.get(ip) ?? []).filter((ts) => ts > oneHourAgo);
  if (prev.length >= maxPerHour) {
    rateStore.set(ip, prev);
    return { allowed: false, remaining: 0 };
  }
  prev.push(nowMs);
  rateStore.set(ip, prev);
  return { allowed: true, remaining: Math.max(0, maxPerHour - prev.length) };
}

export function resetRateLimitForTests(): void {
  rateStore.clear();
}

export interface DispatchEmailInput {
  locale: Locale;
  baseUrl: string;
  token: string;
  assigneeName: string;
  assigneeRole: string;
  senderName: string;
  taskTitleEn: string;
  taskTitleAr: string;
  taskBodyEn: string;
  taskBodyAr: string;
  explainerEn: string;
  explainerAr: string;
  contractNameEn: string;
  contractNameAr: string;
  clauseNumber: string;
  amountSar?: number;
  dueDate: string;
  daysLeft: number;
  isReminder?: boolean;
}

export function buildDispatchEmail(input: DispatchEmailInput): { subject: string; htmlContent: string } {
  const isAr = input.locale === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const align = isAr ? "right" : "left";

  const safeName = escapeHtml(input.assigneeName);
  const safeRole = escapeHtml(input.assigneeRole);
  const safeSender = escapeHtml(input.senderName);
  const title = escapeHtml(isAr ? input.taskTitleAr : input.taskTitleEn);
  const body = escapeHtml(isAr ? input.taskBodyAr : input.taskBodyEn);
  const explainer = escapeHtml(isAr ? input.explainerAr : input.explainerEn);
  const contractName = escapeHtml(isAr ? input.contractNameAr : input.contractNameEn);
  const clause = escapeHtml(input.clauseNumber);
  const due = escapeHtml(input.dueDate);
  const amountFormatted = input.amountSar
    ? isAr
      ? `${input.amountSar.toLocaleString("en-US")} ريال سعودي`
      : `SAR ${input.amountSar.toLocaleString("en-US")}`
    : "";

  const makeUrl = (status: "on_it" | "done" | "escalated") =>
    `${input.baseUrl.replace(/\/+$/, "")}/api/dispatch/respond?token=${encodeURIComponent(input.token)}&status=${status}`;

  const subject = input.isReminder
    ? isAr
      ? `[تذكير متابعة · Signit] يرجى تحديث حالة التكليف: ${input.taskTitleAr}`
      : `[Follow-Up · Signit] Status Update Requested: ${input.taskTitleEn}`
    : isAr
    ? `[Signit · سواري] تكليف تنفيذي عاجل: ${input.taskTitleAr}`
    : `[Signit · Sawari] Action Required: ${input.taskTitleEn}`;

  const introCopy = input.isReminder
    ? isAr
      ? `لم يصلنا تحديث بعد حول التكليف المُحال من <strong>${safeSender}</strong> — يرجى تحديث حالة التنفيذ بضغطة واحدة من الأزرار أدناه دون الحاجة لتسجيل الدخول.`
      : `Following up on the action assigned by <strong>${safeSender}</strong> — no status update has been recorded yet. Please confirm progress in one click below (no login required).`
    : isAr
    ? `أحال إليك <strong>${safeSender}</strong> التزاماً تعاقدياً معتمداً يتطلب التنفيذ المباشر — يمكنك تحديث الحالة مباشرة من الأزرار أدناه دون الحاجة لتسجيل الدخول.`
    : `<strong>${safeSender}</strong> assigned a verified contractual obligation requiring your action. Update the status directly below — no portal login required.`;

  const htmlContent = `<!DOCTYPE html>
<html lang="${isAr ? "ar" : "en"}" dir="${dir}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px;background:#F6F8FB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Tahoma,Arial,sans-serif;color:#0F172A;direction:${dir};text-align:${align};">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="background:#0A0F1C;padding:20px 26px;color:#FFFFFF;">
        <div style="font-size:15px;font-weight:700;letter-spacing:-0.01em;">Signit Intelligence</div>
        <div style="font-size:12px;color:#94A3B8;margin-top:3px;">${isAr ? "سواري للخدمات المدارة · تكليف التزام تعاقدي" : "Sawari Managed Services · Contract Obligation Dispatch"}</div>
      </td>
    </tr>
    <tr>
      <td style="padding:26px;">
        <p style="margin:0 0 12px;font-size:14px;color:#334155;">
          ${isAr ? `مرحباً <strong>${safeName}</strong> (${safeRole})،` : `Hello <strong>${safeName}</strong> (${safeRole}),`}
        </p>
        <p style="margin:0 0 18px;font-size:13px;color:#475569;line-height:1.6;">
          ${introCopy}
        </p>

        <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:18px;margin-bottom:18px;">
          <div style="font-size:15px;font-weight:700;color:#0F172A;margin-bottom:8px;">${title}</div>
          <p style="margin:0 0 12px;font-size:13px;color:#475569;line-height:1.65;">${body}</p>
          <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:6px;padding:10px 12px;font-size:12px;color:#0F172A;margin-bottom:12px;">
            ${explainer}
          </div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:12px;color:#475569;">
            <tr>
              <td style="padding:4px 0;"><strong>${isAr ? "العقد:" : "Contract:"}</strong> ${contractName} (${clause})</td>
            </tr>
            ${amountFormatted ? `<tr><td style="padding:4px 0;"><strong>${isAr ? "القيمة:" : "Value:"}</strong> ${amountFormatted}</td></tr>` : ""}
            <tr>
              <td style="padding:4px 0;color:#C81E1E;"><strong>${isAr ? "الموعد النهائي:" : "Deadline:"}</strong> ${due} (${isAr ? `متبقي ${input.daysLeft} يوماً` : `${input.daysLeft} days left`})</td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom:18px;">
          <div style="font-size:12px;font-weight:600;color:#475569;margin-bottom:10px;">
            ${isAr ? "حدّث حالة التنفيذ بضغطة واحدة:" : "Update execution status in one click:"}
          </div>
          <table role="presentation" cellspacing="0" cellpadding="0">
            <tr>
              <td style="padding-${isAr ? "left" : "right"}:8px;padding-bottom:8px;">
                <a href="${makeUrl("on_it")}" style="display:inline-block;background:#0A0F1C;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:6px;">
                  ${isAr ? "قيد التنفيذ" : "On it — In Progress"}
                </a>
              </td>
              <td style="padding-${isAr ? "left" : "right"}:8px;padding-bottom:8px;">
                <a href="${makeUrl("done")}" style="display:inline-block;background:#047857;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:6px;">
                  ${isAr ? "تم الإنجاز" : "Mark Completed"}
                </a>
              </td>
              <td style="padding-bottom:8px;">
                <a href="${makeUrl("escalated")}" style="display:inline-block;background:#FFFFFF;color:#B45309;border:1px solid #F59E0B;text-decoration:none;font-size:13px;font-weight:600;padding:9px 16px;border-radius:6px;">
                  ${isAr ? "رفع للإدارة القانونية" : "Escalate to Legal"}
                </a>
              </td>
            </tr>
          </table>
        </div>

        <p style="margin:18px 0 0;padding-top:14px;border-top:1px solid #E2E8F0;font-size:11px;color:#64748B;line-height:1.5;">
          ${isAr ? "رسالة آلية من منصة Signit Intelligence لمتابعة التزامات العقود في سواري للخدمات المدارة. الضغط على أي زر يُحدّث لوحة الإدارة القانونية والمالية تلقائياً." : "Automated contract obligation dispatch from Signit Intelligence (Sawari Managed Services). Clicking any button updates Legal and Finance live."}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, htmlContent };
}

export function signRescanToken(payload: RescanTokenPayload): string {
  const json = JSON.stringify(payload);
  const body = Buffer.from(json, "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getHmacSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyRescanToken(token: string): RescanTokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", getHmacSecret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as RescanTokenPayload;
    if (!parsed.dispatchId || !parsed.contractId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export interface RescanEmailInput {
  locale: Locale;
  baseUrl: string;
  token: string;
  recipientName: string;
  recipientRole: string;
  requestedBy: string;
  counterpartyEn: string;
  counterpartyAr: string;
  titleEn: string;
  titleAr: string;
  excludedSar: number;
}

export function buildRescanEmail(input: RescanEmailInput): { subject: string; htmlContent: string } {
  const isAr = input.locale === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const align = isAr ? "right" : "left";

  const counterparty = escapeHtml(isAr ? input.counterpartyAr : input.counterpartyEn);
  const title = escapeHtml(isAr ? input.titleAr : input.titleEn);
  const amountNum = input.excludedSar.toLocaleString("en-US");
  const safeRecipient = escapeHtml(input.recipientName);
  const safeRole = escapeHtml(input.recipientRole);
  const safeRequester = escapeHtml(input.requestedBy);

  const makeUrl = (action: "uploaded_clean" | "in_progress" | "unavailable") =>
    `${input.baseUrl.replace(/\/+$/, "")}/api/dispatch/rescan/respond?token=${encodeURIComponent(input.token)}&action=${action}`;

  const subject = isAr
    ? `[سواري × Signit] طلب نسخة واضحة من عقد ${input.counterpartyAr}`
    : `[Sawari × Signit] Clean Signed Copy Requested — ${input.counterpartyEn}`;

  const htmlContent = `<!doctype html>
<html lang="${input.locale}" dir="${dir}">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:24px;background:#F6F8FB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Tahoma,Arial,sans-serif;color:#0F172A;direction:${dir};text-align:${align};">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="background:#0A0F1C;padding:20px 26px;color:#FFFFFF;">
        <div style="font-size:15px;font-weight:700;">Signit Intelligence</div>
        <div style="font-size:12px;color:#94A3B8;margin-top:3px;">${isAr ? "سواري للخدمات المدارة · طلب نسخة واضحة من العقد" : "Sawari Managed Services · Clean Copy Replacement Request"}</div>
      </td>
    </tr>
    <tr>
      <td style="padding:26px;">
        <p style="margin:0 0 12px;font-size:14px;color:#334155;">
          ${isAr ? `مرحباً <strong>${safeRecipient}</strong> (${safeRole})،` : `Hello <strong>${safeRecipient}</strong> (${safeRole}),`}
        </p>
        <p style="margin:0 0 18px;font-size:13px;line-height:1.7;color:#475569;">
          ${
            isAr
              ? `طلب <strong>${safeRequester}</strong> نسخة واضحة ومقروءة من العقد التالي لأن النسخة الممسوحة حالياً غير واضحة وتم استبعادها مؤقتاً من إجمالي المحفظة. يمكنك تحديث حالة الطلب مباشرة من الخيارات أدناه دون تسجيل دخول:`
              : `<strong>${safeRequester}</strong> requested a clean, machine-readable copy of the contract below because the current scan failed OCR clarity and is excluded from active totals. Respond in one click below — no portal login required:`
          }
        </p>

        <div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:16px 18px;margin-bottom:20px;">
          <div style="font-size:15px;font-weight:700;color:#0F172A;">${counterparty}</div>
          <div style="font-size:12.5px;color:#475569;margin-top:4px;">${title}</div>
          <div style="font-size:12px;color:#B91C1C;font-weight:600;margin-top:8px;">
            ${isAr ? `القيمة المستبعدة مؤقتاً: ${amountNum} ريال سعودي` : `Temporarily excluded materiality: SAR ${amountNum}`}
          </div>
        </div>

        <div style="margin-bottom:18px;">
          <div style="font-size:12px;font-weight:600;color:#475569;margin-bottom:10px;">
            ${isAr ? "اختر الإجراء المناسب لتحديث الحالة فوراً:" : "Choose an action to update status live:"}
          </div>
          <table role="presentation" cellspacing="0" cellpadding="0">
            <tr>
              <td style="padding-${isAr ? "left" : "right"}:8px;padding-bottom:8px;">
                <a href="${makeUrl("uploaded_clean")}" style="display:inline-block;background:#047857;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:10px 16px;border-radius:6px;">
                  ${isAr ? "اعتماد النسخة الواضحة من الخزينة" : "Attach & Index Clean Copy"}
                </a>
              </td>
              <td style="padding-${isAr ? "left" : "right"}:8px;padding-bottom:8px;">
                <a href="${makeUrl("in_progress")}" style="display:inline-block;background:#0A0F1C;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:10px 16px;border-radius:6px;">
                  ${isAr ? "جارٍ تجهيز النسخة" : "Sourcing Clean Copy"}
                </a>
              </td>
            </tr>
            <tr>
              <td colspan="2" style="padding-bottom:6px;">
                <a href="${makeUrl("unavailable")}" style="display:inline-block;background:#FFFFFF;color:#B45309;border:1px solid #F59E0B;text-decoration:none;font-size:13px;font-weight:600;padding:9px 16px;border-radius:6px;">
                  ${isAr ? "النسخة غير متوفرة · رفع للإدارة القانونية" : "Copy Unavailable · Escalate to Legal"}
                </a>
              </td>
            </tr>
          </table>
        </div>

        <p style="margin:18px 0 0;padding-top:14px;border-top:1px solid #E2E8F0;font-size:11.5px;color:#64748B;line-height:1.5;">
          ${isAr ? "الضغط على أي خيار يُحدّث حالة العقد في لوحة سواري فوراً ويُشعر الإدارة القانونية والمالية تلقائياً." : "Clicking any option updates the contract status in the Sawari workspace live and notifies Legal and Finance automatically."}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, htmlContent };
}
