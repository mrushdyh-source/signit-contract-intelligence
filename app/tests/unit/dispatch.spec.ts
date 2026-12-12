import { describe, it, expect, beforeEach } from "vitest";
import {
  buildDispatchEmail,
  buildRescanEmail,
  checkDispatchRateLimit,
  escapeHtml,
  resetRateLimitForTests,
  signDispatchToken,
  signRescanToken,
  verifyDispatchToken,
  verifyRescanToken,
} from "@/lib/dispatch";

describe("Interactive Email Dispatch Security & Template Engine", () => {
  beforeEach(() => {
    resetRateLimitForTests();
  });

  it("signs and verifies HMAC tokens and rejects tampered or expired tokens", () => {
    const token = signDispatchToken({
      dispatchId: "DSP-1",
      taskId: "MJD-01",
      assigneeName: "Sarah Al-Mutairi",
      assigneeRole: "IT Security",
      assigneeEmail: "sarah@sawari.sa",
      locale: "ar",
      exp: Date.now() + 60_000,
    });

    const verified = verifyDispatchToken(token);
    expect(verified?.dispatchId).toBe("DSP-1");
    expect(verified?.assigneeEmail).toBe("sarah@sawari.sa");

    // Tampered token fails verification
    expect(verifyDispatchToken(`${token}x`)).toBeNull();

    // Expired token fails verification
    const expired = signDispatchToken({
      dispatchId: "DSP-2",
      taskId: "MJD-01",
      assigneeName: "Test",
      assigneeRole: "IT",
      assigneeEmail: "a@b.com",
      locale: "en",
      exp: Date.now() - 1_000,
    });
    expect(verifyDispatchToken(expired)).toBeNull();
  });

  it("enforces per-IP hourly rate limits cleanly", () => {
    const now = Date.now();
    expect(checkDispatchRateLimit("10.0.0.1", 2, now).allowed).toBe(true);
    expect(checkDispatchRateLimit("10.0.0.1", 2, now + 1000).allowed).toBe(true);
    expect(checkDispatchRateLimit("10.0.0.1", 2, now + 2000).allowed).toBe(false);
    // Different IP still allowed
    expect(checkDispatchRateLimit("10.0.0.2", 2, now + 2000).allowed).toBe(true);
  });

  it("escapes HTML in user inputs and embeds dynamic production baseUrl action links", () => {
    expect(escapeHtml("<script>alert(1)</script>")).toBe("&lt;script&gt;alert(1)&lt;/script&gt;");

    const { subject, htmlContent } = buildDispatchEmail({
      locale: "ar",
      baseUrl: "https://sawari-signit.vercel.app",
      token: "abc.def",
      assigneeName: "<b>سارة</b>",
      assigneeRole: "الأمن السيبراني",
      senderName: "نورة القحطاني",
      taskTitleEn: "Claim Credit",
      taskTitleAr: "مطالبة تعويض انقطاع",
      taskBodyEn: "Send claim",
      taskBodyAr: "أرسل المطالبة",
      explainerEn: "25% discount",
      explainerAr: "خصم 25%",
      contractNameEn: "WadiGrid",
      contractNameAr: "وادي جريد",
      clauseNumber: "Clause 8.3",
      amountSar: 25000,
      dueDate: "2026-12-22",
      daysLeft: 12,
    });

    expect(subject).toContain("Signit");
    expect(htmlContent).toContain('dir="rtl"');
    expect(htmlContent).not.toContain("<b>سارة</b>");
    expect(htmlContent).toContain("&lt;b&gt;سارة&lt;/b&gt;");
    expect(htmlContent).toContain("https://sawari-signit.vercel.app/api/dispatch/respond?token=abc.def&status=on_it");
    expect(htmlContent).toContain("https://sawari-signit.vercel.app/api/dispatch/respond?token=abc.def&status=done");

    const reminder = buildDispatchEmail({
      locale: "ar",
      baseUrl: "https://sawari-signit.vercel.app",
      token: "abc.def",
      assigneeName: "سارة",
      assigneeRole: "الأمن السيبراني",
      senderName: "نورة القحطاني",
      taskTitleEn: "Claim Credit",
      taskTitleAr: "مطالبة تعويض انقطاع",
      taskBodyEn: "Send claim",
      taskBodyAr: "أرسل المطالبة",
      explainerEn: "25% discount",
      explainerAr: "خصم 25%",
      contractNameEn: "WadiGrid",
      contractNameAr: "وادي جريد",
      clauseNumber: "Clause 8.3",
      amountSar: 25000,
      dueDate: "2026-12-22",
      daysLeft: 12,
      isReminder: true,
    });
    expect(reminder.subject).toContain("تذكير متابعة");
    expect(reminder.htmlContent).toContain("لم يصلنا تحديث بعد");
  });

  it("signs/verifies rescan tokens and generates 3 interactive action links in rescan emails", () => {
    const token = signRescanToken({
      dispatchId: "RSC-1",
      contractId: "CNT-08",
      recipientName: "خالد الحربي",
      recipientRole: "مدير المشتريات",
      recipientEmail: "khalid@sawari.sa",
      locale: "ar",
      exp: Date.now() + 60_000,
    });

    const verified = verifyRescanToken(token);
    expect(verified?.dispatchId).toBe("RSC-1");
    expect(verified?.contractId).toBe("CNT-08");
    expect(verifyRescanToken(`${token}tampered`)).toBeNull();

    const { subject, htmlContent } = buildRescanEmail({
      locale: "ar",
      baseUrl: "https://signit-contract-intelligence.vercel.app",
      token: "tok.sig",
      recipientName: "خالد الحربي",
      recipientRole: "مدير المشتريات",
      requestedBy: "نورة القحطاني",
      counterpartyEn: "Al-Yamamah Facilities",
      counterpartyAr: "اليمامة للمرافق",
      titleEn: "Generator & HVAC Maintenance",
      titleAr: "عقد صيانة مولدات الطاقة والتبريد",
      excludedSar: 420_000,
    });

    expect(subject).toContain("اليمامة للمرافق");
    expect(htmlContent).toContain("/api/dispatch/rescan/respond?token=tok.sig&action=uploaded_clean");
    expect(htmlContent).toContain("/api/dispatch/rescan/respond?token=tok.sig&action=in_progress");
    expect(htmlContent).toContain("/api/dispatch/rescan/respond?token=tok.sig&action=unavailable");
  });
});
