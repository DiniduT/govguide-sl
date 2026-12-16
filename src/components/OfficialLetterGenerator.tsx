"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  FileSignature,
  Loader2,
  Printer,
  Sparkles,
} from "lucide-react";
import type { Language } from "@/lib/types";

interface OfficialLetterGeneratorProps {
  language: Language;
}

const RECIPIENTS = [
  {
    value: "Grama Niladhari",
    en: "Grama Niladhari (Village Officer)",
    si: "ග්‍රාම නිලධාරී (Grama Niladhari)",
    ta: "கிராம உத்தியோகத்தர் (Grama Niladhari)",
  },
  {
    value: "Divisional Secretary",
    en: "Divisional Secretary (DS Office)",
    si: "ප්‍රාදේශීය ලේකම් (Divisional Secretary)",
    ta: "பிரதேச செயலாளர் (Divisional Secretary)",
  },
  {
    value: "Officer-in-Charge (OIC), Sri Lanka Police",
    en: "Officer-in-Charge (OIC) — Police Station",
    si: "ස්ථානාධිපති (OIC) — පොලිස් ස්ථානය",
    ta: "பொலிஸ் நிலையப் பொறுப்பதிகாரி (OIC)",
  },
  {
    value: "Commissioner General of Registration of Persons (DRP)",
    en: "Department for Registration of Persons (NIC)",
    si: "පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව (NIC)",
    ta: "ஆட்பதிவுத் திணைக்களம் (NIC)",
  },
  {
    value: "Controller General of Immigration & Emigration",
    en: "Department of Immigration & Emigration (Passport)",
    si: "ආගමන හා විගමන දෙපාර්තමේන්තුව (Passport)",
    ta: "குடிவரவு மற்றும் குடியகல்வுத் திணைக்களம்",
  },
  {
    value: "Commissioner General of Motor Traffic (DMT)",
    en: "Department of Motor Traffic (DMT)",
    si: "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව (DMT)",
    ta: "மோட்டார் போக்குவரத்துத் திணைக்களம் (DMT)",
  },
];

const QUICK_PURPOSES: Record<Language, string[]> = {
  en: [
    "Request for Residence & Character Certificate",
    "Lost National Identity Card (NIC) Police Complaint / Replacement",
    "Request for Certified Copy of Birth Certificate",
    "Request for Income / Samurdhi / Aswesuma Verification",
  ],
  si: [
    "පදිංචිය සහ චරිත සහතිකයක් ඉල්ලුම් කිරීම",
    "නැති වූ ජාතික හැඳුනුම්පත (NIC) සඳහා පොලිස් පැමිණිල්ල / අනුපිටපතක් ඉල්ලීම",
    "උප්පැන්න සහතිකයේ සහතික කළ පිටපතක් ඉල්ලුම් කිරීම",
    "ආදායම් සහතිකයක් / අස්වැසුම සහනාධාර ඉල්ලුම් කිරීම",
  ],
  ta: [
    "வதிவிட மற்றும் நற்சான்றிதழ் கோரிக்கை",
    "தொலைந்த தேசிய அடையாள அட்டை (NIC) பொலிஸ் முறைப்பாடு",
    "பிறப்புச் சான்றிதழின் சான்றளிக்கப்பட்ட பிரதி கோரிக்கை",
    "வருமானச் சான்றிதழ் / நலன்புரி உதவி கோரிக்கை",
  ],
};

