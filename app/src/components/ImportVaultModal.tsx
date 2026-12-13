"use client";

import { useRef, useState } from "react";
import { ArrowRight, CheckCircle2, FolderOpen, Loader2, Upload, X } from "lucide-react";
import { Contract, ContractLink, Locale, VaultImportItem } from "@/types/domain";
import { VAULT_IMPORT_ITEMS } from "@/data/contracts";
import { ApiEnvelope, ExtractOutput } from "@/ai/types";
import { extractionToContract } from "@/engines/uploadMapper";
import { t } from "@/lib/i18n";
import { arCount } from "@/lib/formatters";

interface Props {
  open: boolean;
  locale: Locale;
  importedIds: string[];
  onImportComplete: (contract: Contract) => { suggestedLinks: ContractLink[] } | void;
  /** Jump to Dependencies & Risk with this vendor selected. */
  onOpenDependencies?: (vendorId: string) => void;
  /** Jump to the Contracts register, where the new contracts are listed. */
  onOpenContracts?: () => void;
  /** Jump to the Legal review queue. */
  onOpenLegalQueue?: () => void;
  /** The contract an upload most likely repeats, if any. */
  findDuplicate?: (contract: Contract) => Contract | undefined;
  onClose: () => void;
}

// Two fictional contracts that name each other, so one upload alone shows nothing and both together show the product.

type Stage = 0 | 1 | 2 | 3;

