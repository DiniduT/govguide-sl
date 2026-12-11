"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Backpack,
  Camera,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Coins,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  Flag,
  Globe,
  Lightbulb,
  ListChecks,
  Loader2,
  MapPin,
  MessageSquarePlus,
  MessageSquareText,
  PartyPopper,
  Printer,
  RotateCcw,
  Scale,
  Share2,
  ShieldCheck,
  Star,
  Wrench,
  X,
} from "lucide-react";
import type { Language, ServiceRecord } from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface ServiceDetailDrawerProps {
  service: ServiceRecord;
  language: Language;
  checkedDocs: Record<string, boolean>;
  onToggleDoc: (docId: string) => void;
  onResetServiceDocs: (docIds: string[]) => void;
  onServiceUpdated?: (updated: ServiceRecord) => void;
  onClose: () => void;
  onAskAi: (service: ServiceRecord) => void;
}

interface CitizenTip {
  id: string;
  author: string;
  text: string;
  date: string;
}

export function ServiceDetailDrawer({
  service,
  language,
  checkedDocs,
  onToggleDoc,
  onResetServiceDocs,
  onClose,
  onAskAi,
}: ServiceDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<"checklist" | "steps" | "fees">(
    "checklist"
  );
  const [docViewFilter, setDocViewFilter] = useState<
    "all" | "originals" | "copies"
  >("all");
  const [copied, setCopied] = useState(false);
  const [fixingRow, setFixingRow] = useState<number | null>(null);
  const [altLinks, setAltLinks] = useState<
    Record<number, { url: string; note?: string }>
  >({});
  const [openOriginals, setOpenOriginals] = useState(true);
  const [openCopies, setOpenCopies] = useState(true);
  const [openForms, setOpenForms] = useState(true);
  const [visitEssentials, setVisitEssentials] = useState<
    Record<string, boolean>
  >({});

  // Citizen Tips State
  const [tips, setTips] = useState<CitizenTip[]>([]);
  const [tipAuthor, setTipAuthor] = useState("");
  const [tipInput, setTipInput] = useState("");

  // Citizen Rating & Outdated Report State
  const [userRating, setUserRating] = useState<number>(5);
  const [hasRated, setHasRated] = useState(false);
  const [reportedOutdated, setReportedOutdated] = useState(false);

  const t = UI_STRINGS[language];
  const tipsStorageKey = `govguide_tips_${service.id}`;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(tipsStorageKey);
      if (saved) {
        setTips(JSON.parse(saved));
      } else {
        setTips([
          {
            id: "default-tip-1",
            author: "Verified Citizen",
            text: "Arrive before 8:30 AM to collect your queue token early, and keep your original NIC + 2 photocopies in a clear folder.",
            date: "2026",
          },
        ]);
      }

      const savedRate = window.localStorage.getItem(
        `govguide_rate_${service.id}`
      );
      if (savedRate) {
        setUserRating(Number(savedRate));
        setHasRated(true);
      } else {
        setUserRating(5);
        setHasRated(false);
      }
      setReportedOutdated(false);
    } catch {}
  }, [tipsStorageKey, service.id]);

  function handleRateService(stars: number) {
    setUserRating(stars);
    setHasRated(true);
    try {
      window.localStorage.setItem(`govguide_rate_${service.id}`, String(stars));
    } catch {}
  }

  function handleAddTip(e: React.FormEvent) {
    e.preventDefault();
    if (!tipInput.trim()) return;
    const newTip: CitizenTip = {
      id: `tip-${Date.now()}`,
      author: tipAuthor.trim() || "Sri Lankan Citizen",
      text: tipInput.trim(),
      date: new Date().toLocaleDateString(),
    };
    const next = [newTip, ...tips];
    setTips(next);
    setTipInput("");
    try {
      window.localStorage.setItem(tipsStorageKey, JSON.stringify(next));
    } catch {}
  }

  const allDocIds = [
    ...(Array.isArray(service.required_documents?.originals)
      ? service.required_documents.originals.map((d) => d.id)
      : []),
    ...(Array.isArray(service.required_documents?.certified_photocopies)
      ? service.required_documents.certified_photocopies.map((d) => d.id)
      : []),
  ];
  const completedCount = allDocIds.filter((id) => checkedDocs[id]).length;
  const progressPct =
    allDocIds.length > 0
      ? Math.round((completedCount / allDocIds.length) * 100)
      : 0;
  const isAllReady = allDocIds.length > 0 && completedCount === allDocIds.length;

  function buildChecklistSummaryText() {
    const lines: string[] = [
      `*GovGuide — ${service.title[language]}*`,
      `🏛️ ${service.department[language]}`,
      `📊 Readiness: ${completedCount}/${allDocIds.length} (${progressPct}%)`,
      "",
      `*${t.originalsHeading}:*`,
      ...service.required_documents.originals.map(
        (d) => `${checkedDocs[d.id] ? "✅" : "⬜"} ${d.label[language]}`
      ),
      "",
      `*${t.copiesHeading}:*`,
      ...service.required_documents.certified_photocopies.map(
        (d) => `${checkedDocs[d.id] ? "✅" : "⬜"} ${d.label[language]}`
      ),
      "",
      `📷 ${t.photoHeading}: ${service.required_documents.photo_specifications[language]}`,
      `🌐 Portal: ${service.official_portal_url}`,
    ];
    return lines.join("\n");
  }

  async function handleCopyChecklist() {
    try {
      await navigator.clipboard.writeText(buildChecklistSummaryText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  function handleShareWhatsApp() {
    const u = new URL("https://example.com");
    u.hostname = "api." + "whatsapp.com";
    u.pathname = "/send";
    u.searchParams.set("text", buildChecklistSummaryText());
    window.open(u.toString(), "_blank", "noopener,noreferrer");
  }

  function handleFindNearestOffice() {
    const u = new URL("https://google.com");
    u.pathname = "/maps/search/";
    u.searchParams.set("api", "1");
    u.searchParams.set(
      "query",
      `${service.department.en} near me Sri Lanka`
    );
    window.open(u.toString(), "_blank", "noopener,noreferrer");
  }

  function handlePrintSummary() {
    const esc = (s: string) =>
      String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    const origHtml = service.required_documents.originals
      .map(
        (d) =>
          `<li><span class="box">${checkedDocs[d.id] ? "✓" : ""}</span> ${esc(
            d.label[language] || d.label.en
          )}</li>`
      )
      .join("");

    const copyHtml = service.required_documents.certified_photocopies
      .map(
        (d) =>
          `<li><span class="box">${checkedDocs[d.id] ? "✓" : ""}</span> ${esc(
            d.label[language] || d.label.en
          )}</li>`
      )
      .join("");

    const stepsHtml = (service.step_by_step_process || [])
      .map(
        (st) =>
          `<div class="step"><strong>Step ${st.step}: ${esc(
            st.office[language] || st.office.en
          )}</strong><p>${esc(
            st.instruction[language] || st.instruction.en
          )}</p></div>`
      )
      .join("");

    const feesHtml = (service.official_fees_lkr?.[language] || [])
      .map((f) => `<li>${esc(f)}</li>`)
      .join("");

    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(service.title[language] || service.title.en)} - GovGuide</title>
  <style>
    @page { size: A4; margin: 16mm; }
    body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #0f172a; line-height: 1.5; margin: 0; padding: 16px; }
    .header { border-bottom: 3px solid #8D153A; padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-end; }
    .brand { font-size: 12px; font-weight: 800; color: #8D153A; text-transform: uppercase; letter-spacing: 0.08em; }
    h1 { font-size: 20px; margin: 4px 0 4px; color: #0f172a; }
    .dept { font-size: 13px; color: #00534E; font-weight: 600; margin: 0; }
    .meta { font-size: 11px; color: #64748b; text-align: right; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: #8D153A; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin: 18px 0 10px; }
    ul.checklist { list-style: none; padding: 0; margin: 0; }
    ul.checklist li { display: flex; align-items: flex-start; gap: 10px; padding: 6px 0; border-bottom: 1px dashed #f1f5f9; font-size: 13px; }
    .box { display: inline-flex; align-items: center; justify-content: center; width: 15px; height: 15px; border: 1.5px solid #475569; border-radius: 3px; font-size: 11px; font-weight: bold; color: #059669; flex-shrink: 0; margin-top: 2px; }
    .step { margin-bottom: 10px; padding: 8px 12px; background: #f8fafc; border-left: 3px solid #8D153A; border-radius: 4px; font-size: 12.5px; }
    .step strong { display: block; margin-bottom: 2px; color: #0f172a; }
    .step p { margin: 0; color: #334155; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 10px; }
    .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; font-size: 12.5px; }
    .footer { margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">GovGuide • Official Citizen Checklist</div>
      <h1>${esc(service.title[language] || service.title.en)}</h1>
      <p class="dept">${esc(service.department[language] || service.department.en)}</p>
    </div>
    <div class="meta">
      <div>Generated: ${new Date().toLocaleDateString()}</div>
      <div>Verified: ${esc(service.last_verified_date)}</div>
    </div>
  </div>
  <h2>${esc(t.originalsHeading)}</h2>
  <ul class="checklist">${origHtml || "<li>None required</li>"}</ul>
  <h2>${esc(t.copiesHeading)}</h2>
  <ul class="checklist">${copyHtml || "<li>None required</li>"}</ul>
  <div class="grid">
    <div class="card">
      <strong>${esc(t.feesHeading)}</strong>
      <ul style="margin: 6px 0 0; padding-left: 18px;">${feesHtml}</ul>
    </div>
    <div class="card">
      <strong>${esc(t.processingHeading)}</strong>
      <p style="margin: 6px 0;">${esc(service.estimated_processing_time[language] || service.estimated_processing_time.en)}</p>
      <strong>${esc(t.photoHeading)}</strong>
      <p style="margin: 4px 0 0;">${esc(service.required_documents.photo_specifications[language] || service.required_documents.photo_specifications.en)}</p>
    </div>
  </div>
  <h2>${esc(t.tabSteps)}</h2>
  ${stepsHtml}
  <div class="footer">
    <span>Official Portal: ${esc(service.official_portal_url)}</span>
    <span>Government Information Centre: 1919</span>
  </div>
</body>
</html>`;

    // Hidden iframe works reliably inside Android APK WebView & Mobile browsers
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch {
          window.print();
        }
        setTimeout(() => document.body.removeChild(iframe), 2000);
      }, 300);
    } else {
      window.print();
    }
  }

  async function handleReportBrokenLink(
    rowIdx: number,
    formName: string,
    formCode?: string
  ) {
    if (fixingRow !== null || altLinks[rowIdx]) return;
    setFixingRow(rowIdx);
    try {
      const res = await fetch("/api/fix-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          formCode: formCode ?? "",
          formName,
          departmentName: service.department.en,
          currentUrl: service.downloads_section?.downloads_page_url ?? "",
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          updated_url?: string;
          verified_source_note?: string;
        };
        if (data.updated_url) {
          setAltLinks((prev) => ({
            ...prev,
            [rowIdx]: {
              url: data.updated_url!,
              note: data.verified_source_note,
            },
          }));
        }
      }
    } catch (err) {
      console.error("Report broken link failed:", err);
    } finally {
      setFixingRow(null);
    }
  }

  const cleanHostLabel = (() => {
    try {
      return new URL(service.official_portal_url).hostname.replace(
        /^www\./,
        ""
      );
    } catch {
      return service.official_portal_url
        .replace(/^https?:\/\//, "")
        .split("/")[0];
    }
  })();

  const officeEssentialsList = [
    {
      id: "pen",
      label:
        language === "si"
          ? "නිල් හෝ කළු පෑනක් රැගෙන යන්න"
          : language === "ta"
            ? "நீலம் அல்லது கருப்பு பேனா எடுத்துச் செல்லவும்"
            : "Carry a blue or black ballpoint pen",
    },
    {
      id: "cash",
      label:
        language === "si"
          ? "රජයේ ගාස්තු සඳහා මාරු මුදල් (Cash) රැගෙන යන්න"
          : language === "ta"
            ? "அரசு கட்டணங்களுக்கு சில்லறை பணம் வைத்திருக்கவும்"
            : "Bring exact cash / small denominations for counter fees",
    },
    {
      id: "copies",
      label:
        language === "si"
          ? "සෑම ලේඛනයකම අමතර ඡායා පිටපත් 2 බැගින් තබාගන්න"
          : language === "ta"
            ? "ஒவ்வொரு ஆவணத்திலும் 2 கூடுதல் நகல்கள் வைத்திருக்கவும்"
            : "Keep 2 extra photocopies of every document",
    },
  ];

  const feesList =
    service.official_fees_lkr?.[language] ||
    service.official_fees_lkr?.en ||
    [];
  const normalFeeLine =
    feesList.find((f) => /normal|standard|සාමාන්‍ය|சாதாரண/i.test(f)) ||
    feesList[0] ||
    "Standard Government Fee";
  const oneDayFeeLine =
    feesList.find((f) =>
      /one-day|one day|express|urgent|එක්දින|ஒரு நாள்/i.test(f)
    ) || null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-[2px] sm:items-center sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="flex h-[94dvh] w-full max-w-2xl flex-col rounded-t-3xl bg-white shadow-2xl sm:h-[88vh] sm:rounded-2xl overflow-hidden animate-sheet-up dark:border dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 border-b border-slate-100 bg-gradient-to-br from-civic-maroon via-civic-maroon to-civic-maroonDark px-3.5 py-3.5 text-white dark:border-slate-800 sm:px-6 sm:py-4">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-rose-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 transition hover:bg-white/25 sm:hidden"
                >
                  <ArrowLeft className="h-3 w-3" />
                  <span>{t.backToServices}</span>
                </button>
                <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5">
                  <ShieldCheck className="h-3 w-3 shrink-0" />
                  <span className="truncate">{service.department[language]}</span>
                </span>
              </div>
              <h2 className="mt-2 text-sm font-bold leading-snug sm:text-lg">
                {service.title[language]}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-xl bg-white/10 p-2 text-white/90 transition hover:bg-white/20 active:scale-95"
              aria-label={t.close}
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>

          {/* Quick Citizen Action Strip */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleFindNearestOffice}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 transition hover:bg-white/25 active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>
                {language === "si"
                  ? "ළඟම කාර්යාලය (Maps)"
                  : language === "ta"
                    ? "அருகிலுள்ள அலுவலகம்"
                    : "Nearest Office (Maps)"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/25 border border-emerald-300/30 px-2.5 py-1.5 text-[11px] font-bold text-emerald-100 transition hover:bg-emerald-500/35 active:scale-95"
            >
              <Share2 className="h-3.5 w-3.5 shrink-0" />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handlePrintSummary}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/25 active:scale-95"
            >
              <Printer className="h-3.5 w-3.5 shrink-0" />
              <span>Print / PDF</span>
            </button>
          </div>

          {/* Readiness Progress Bar */}
          <div className="mt-2.5 rounded-xl bg-black/20 px-3 py-2">
            <div className="flex items-center justify-between text-xs text-rose-50">
              <span className="font-medium">
                {completedCount}/{allDocIds.length} {t.docsReady}
              </span>
              <span
                className={`font-bold ${
                  isAllReady ? "text-emerald-300" : "text-white"
                }`}
              >
                {isAllReady ? t.allReadyBadge : `${progressPct}%`}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  isAllReady
                    ? "bg-gradient-to-r from-emerald-300 to-emerald-400"
                    : "bg-emerald-400"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="shrink-0 grid grid-cols-3 border-b border-slate-200 bg-slate-50/90 px-1.5 pt-1.5 dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 sm:pt-2">
          <button
            type="button"
            onClick={() => setActiveTab("checklist")}
            className={`flex items-center justify-center gap-1 border-b-2 pb-2 pt-1 text-[11px] font-bold transition sm:gap-1.5 sm:pb-2.5 sm:text-sm ${
              activeTab === "checklist"
                ? "border-civic-maroon text-civic-maroon dark:border-amber-400 dark:text-amber-300"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <ListChecks className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="truncate">{t.tabChecklist}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("steps")}
            className={`flex items-center justify-center gap-1 border-b-2 pb-2 pt-1 text-[11px] font-bold transition sm:gap-1.5 sm:pb-2.5 sm:text-sm ${
              activeTab === "steps"
                ? "border-civic-maroon text-civic-maroon dark:border-amber-400 dark:text-amber-300"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="truncate">{t.tabSteps}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("fees")}
            className={`flex items-center justify-center gap-1 border-b-2 pb-2 pt-1 text-[11px] font-bold transition sm:gap-1.5 sm:pb-2.5 sm:text-sm ${
              activeTab === "fees"
                ? "border-civic-maroon text-civic-maroon dark:border-amber-400 dark:text-amber-300"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <Coins className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="truncate">{t.tabFees}</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden bg-stone-50/70 p-3.5 space-y-4 dark:bg-[#0B0F19] sm:p-6 sm:space-y-5">
          {/* Complete This Online Card */}
          {service.online_service?.is_available && (() => {
            const os = service.online_service;
            const portalName =
              typeof os.portal_name === "string"
                ? os.portal_name
                : os.portal_name[language] ?? os.portal_name.en;
            const stepsList = Array.isArray(os.online_steps)
              ? os.online_steps
              : os.online_steps[language] ?? os.online_steps.en ?? [];

            return (
              <div className="animate-fade-up rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/90 via-emerald-50/70 to-white p-3.5 shadow-xs dark:border-teal-800/60 dark:from-teal-950/60 dark:via-slate-900 dark:to-slate-900 sm:p-4">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white">
                      <Globe className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-teal-900 dark:text-teal-300">
                        {t.completeOnlineTitle}
                      </h3>
                      <p className="truncate text-xs font-semibold text-teal-700 dark:text-teal-400">
                        {portalName}
                      </p>
                    </div>
                  </div>
                                       
               {os.online_url && (
                 <a
                   href={os.online_url}
                   target="_blank"
                   rel="noopener noreferrer"
                   className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800 active:scale-95 sm:w-auto"
                 >
                   <span>
                     {language === "si"
                       ? "මාර්ගගත පද්ධතියට පිවිසෙන්න"
                       : language === "ta"
                         ? "ஆன்லைன் தளத்திற்குச் செல்லவும்"
                         : "Open Online Portal"}
                   </span>
                   <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                 </a>
               )}


                </div>
                {stepsList.length > 0 && (
                  <ol className="mt-3 space-y-1.5 border-t border-teal-200/60 pt-2.5 text-xs text-teal-950 dark:border-teal-800/50 dark:text-slate-200">
                    {stepsList.map((s, idx) => (
                      <li key={idx} className="leading-relaxed break-words">
                        {s}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            );
          })()}

          {activeTab === "checklist" && (
            <>
              {isAllReady && (
                <div className="animate-fade-up flex items-center gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-3 text-emerald-950 shadow-2xs sm:p-3.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white sm:h-9 sm:w-9">
                    <PartyPopper className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <p className="text-xs font-semibold leading-snug sm:text-sm">
                    {t.allReadyBanner}
                  </p>
                </div>
              )}

              {/* Document View Scenario Wizard Filter */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200/80 bg-white p-2 dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: "all", label: "All Docs" },
                      { id: "originals", label: "Originals Only" },
                      { id: "copies", label: "Copies & Forms" },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setDocViewFilter(mode.id)}
                      className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                        docViewFilter === mode.id
                          ? "bg-civic-maroon text-white shadow-2xs dark:bg-amber-500 dark:text-slate-950"
                          : "text-slate-600 hover:bg-stone-100 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyChecklist()}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-stone-200/80 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-stone-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-700 dark:text-emerald-300">
                          {t.copiedChecklist}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{t.copyChecklist}</span>
                      </>
                    )}
                  </button>
                  {completedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => onResetServiceDocs(allDocIds)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-stone-200/80 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-stone-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.resetChecklist}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Originals Accordion */}
              {(docViewFilter === "all" || docViewFilter === "originals") && (
                <section className="rounded-2xl border border-stone-200/80 bg-white p-3 dark:border-slate-800 dark:bg-[#111827] sm:p-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenOriginals((v) => !v)}
                    className="flex w-full items-center justify-between gap-2 text-left"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-xs font-bold uppercase tracking-wider text-civic-maroon dark:text-rose-400">
                      <FileText className="h-4 w-4 shrink-0" />
                      <span className="truncate">{t.originalsHeading}</span>
                      <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-civic-maroon dark:bg-rose-950/60 dark:text-rose-300">
                        {
                          service.required_documents.originals.filter(
                            (d) => checkedDocs[d.id]
                          ).length
                        }
                        /{service.required_documents.originals.length}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {openOriginals ? "▲" : "▼"}
                    </span>
                  </button>
                  {openOriginals && (
                    <div className="mt-2.5 space-y-2">
                      {service.required_documents.originals.map((doc) => {
                        const checked = Boolean(checkedDocs[doc.id]);
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => onToggleDoc(doc.id)}
                            className={`flex w-full items-start gap-2.5 rounded-2xl border p-3 text-left transition-all duration-200 active:scale-[0.99] sm:gap-3 sm:p-3.5 ${
                              checked
                                ? "border-emerald-300 bg-emerald-50/80 shadow-2xs dark:border-emerald-700/60 dark:bg-emerald-950/40"
                                : "border-stone-200/80 bg-stone-50/60 hover:border-stone-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700"
                            }`}
                          >
                            {checked ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 animate-check-pop dark:text-emerald-400 sm:h-5 sm:w-5" />
                            ) : (
                              <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600 sm:h-5 sm:w-5" />
                            )}
                            <span
                              className={`text-xs leading-snug break-words sm:text-sm transition-colors ${
                                checked
                                  ? "text-emerald-950 line-through decoration-emerald-400 dark:text-emerald-200"
                                  : "text-zinc-800 dark:text-slate-100"
                              }`}
                            >
                              {doc.label[language]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* Certified Photocopies Accordion */}
              {(docViewFilter === "all" || docViewFilter === "copies") && (
                <section className="rounded-2xl border border-stone-200/80 bg-white p-3 dark:border-slate-800 dark:bg-[#111827] sm:p-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenCopies((v) => !v)}
                    className="flex w-full items-center justify-between gap-2 text-left"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                      <FileCheck2 className="h-4 w-4 shrink-0" />
                      <span className="truncate">{t.copiesHeading}</span>
                      <span className="shrink-0 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                        {
                          service.required_documents.certified_photocopies.filter(
                            (d) => checkedDocs[d.id]
                          ).length
                        }
                        /
                        {
                          service.required_documents.certified_photocopies
                            .length
                        }
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {openCopies ? "▲" : "▼"}
                    </span>
                  </button>
                  {openCopies && (
                    <div className="mt-2.5 space-y-2">
                      {service.required_documents.certified_photocopies.map(
                        (doc) => {
                          const checked = Boolean(checkedDocs[doc.id]);
                          return (
                            <button
                              key={doc.id}
                              type="button"
                              onClick={() => onToggleDoc(doc.id)}
                              className={`flex w-full items-start gap-2.5 rounded-2xl border p-3 text-left transition-all duration-200 active:scale-[0.99] sm:gap-3 sm:p-3.5 ${
                                checked
                                  ? "border-emerald-300 bg-emerald-50/80 shadow-2xs dark:border-emerald-700/60 dark:bg-emerald-950/40"
                                  : "border-stone-200/80 bg-stone-50/60 hover:border-stone-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700"
                              }`}
                            >
                              {checked ? (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 animate-check-pop dark:text-emerald-400 sm:h-5 sm:w-5" />
                              ) : (
                                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600 sm:h-5 sm:w-5" />
                              )}
                              <span
                                className={`text-xs leading-snug break-words sm:text-sm transition-colors ${
                                  checked
                                    ? "text-emerald-950 line-through decoration-emerald-400 dark:text-emerald-200"
                                    : "text-zinc-800 dark:text-slate-100"
                                }`}
                              >
                                {doc.label[language]}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  )}
                </section>
              )}

              {/* Official Downloads Accordion */}
              {(docViewFilter === "all" || docViewFilter === "copies") &&
                service.downloads_section && (
                  <section className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-3 dark:border-indigo-900/50 dark:bg-indigo-950/25 sm:p-4">
                    <button
                      type="button"
                      onClick={() => setOpenForms((v) => !v)}
                      className="flex w-full items-center justify-between gap-2 text-left"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
                        <Download className="h-4 w-4 shrink-0" />
                        <span className="truncate">
                          {service.downloads_section.section_title[language] ??
                            service.downloads_section.section_title.en}
                        </span>
                        {service.downloads_section.required_forms.length >
                          0 && (
                          <span className="shrink-0 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-900 dark:bg-indigo-900/60 dark:text-indigo-200">
                            {service.downloads_section.required_forms.length}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                        {openForms ? "▲" : "▼"}
                      </span>
                    </button>

                    {openForms && (
                      <div className="mt-3 space-y-2.5">
                        <a
                          href={service.downloads_section.downloads_page_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          onClick={(e) => {
                            const url = service.downloads_section!.downloads_page_url;
                            if (url && typeof window !== "undefined") {
                              e.preventDefault();
                              window.open(url, "_system");
                              window.location.href = url;
                            }
                          }}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 active:scale-95 sm:w-auto"
                        >
                          <span>{t.goToDownloadsBtn}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>

                        {service.downloads_section.required_forms.length >
                          0 && (
                          <div className="space-y-2">
                            {service.downloads_section.required_forms.map(
                              (form, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-xl border border-indigo-100 bg-white p-3 space-y-2 shadow-2xs dark:border-slate-800 dark:bg-[#111827]"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <p className="text-xs font-bold text-slate-900 break-words dark:text-slate-100 sm:text-sm">
                                      {form.form_name[language] ??
                                        form.form_name.en}
                                    </p>
                                    {form.form_code && (
                                      <span className="shrink-0 rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
                                        {form.form_code}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                        <a
                          href={service.downloads_section?.downloads_page_url || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          onClick={(e) => {
                            const url = service.downloads_section!.downloads_page_url;
                            if (url && typeof window !== "undefined") {
                              e.preventDefault();
                              window.open(url, "_system");
                              window.location.href = url;
                            }
                          }}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 active:scale-95 sm:w-auto"
                        >
                          <span>{t.goToDownloadsBtn}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>


                                    {altLinks[idx] ? (
                                                                          <a
                                     href={
                                     (form as { download_url?: string })
                                       .download_url ||
                                     service.downloads_section
                                       ?.downloads_page_url ||
                                     "#"
                                   }

                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 active:scale-95"
                                    >
                                      <Download className="h-3.5 w-3.5 shrink-0" />
                                      <span>
                                        {language === "si"
                                          ? "පෝරමය බාගන්න"
                                          : language === "ta"
                                            ? "படிவத்தைப் பதிவிறக்கவும்"
                                            : "Download Form"}
                                      </span>
                                      <ExternalLink className="h-3 w-3 shrink-0" />
                                    </a>

                                    ) : (
                                      <button
                                        type="button"
                                        disabled={fixingRow !== null}
                                        onClick={() =>
                                          void handleReportBrokenLink(
                                            idx,
                                            form.form_name.en,
                                            form.form_code
                                          )
                                        }
                                        className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-50"
                                      >
                                        {fixingRow === idx ? (
                                          <>
                                            <Loader2 className="h-3 w-3 animate-spin" />
                                            <span>{t.searchingGovLk}</span>
                                          </>
                                        ) : (
                                          <>
                                            <Wrench className="h-3 w-3 shrink-0" />
                                            <span>{t.reportBrokenLinkBtn}</span>
                                          </>
                                        )}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                )}

              {/* Photo Specifications */}
              <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-500/30 dark:bg-amber-950/30 sm:p-4">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                  <Camera className="h-4 w-4 shrink-0" />
                  <span>{t.photoHeading}</span>
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-amber-950 break-words dark:text-amber-100 sm:text-sm">
                  {service.required_documents.photo_specifications[language]}
                </p>
              </section>

              {/* Office Visit Pre-Checklist Reminder */}
              <section className="rounded-2xl border border-stone-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111827] sm:p-4">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  <Backpack className="h-4 w-4 shrink-0 text-[#8D153A] dark:text-amber-400" />
                  <span>
                    {language === "si"
                      ? "කාර්යාලයට යන්න කලින් පරීක්ෂා කරන්න"
                      : language === "ta"
                        ? "அலுவலகம் செல்லும் முன் சரிபார்க்கவும்"
                        : "Before You Visit the Office"}
                  </span>
                </h3>
                <div className="mt-2.5 space-y-1.5">
                  {officeEssentialsList.map((item) => {
                    const done = Boolean(visitEssentials[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setVisitEssentials((p) => ({
                            ...p,
                            [item.id]: !p[item.id],
                          }))
                        }
                        className="flex w-full items-center gap-2 rounded-xl border border-stone-200/80 bg-stone-50/70 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                        )}
                        <span
                          className={done ? "line-through text-slate-400 dark:text-slate-500" : ""}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {activeTab === "steps" && (
            <div className="space-y-4">
              <div className="relative space-y-3">
                {service.step_by_step_process.map((step, idx) => (
                  <div
                    key={step.step}
                    style={{ animationDelay: `${idx * 55}ms` }}
                    className="animate-fade-up relative flex items-start gap-3 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-xs transition hover:border-rose-200 hover:shadow-sm dark:border-slate-800 dark:bg-[#111827] dark:hover:border-amber-500/40 sm:gap-3.5 sm:p-4"
                  >
                    <div className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-civic-maroon to-civic-maroonDark text-xs font-bold text-white shadow-sm sm:h-8 sm:w-8 sm:text-sm">
                      {step.step}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-bold text-zinc-900 break-words dark:text-slate-100 sm:text-sm">
                        {step.office[language]}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-600 break-words dark:text-slate-300 sm:text-sm">
                        {step.instruction[language]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Citizen Office Tips & Queue Insights */}
              <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 space-y-3 dark:border-amber-500/30 dark:bg-amber-950/30">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-950 dark:text-amber-200">
                    {language === "si"
                      ? "පුරවැසි අත්දැකීම් සහ පෝලිම් උපදෙස් (Citizen Tips)"
                      : "Citizen Office Tips & Queue Insights"}
                  </h3>
                </div>

                <div className="space-y-2">
                  {tips.map((tp) => (
                    <div
                      key={tp.id}
                      className="rounded-xl border border-amber-200/80 bg-white p-3 text-xs space-y-1 dark:border-slate-800 dark:bg-[#111827]"
                    >
                      <p className="text-slate-800 leading-relaxed dark:text-slate-200">
                        {tp.text}
                      </p>
                      <p className="text-[10px] font-bold text-slate-400">
                        — {tp.author} ({tp.date})
                      </p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddTip} className="space-y-2 pt-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tipAuthor}
                      onChange={(e) => setTipAuthor(e.target.value)}
                      placeholder="Your name (optional)"
                      className="w-1/3 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      value={tipInput}
                      onChange={(e) => setTipInput(e.target.value)}
                      placeholder="Share a helpful tip (e.g., best time to visit, counter number)..."
                      className="flex-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="submit"
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-700"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Add Tip</span>
                    </button>
                  </div>
                </form>
              </section>
            </div>
          )}

          {activeTab === "fees" && (
            <div className="space-y-4 animate-fade-up">
              {/* Side-by-Side Normal vs One-Day Service Comparison */}
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3.5 dark:border-indigo-800/50 dark:bg-indigo-950/25 sm:p-4 space-y-2.5">
                <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-950 dark:text-indigo-200">
                  <Scale className="h-4 w-4 text-indigo-700 dark:text-indigo-400 shrink-0" />
                  <span>Normal vs One-Day / Express Comparison</span>
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-stone-200/80 bg-white p-3 text-xs space-y-1 dark:border-slate-800 dark:bg-[#111827]">
                    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Normal Service
                    </span>
                    <p className="font-bold text-zinc-900 dark:text-slate-100">{normalFeeLine}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Processing: {service.estimated_processing_time[language]}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs space-y-1 dark:border-amber-500/30 dark:bg-amber-950/30">
                    <span className="inline-block rounded-md bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-950 dark:bg-amber-500/20 dark:text-amber-300">
                      One-Day / Priority Option
                    </span>
                    <p className="font-bold text-zinc-900 dark:text-amber-100">
                      {oneDayFeeLine ||
                        "Check counter / portal for One-Day availability"}
                    </p>
                    <p className="text-[11px] text-amber-900 dark:text-amber-200/80">
                      {oneDayFeeLine
                        ? "Issued Same Day (Head Office / Selected Branches)"
                        : "Standard processing schedule applies"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111827] sm:p-4">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  <Coins className="h-4 w-4 shrink-0 text-civic-maroon dark:text-amber-400" />
                  <span>{t.feesHeading}</span>
                </h3>
                <ul className="mt-3 space-y-2">
                  {service.official_fees_lkr[language].map((fee, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-stone-200/80 bg-stone-50/70 p-3 text-xs text-zinc-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100 sm:text-sm"
                    >
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-civic-maroon dark:bg-amber-400" />
                      <span className="break-words">{fee}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-[#111827] sm:p-4">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  <Clock className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
                  <span>{t.processingHeading}</span>
                </h3>
                <p className="mt-2 text-xs font-medium text-zinc-800 break-words dark:text-slate-100 sm:text-sm">
                  {service.estimated_processing_time[language]}
                </p>
              </div>

              <div className="rounded-2xl border border-teal-200 bg-teal-50/80 p-3.5 dark:border-teal-800/60 dark:bg-teal-950/30 sm:p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-teal-900 dark:text-teal-300">
                      {t.officialPortalLabel}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-teal-950 break-all dark:text-teal-100 sm:text-sm">
                      {service.official_portal_url}
                    </p>
                    <p className="mt-1 text-[11px] text-teal-700 dark:text-teal-300/80">
                      {t.lastVerifiedLabel}: {service.last_verified_date}
                    </p>
                  </div>
                  <a
                    href={service.official_portal_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800 active:scale-95 sm:w-auto"
                  >
                    <span>Visit Portal</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              </div>

              {/* Citizen Service Rating & Outdated Info Feedback */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                      {language === "si"
                        ? "මෙම මාර්ගෝපදේශය ඔබට ප්‍රයෝජනවත් වුණාද?"
                        : language === "ta"
                          ? "இந்த வழிகாட்டி உங்களுக்கு பயனுள்ளதாக இருந்ததா?"
                          : "Rate This Service Guide"}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {hasRated
                        ? `Thank you! You rated this ${userRating}/5 ⭐`
                        : "Tap stars to rate accuracy & clarity"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleRateService(star)}
                        className="p-1 transition hover:scale-110"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= userRating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300 dark:text-slate-600"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between gap-2 dark:border-slate-700">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {language === "si"
                      ? "ගාස්තු හෝ නීති වෙනස් වී ඇත්නම් දන්වන්න:"
                      : language === "ta"
                        ? "கட்டணங்கள் அல்லது விதிகள் மாறியிருந்தால் தெரிவிக்கவும்:"
                        : "Notice an outdated fee or form?"}
                  </span>
                  {reportedOutdated ? (
                    <span className="text-[11px] font-bold text-emerald-700">
                      ✓ Marked for verification
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setReportedOutdated(true)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-[#8D153A] hover:bg-rose-100"
                    >
                      <Flag className="h-3 w-3" />
                      <span>Report Update</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Action */}
        <div className="shrink-0 border-t border-slate-200 bg-white px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900 sm:px-6 flex items-center justify-between gap-2.5">
          <a
            href={service.official_portal_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 dark:border-teal-800/60 dark:bg-teal-950/50 dark:text-teal-300 dark:hover:bg-teal-950"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{cleanHostLabel}</span>
          </a>

          <button
            type="button"
            onClick={() => onAskAi(service)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-civic-maroon to-civic-maroonDark px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow active:scale-95 sm:px-4 sm:text-sm"
          >
            <MessageSquareText className="h-4 w-4 shrink-0" />
            <span>{t.askAiService}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