export function OfficialLetterGenerator({
  language,
}: OfficialLetterGeneratorProps) {
  const [recipient, setRecipient] = useState(RECIPIENTS[0].value);
  const [letterLang, setLetterLang] = useState<Language>(language);
  const [purpose, setPurpose] = useState("");
  const [fullName, setFullName] = useState("");
  const [nic, setNic] = useState("");
  const [address, setAddress] = useState("");
  const [extraDetails, setExtraDetails] = useState("");
  const [generatedLetter, setGeneratedLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLetterLang(language);
  }, [language]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!purpose.trim() || loading) return;

    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const res = await fetch("/api/generate-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient,
          purpose,
          fullName,
          nic,
          address,
          extraDetails,
          language: letterLang,
        }),
      });

      const data = (await res.json()) as { letter?: string; error?: string };
      if (!res.ok || !data.letter) {
        setError(data.error || "Could not generate letter. Please try again.");
      } else {
        setGeneratedLetter(data.letter);
      }
    } catch {
      setError("Network error while generating the letter.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!generatedLetter) return;
    try {
      await navigator.clipboard.writeText(generatedLetter);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  }

  function handlePrint() {
    if (!generatedLetter) return;
    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) return;
    const escaped = generatedLetter
      .replace(/\*\*/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title></title>
  <style>
    @page { size: A4; margin: 0; }
    body {
      font-family: "Times New Roman", Georgia, serif;
      margin: 0;
      padding: 22mm 24mm;
      line-height: 1.55;
      font-size: 12pt;
      color: #111;
      white-space: pre-wrap;
    }
  </style>
</head>
<body>${escaped}</body>
</html>`);
    win.document.close();
    win.focus();
    win.print();
  }

  return (
    <section className="space-y-5 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:border-[#8D153A]/30 dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#8D153A]/10 text-[#8D153A] dark:bg-amber-400/15 dark:text-amber-400">
            <FileSignature className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                {language === "si"
                  ? "AI නිල ඉල්ලුම් ලිපි සැකසීම (Official Letter Generator)"
                  : language === "ta"
                    ? "AI உத்தியோகபூர்வ கடித உருவாக்கி"
                    : "AI Official Government Letter Generator"}
              </h3>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
                NEW
              </span>
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {language === "si"
                ? "ග්‍රාම නිලධාරී, ප්‍රාදේශීය ලේකම් හෝ පොලිසිය වෙත දෙන නිල ලිපි තත්පර කිහිපයකින් සකස් කර Print / PDF ගන්න"
                : language === "ta"
                  ? "கிராம உத்தியோகத்தர், பிரதேச செயலாளர் அல்லது பொலிஸாருக்கான கடிதங்களை நொடிகளில் உருவாக்குங்கள்"
                  : "Draft formal letters to Grama Niladhari, Divisional Secretary, or Police in Sinhala, Tamil, or English"}
            </p>
          </div>
        </div>

        {/* Letter Language Selector */}
        <div className="grid w-full grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800 sm:flex sm:w-auto sm:shrink-0 sm:items-center">
          {(
            [
              { code: "en", label: "English" },
              { code: "si", label: "සිංහල" },
              { code: "ta", label: "தமிழ்" },
            ] as const
          ).map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLetterLang(item.code)}
              className={`rounded-lg px-2.5 py-1.5 text-center text-xs font-bold transition ${
                letterLang === item.code
                  ? "bg-[#8D153A] text-white dark:bg-amber-500 dark:text-slate-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Purpose Chips — Mobile 1-Col / Desktop 2x2 Aligned Grid */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {(QUICK_PURPOSES[letterLang] || QUICK_PURPOSES.en).map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => setPurpose(qp)}
            className="flex w-full items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-semibold leading-snug text-slate-700 transition hover:border-[#8D153A]/40 hover:bg-rose-50/60 hover:text-[#8D153A] active:scale-[0.99] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-400/40 dark:hover:text-amber-300"
          >
            <span className="shrink-0 font-bold text-[#8D153A] dark:text-amber-400">
              +
            </span>
            <span>{qp}</span>
          </button>
        ))}
      </div>

      <form onSubmit={(e) => void handleGenerate(e)} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              {language === "si"
                ? "ලිපිය යොමු කරන නිලධාරියා / ආයතනය"
                : language === "ta"
                  ? "கடிதம் அனுப்பப்படும் அதிகாரி"
                  : "Recipient Officer / Department"}
            </label>
            <select
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-800 outline-none focus:border-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {RECIPIENTS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r[language] || r.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              {language === "si"
                ? "ලිපියේ අරමුණ / මාතෘකාව *"
                : language === "ta"
                  ? "கடிதத்தின் நோக்கம் *"
                  : "Purpose / Subject of Letter *"}
            </label>
            <input
              type="text"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder={
                language === "si"
                  ? "උදා: පදිංචි සහතිකයක් ඉල්ලුම් කිරීම"
                  : language === "ta"
                    ? "எ.கா. வதிவிட சான்றிதழ் கோரிக்கை"
                    : "e.g. Request for Residence Certificate"
              }
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              {language === "si"
                ? "ඔබේ සම්පූර්ණ නම"
                : language === "ta"
                  ? "முழுப் பெயர்"
                  : "Your Full Name"}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. K. M. Dinidu Perera"
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              {language === "si"
                ? "ජාතික හැඳුනුම්පත් අංකය (NIC)"
                : language === "ta"
                  ? "தேசிய அடையாள அட்டை இலக்கம் (NIC)"
                  : "NIC Number"}
            </label>
            <input
              type="text"
              value={nic}
              onChange={(e) => setNic(e.target.value)}
              placeholder="e.g. 200112345678 / 981234567V"
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              {language === "si"
                ? "ලිපිනය"
                : language === "ta"
                  ? "முகவரி"
                  : "Postal Address"}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. No. 45, Kurunegala Road, Kuliyapitiya"
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              {language === "si"
                ? "අමතර විස්තර (විකල්ප)"
                : language === "ta"
                  ? "மேலதிக விவரங்கள் (விருப்பத்தேர்வு)"
                  : "Additional Details (Optional)"}
            </label>
            <input
              type="text"
              value={extraDetails}
              onChange={(e) => setExtraDetails(e.target.value)}
              placeholder={
                language === "si"
                  ? "උදා: විදේශ ගමන් බලපත්‍ර අයදුම්පත සඳහා"
                  : "e.g. Needed for Passport application"
              }
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !purpose.trim()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8D153A] to-[#6B0F2B] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95 active:scale-95 disabled:opacity-50 dark:from-amber-500 dark:to-amber-400 dark:text-slate-950 sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>
                {language === "si"
                  ? "ලිපිය සකසමින් පවතී..."
                  : language === "ta"
                    ? "கடிதம் உருவாக்கப்படுகிறது..."
                    : "Generating Official Letter..."}
              </span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>
                {language === "si"
                  ? "නිල ලිපිය සකසන්න (Generate Letter)"
                  : language === "ta"
                    ? "கடிதத்தை உருவாக்கு"
                    : "Generate Official Letter"}
              </span>
            </>
          )}
        </button>
      </form>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </p>
      )}

      {generatedLetter && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-700 dark:bg-slate-900/90">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
              {language === "si"
                ? "සකස් කළ ලිපිය (ඔබට අවශ්‍ය පරිදි වෙනස් කරගත හැක):"
                : language === "ta"
                  ? "உருவாக்கப்பட்ட கடிதம் (திருத்தலாம்):"
                  : "Generated Letter (Editable before Print/Copy):"}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#00534E] px-3 py-1.5 text-xs font-bold text-white transition hover:opacity-95"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>

          <textarea
            rows={14}
            value={generatedLetter}
            onChange={(e) => setGeneratedLetter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white p-4 font-serif text-xs leading-relaxed text-slate-900 outline-none focus:border-[#8D153A] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:text-sm"
          />
        </div>
      )}
    </section>
  );
}