async function fileToBase64(file: Blob): Promise<string> {
  const buf = new Uint8Array(await file.arrayBuffer());
  let bin = "";
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

// Same file name gives the same id, so uploading a file again replaces it instead of adding a duplicate.
const uploadId = (name: string) => `UPL-${[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36).toUpperCase().slice(-5)}`;

type Outcome = { fileName: string; result: ApiEnvelope<ExtractOutput>; contract?: Contract; links: ContractLink[]; duplicate?: Contract };
type Item = { name: string; id: string; pdf?: Blob; text?: string };
const MAX_FILES = 6;

export function ImportVaultModal({ open, locale, importedIds, onImportComplete, onOpenDependencies, onOpenContracts, onOpenLegalQueue, findDuplicate, onClose }: Props) {
  const [tab, setTab] = useState<"vault" | "upload">("vault");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>(0);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [localText, setLocalText] = useState("");
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const [staged, setStaged] = useState<File[]>([]);
  const [batchSize, setBatchSize] = useState(0);
  const [statusOpen, setStatusOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleVaultPick(item: VaultImportItem) {
    setBusyId(item.id);
    try {
      const res = await fetch("/api/ai/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: item.rawTextExcerpt, ocrConfidence: item.ocrConfidence }),
      });
      const json = (await res.json()) as ApiEnvelope<ExtractOutput>;
      const out = onImportComplete(item.contractPayload);
      setOutcomes([{ fileName: item.fileName, result: json, contract: item.contractPayload, links: out?.suggestedLinks ?? [] }]);
      setUploadNote(null);
      setStatusOpen(true);
      onClose();
    } finally {
      setBusyId(null);
    }
  }

  async function extract(body: Record<string, unknown>): Promise<{ json?: ApiEnvelope<ExtractOutput>; error?: string }> {
    try {
      const res = await fetch("/api/ai/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as ApiEnvelope<ExtractOutput>;
      if (!res.ok || !json.ok || !json.data) {
        return { error: t(locale, "The file could not be read. Try again or use a text PDF.", "تعذّرت قراءة الملف. حاول مجدداً أو استخدم ملف PDF نصياً.") };
      }
      // AI unavailable: the local fallback cannot read a contract, so add nothing rather than add a guess.
      if (json.data.status === "extracted" && json.meta.provider === "deterministic") {
        return {
          error: t(
            locale,
            "The AI readers are busy right now, so nothing was added (no guesses). Please try again in a minute.",
            "خدمة القراءة الذكية مشغولة الآن، فلم يُضف شيء (دون تخمين). حاول بعد دقيقة."
          ),
        };
      }
      return { json };
    } catch {
      return { error: t(locale, "Something went wrong while reading the file. Please try again.", "حدث خطأ أثناء قراءة الملف. حاول مرة أخرى.") };
    }
  }

  /** The AI reads the whole batch first; the contracts are then added in order, so each one is linked to the ones before it. */
  async function analyze(items: Item[], notes: string[] = []) {
    const problems = [...notes];
    setBusyId("upload");
    setOutcomes([]);
    setUploadNote(problems.length ? problems.join("\n") : null);
    setStage(1);
    try {
      const bodies = await Promise.all(
        items.map(async (i) => (i.pdf ? { pdfBase64: await fileToBase64(i.pdf), ocrConfidence: 0.96 } : { rawText: i.text ?? "", ocrConfidence: 0.96 }))
      );
      setStage(2);
      const reads = await Promise.all(bodies.map((b) => extract(b)));
      setStage(3);
      const done: Outcome[] = [];
      items.forEach((item, i) => {
        const { json, error } = reads[i];
        if (!json?.data) {
          problems.push(`${item.name}: ${error}`);
          return;
        }
        const contract = extractionToContract(json.data, item.id);
        const duplicate = findDuplicate?.(contract); // checked before adding, against what is already there
        const out = onImportComplete(contract);
        done.push({ fileName: item.name, result: json, contract, links: out?.suggestedLinks ?? [], duplicate });
      });
      setOutcomes(done);
    } catch {
      problems.push(t(locale, "Something went wrong while reading the files. Please try again.", "حدث خطأ أثناء قراءة الملفات. حاول مرة أخرى."));
    } finally {
      setUploadNote(problems.length ? problems.join("\n") : null);
      setBusyId(null);
      setStage(0);
    }
  }

  /** Step 1: files are only checked and listed. Nothing is analysed until the user confirms. */
  function stageFiles(files: File[]) {
    if (busyId !== null || files.length === 0) return;
    const notes: string[] = [];
    const next = [...staged];
    for (const file of files) {
      if (!/\.(pdf|txt|md)$/i.test(file.name)) {
        notes.push(`${file.name}: ${t(locale, "Please upload a PDF or a text file.", "يرجى رفع ملف PDF أو ملف نصي.")}`);
      } else if (/\.pdf$/i.test(file.name) && file.size > 3_000_000) {
        notes.push(`${file.name}: ${t(locale, "This PDF is larger than 3 MB. Please upload a smaller file.", "حجم الملف أكبر من 3 ميجابايت. يرجى رفع ملف أصغر.")}`);
      } else if (next.some((f) => f.name === file.name)) {
        continue;
      } else if (next.length >= MAX_FILES) {
        notes.push(`${file.name}: ${t(locale, `Only ${MAX_FILES} files at a time.`, `${MAX_FILES} ملفات فقط في المرة الواحدة.`)}`);
      } else {
        next.push(file);
      }
    }
    setStaged(next);
    setUploadNote(notes.length ? notes.join("\n") : null);
  }

  /** Step 2: on confirm the window closes and the analysis keeps running in the background. */
  async function startAnalysis() {
    if (busyId !== null || staged.length === 0) return;
    const files = staged;
    setBusyId("upload");
    setStaged([]);
    setBatchSize(files.length);
    setStatusOpen(true);
    onClose();
    const items: Item[] = await Promise.all(
      files.map(async (f) =>
        /\.pdf$/i.test(f.name)
          ? { name: f.name, id: uploadId(f.name), pdf: f }
          : { name: f.name, id: uploadId(f.name), text: (await f.text()).slice(0, 12000) }
      )
    );
    await analyze(items);
  }

  const stages = [
    t(locale, "Reading the files", "قراءة الملفات"),
    t(locale, "AI extracts the terms", "الذكاء الاصطناعي يستخرج الشروط"),
    t(locale, "Rules connect the contracts", "القواعد تربط بين العقود"),
  ];

  const links = outcomes.flatMap((o) => o.links);
  const gapCount = links.reduce((s, l) => s + l.gaps.length, 0);
  const added = outcomes.filter((o) => o.contract && o.result.data?.status !== "excluded_scan");
  const forLegal = added.filter((o) => o.contract?.verificationState === "needs_review").length;
  const duplicates = added.filter((o) => o.duplicate);
  const unreadable = outcomes.filter((o) => o.result.data?.status === "excluded_scan").length;
  const namesOther = added.length === 1 && links.length === 0 ? added[0].contract?.relatedParties?.[0] : undefined;

  const n = outcomes.length;
  const statusCard =
    statusOpen && (busyId === "upload" || n > 0 || uploadNote) ? (
      <div
        data-testid="analysis-status"
        className="fixed bottom-5 end-5 z-40 w-80 rounded-md border p-4 text-xs"
        style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline-strong)", boxShadow: "var(--shadow-md)" }}
      >
        {busyId === "upload" ? (
          <>
            <div className="flex items-center gap-2 font-semibold">
              <Loader2 size={14} className="animate-spin" style={{ color: "var(--accent)" }} />
              {t(locale, `Analysing ${batchSize} ${batchSize === 1 ? "contract" : "contracts"}...`, `جارٍ تحليل ${arCount(batchSize, "عقد واحد", "عقدين", "عقود", "عقداً")}...`)}
            </div>
            <p className="mt-1" style={{ color: "var(--ink-muted)" }}>
              {stages[Math.max(stage, 1) - 1]} · {t(locale, "you can keep working", "يمكنك متابعة العمل")}
            </p>
          </>
        ) : (
          <div data-testid="analysis-done">
            <div className="flex items-start justify-between gap-2 font-semibold">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={14} strokeWidth={1.6} style={{ color: n > 0 ? "var(--verified)" : "var(--caution)" }} />
                {n > 0
                  ? t(locale, `${n} ${n === 1 ? "contract" : "contracts"} added`, `تمت إضافة ${arCount(n, "عقد واحد", "عقدين", "عقود", "عقداً")}`)
                  : t(locale, "Nothing was added", "لم يُضف شيء")}
              </span>
              <button type="button" aria-label={t(locale, "Dismiss", "إغلاق")} onClick={() => setStatusOpen(false)}>
                <X size={14} strokeWidth={1.6} />
              </button>
            </div>
            {added.length > 0 && (
              <ul className="mt-1.5 space-y-0.5" style={{ color: "var(--ink-muted)" }}>
                {added.map((o) => (
                  <li key={o.fileName} className="truncate">
                    {t(locale, o.contract!.counterparty.en, o.contract!.counterparty.ar)}
                    {" · "}
                    {o.contract!.direction === "revenue" ? t(locale, "customer", "عميل") : t(locale, "vendor", "مورّد")}
                  </li>
                ))}
              </ul>
            )}

            {/* Each finding is a link to the screen where it is handled */}
            <div className="mt-2.5 space-y-1.5">
              {links.length > 0 && (
                <button
                  type="button"
                  data-testid="open-dependencies-btn"
                  onClick={() => onOpenDependencies?.(links[0].upstreamContractId)}
                  className="flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-start font-semibold hover:bg-[var(--ground)]"
                  style={{ borderColor: "var(--risk-border)", color: "var(--risk)" }}
                >
                  <span>{t(locale, `Connected: ${gapCount} gaps found`, `تم الربط: ${gapCount} فجوات`)}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px]">
                    {t(locale, "Dependencies", "الترابط")}
                    <ArrowRight size={12} strokeWidth={1.8} className="rtl:scale-x-[-1]" />
                  </span>
                </button>
              )}
              {forLegal > 0 && (
                <button
                  type="button"
                  data-testid="open-legal-queue-btn"
                  onClick={() => onOpenLegalQueue?.()}
                  className="flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-start font-semibold hover:bg-[var(--ground)]"
                  style={{ borderColor: "var(--caution-border)", color: "var(--caution)" }}
                >
                  <span>{t(locale, `${forLegal} for Legal to confirm`, `${forLegal} بانتظار تأكيد القانونية`)}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px]">
                    {t(locale, "Legal queue", "قائمة المراجعة")}
                    <ArrowRight size={12} strokeWidth={1.8} className="rtl:scale-x-[-1]" />
                  </span>
                </button>
              )}
              {duplicates.length > 0 && (
                <p data-testid="duplicate-note" className="whitespace-pre-line" style={{ color: "var(--caution)" }}>
                  {duplicates.map((o) =>
                    t(
                      locale,
                      `${o.contract!.counterparty.en} looks like ${o.duplicate!.id}, already in the register. Archive one in Contracts.`,
                      `${o.contract!.counterparty.ar} يبدو مكرراً للعقد ${o.duplicate!.id} الموجود. أرشف أحدهما من سجل العقود.`
                    )
                  ).join("\n")}
                </p>
              )}
              {unreadable > 0 && (
                <p style={{ color: "var(--risk)" }}>
                  {t(locale, `${unreadable} too blurry to read: kept out of totals.`, `${unreadable} غير واضح للقراءة: خارج المجاميع.`)}
                </p>
              )}
              {namesOther && (
                <p style={{ color: "var(--ink-muted)" }}>
                  {t(locale, `It names ${namesOther}. Upload that contract and the system will compare the two.`, `يذكر ${namesOther}. ارفع ذلك العقد وسيقارن النظام بينهما.`)}
                </p>
              )}
              {uploadNote && (
                <p data-testid="upload-note" className="whitespace-pre-line" style={{ color: "var(--caution)" }}>
                  {uploadNote}
                </p>
              )}
            </div>
            {n > 0 && (
              <button
                type="button"
                data-testid="view-in-contracts-btn"
                onClick={() => onOpenContracts?.()}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--teal)" }}
              >
                {t(locale, "View in Contracts", "عرضها في سجل العقود")}
                <ArrowRight size={13} strokeWidth={1.8} className="rtl:scale-x-[-1]" />
              </button>
            )}
          </div>
        )}
      </div>
    ) : null;

  if (!open) return statusCard;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(11, 18, 32, 0.32)" }}
      data-testid="import-vault-modal"
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-md border"
        style={{ backgroundColor: "var(--sheet)", borderColor: "var(--hairline-strong)", boxShadow: "0 12px 32px rgba(11, 18, 32, 0.08)" }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--hairline)" }}>
          <div>
            <h2 className="text-base font-semibold">
              {t(locale, "Add contracts", "إضافة عقود")}
            </h2>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              {t(
                locale,
                "The AI reads them, then plain rules connect them to each other and to every contract already in the workspace.",
                "يقرؤها الذكاء الاصطناعي، ثم تربطها قواعد واضحة ببعضها وبكل عقد موجود في مساحة العمل."
              )}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded border p-1.5" style={{ borderColor: "var(--hairline-strong)" }}>
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex border-b px-5 text-xs font-semibold" style={{ borderColor: "var(--hairline)" }}>
          {(
            [
              ["vault", FolderOpen, t(locale, "Signit Signed Vault / Drive", "أرشيف Signit الموقّع / Drive")],
              ["upload", Upload, t(locale, "Upload your own PDF", "رفع ملف PDF")],
            ] as const
          ).map(([id, Icon, label]) => (
            <button
              key={id}
              type="button"
              data-testid={`import-tab-${id}`}
              onClick={() => setTab(id)}
              className="flex items-center gap-1.5 border-b-2 px-3 py-2.5"
              style={{
                borderColor: tab === id ? "var(--accent)" : "transparent",
                color: tab === id ? "var(--accent)" : "var(--ink-muted)",
              }}
            >
              <Icon size={14} strokeWidth={1.5} />
              {label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {tab === "vault" ? (
            <div className="divide-y rounded border" style={{ borderColor: "var(--hairline-strong)" }}>
              {VAULT_IMPORT_ITEMS.map((item) => {
                const already = importedIds.includes(item.id);
                const isBusy = busyId === item.id;
                return (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span dir="ltr" className="font-mono-num font-semibold" style={{ color: "var(--accent)" }}>
                          {item.id}
                        </span>
                        <span style={{ color: "var(--ink-muted)" }}>· {t(locale, item.sourceLabel.en, item.sourceLabel.ar)}</span>
                        <span className="font-mono-num" style={{ color: "var(--ink-subtle)" }}>
                          ·{" "}
                          {t(
                            locale,
                            `${item.pageCount}p · OCR ${Math.round(item.ocrConfidence * 100)}%`,
                            `${item.pageCount} صفحات · دقة القراءة ${Math.round(item.ocrConfidence * 100)}%`
                          )}
                        </span>
                      </div>
                      <div dir="ltr" className="font-mono-num mt-1 truncate text-xs font-medium">
                        {item.fileName}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      data-testid={`import-vault-${item.id}`}
                      onClick={() => handleVaultPick(item)}
                      className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                      style={{ backgroundColor: already ? "var(--verified)" : "var(--accent)" }}
                    >
                      {isBusy ? <Loader2 size={13} className="animate-spin" /> : already ? <CheckCircle2 size={13} strokeWidth={1.5} /> : null}
                      {already ? t(locale, "Imported (Re-run)", "مُضاف (إعادة التحليل)") : t(locale, "Extract & Import", "استخراج وإضافة")}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.pdf"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    e.target.value = "";
                    stageFiles(files);
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  data-testid="custom-file-upload-btn"
                  disabled={busyId !== null}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    stageFiles(Array.from(e.dataTransfer.files));
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center text-xs transition-colors hover:border-[var(--accent)] hover:bg-[var(--ground)] disabled:opacity-60"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--ground)" }}
                >
                  <Upload size={16} strokeWidth={1.7} />
                  <span className="font-semibold">
                    {t(locale, "Upload your contracts: click or drop one or more PDFs here (up to 3 MB each)", "ارفع عقودك: اضغط أو أسقط ملف PDF واحداً أو أكثر هنا (حتى 3 ميجابايت للملف)")}
                  </span>
                </button>
                <p className="mt-1.5 text-[12px]" style={{ color: "var(--ink-muted)" }}>
                  {t(
                    locale,
                    "Choose your files, then confirm. The window closes and the AI reads every file in the background; the system then connects the contracts to each other and to your portfolio.",
                    "اختر ملفاتك ثم أكّد. تُغلق النافذة ويقرأ الذكاء الاصطناعي كل ملف في الخلفية، ثم يربط النظام بين العقود وبينها وبين محفظتك."
                  )}
                </p>
                {staged.length > 0 && (
                  <div className="mt-3 rounded border" style={{ borderColor: "var(--hairline-strong)" }} data-testid="staged-files">
                    <ul className="divide-y" style={{ borderColor: "var(--hairline)" }}>
                      {staged.map((f) => (
                        <li key={f.name} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                          <span dir="ltr" className="truncate font-medium">
                            {f.name}
                          </span>
                          <span className="flex shrink-0 items-center gap-3">
                            <span dir="ltr" className="font-mono-num" style={{ color: "var(--ink-subtle)" }}>
                              {Math.max(1, Math.round(f.size / 1024))} KB
                            </span>
                            <button type="button" aria-label={t(locale, `Remove ${f.name}`, `إزالة ${f.name}`)} onClick={() => setStaged(staged.filter((x) => x !== f))}>
                              <X size={13} strokeWidth={1.6} />
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="border-t p-3" style={{ borderColor: "var(--hairline)" }}>
                      <button
                        type="button"
                        data-testid="start-analysis-btn"
                        disabled={busyId !== null}
                        onClick={() => void startAnalysis()}
                        className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                        style={{ backgroundColor: "var(--teal)" }}
                      >
                        {t(locale, `Upload and analyze (${staged.length})`, `رفع وتحليل (${staged.length})`)}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <details>
                <summary className="cursor-pointer text-[12px]" style={{ color: "var(--ink-muted)" }}>
                  {t(locale, "Paste contract text instead", "الصق نص العقد بدلاً من ذلك")}
                </summary>
                <textarea
                  rows={4}
                  value={localText}
                  data-testid="local-contract-textarea"
                  onChange={(e) => setLocalText(e.target.value)}
                  placeholder={t(locale, "Arabic or English contract text (80+ characters)...", "نص العقد بالعربية أو الإنجليزية (80 حرفاً على الأقل)...")}
                  className="mt-2 w-full rounded-lg border p-3 text-xs outline-none focus:border-[var(--accent)]"
                  style={{ borderColor: "var(--hairline-strong)", backgroundColor: "var(--sheet)" }}
                />
                <button
                  type="button"
                  disabled={busyId !== null || !localText.trim()}
                  data-testid="submit-local-extract-btn"
                  onClick={() => {
                    setBatchSize(1);
                    setStatusOpen(true);
                    onClose();
                    void analyze([{ name: "Pasted_Contract.txt", id: uploadId(localText.slice(0, 200)), text: localText }]);
                  }}
                  className="mt-2 inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-45"
                  style={{ backgroundColor: "var(--teal)" }}
                >
                  {t(locale, "Analyse this text", "تحليل هذا النص")}
                </button>
              </details>
            </div>
          )}

          {/* Live analysis flow */}
          {stage > 0 && (
            <ol className="mt-4 space-y-1.5 text-xs" data-testid="analysis-stages">
              {stages.map((label, i) => {
                const n = (i + 1) as Stage;
                const state = stage > n ? "done" : stage === n ? "active" : "wait";
                return (
                  <li key={label} className="flex items-center gap-2" style={{ color: state === "wait" ? "var(--ink-subtle)" : "var(--ink)" }}>
                    {state === "done" ? (
                      <CheckCircle2 size={14} strokeWidth={1.6} style={{ color: "var(--verified)" }} />
                    ) : state === "active" ? (
                      <Loader2 size={14} className="animate-spin" style={{ color: "var(--accent)" }} />
                    ) : (
                      <span className="inline-block h-3.5 w-3.5 rounded-full border" style={{ borderColor: "var(--hairline-strong)" }} />
                    )}
                    {label}
                  </li>
                );
              })}
            </ol>
          )}

          {uploadNote && (
            <div
              className="mt-4 whitespace-pre-line rounded-md border px-3 py-2 text-[12px]"
              style={{ backgroundColor: "var(--caution-tint)", borderColor: "var(--caution-border)", color: "var(--caution)" }}
              data-testid="upload-note"
            >
              {uploadNote}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
