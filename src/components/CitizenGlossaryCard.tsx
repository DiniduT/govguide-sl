"use client";

import { useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import type { Language } from "@/lib/types";

interface CitizenGlossaryCardProps {
  language: Language;
}

const GLOSSARY_TERMS = [
  {
    term: {
      en: "Grama Niladhari (GN)",
      si: "ග්‍රාම නිලධාරී",
      ta: "கிராம உத்தியோகத்தர் (GN)",
    },
    meaning: {
      en: "Village-level government officer who certifies residence, character, and NIC/passport applications.",
      si: "පදිංචිය, චරිතය සහ ජාතික හැඳුනුම්පත්/ගමන් බලපත්‍ර අයදුම්පත් සහතික කරන ග්‍රාමීය රාජ්‍ය නිලධාරියා.",
      ta: "வசிப்பிடம், நன்னடத்தை மற்றும் NIC/கடவுச்சீட்டு விண்ணப்பங்களைச் சான்றளிக்கும் கிராம மட்ட அரச அதிகாரி.",
    },
  },
  {
    term: {
      en: "Divisional Secretariat (DS)",
      si: "ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "பிரதேச செயலகம் (DS)",
    },
    meaning: {
      en: "Regional administrative office handling birth/marriage certificates, revenue licenses, and welfare.",
      si: "උප්පැන්න/විවාහ සහතික, ආදායම් බලපත්‍ර සහ සුබසාධන කටයුතු සිදුකරන ප්‍රාදේශීය රාජ්‍ය කාර්යාලය.",
      ta: "பிறப்பு/திருமணச் சான்றிதழ்கள், வருமான அனுமதிப்பத்திரம் மற்றும் நலன்புரி சேவைகளைக் கையாளும் பிரதேச அலுவலகம்.",
    },
  },
  {
    term: {
      en: "Gazette (Extraordinary)",
      si: "ගැසට් නිවේදනය (අති විශේෂ)",
      ta: "அரச வர்த்தமானி (அதிவிசேட)",
    },
    meaning: {
      en: "Official government publication announcing new laws, regulations, name changes, and public vacancies.",
      si: "නව නීති, රෙගුලාසි, නම් වෙනස් කිරීම් සහ රජයේ රැකියා ඇබෑර්තු ප්‍රකාශයට පත් කරන නිල රාජ්‍ය ප්‍රකාශනය.",
      ta: "புதிய சட்டங்கள், விதிமுறைகள், பெயர் மாற்றங்கள் மற்றும் அரச வேலைவாய்ப்புகளை அறிவிக்கும் அதிகாரப்பூர்வ அரச வெளியீடு.",
    },
  },
  {
    term: {
      en: "Affidavit",
      si: "දිවුරුම් ප්‍රකාශය",
      ta: "சத்தியக்கடதாசி (Affidavit)",
    },
    meaning: {
      en: "A written sworn statement signed before a Justice of the Peace (JP) or Commissioner for Oaths.",
      si: "සාමදාන විනිශ්චයකාරවරයෙකු (JP) හෝ දිවුරුම් කොමසාරිස්වරයෙකු ඉදිරියේ අත්සන් කරන ලිඛිත ප්‍රකාශය.",
      ta: "சமாதான நீதவான் (JP) அல்லது சத்தியப்பிரமாண ஆணையாளர் முன்னிலையில் கையொப்பமிடப்படும் எழுத்துப்பூர்வ உறுதிமொழி.",
    },
  },
  {
    term: {
      en: "Attestation",
      si: "සහතික කිරීම (Attestation)",
      ta: "அத்தாட்சிப்படுத்தல்",
    },
    meaning: {
      en: "Official verification of a document's authenticity by a JP, Attorney-at-Law, or Ministry of Foreign Affairs.",
      si: "සාමදාන විනිශ්චයකාරවරයෙකු, නීතිඥවරයෙකු හෝ විදේශ කටයුතු අමාත්‍යාංශය මගින් ලේඛනයක සත්‍යතාව තහවුරු කිරීම.",
      ta: "சமாதான நீதவான், சட்டத்தரணி அல்லது வெளிநாட்டலுவல்கள் அமைச்சினால் ஆவணத்தின் உண்மைத்தன்மையை உறுதிப்படுத்துதல்.",
    },
  },
  {
    term: {
      en: "Birth Certificate Extract",
      si: "උප්පැන්න සහතිකයේ උපුටා ගැනීම",
      ta: "பிறப்புச் சான்றிதழ் பிரதி",
    },
    meaning: {
      en: "Certified copy of a birth record issued by the Divisional Secretariat or Registrar General's Department.",
      si: "ප්‍රාදේශීය ලේකම් කාර්යාලය හෝ රෙජිස්ට්‍රාර් ජනරාල් දෙපාර්තමේන්තුව මගින් නිකුත් කරන සහතික කළ පිටපත.",
      ta: "பிரதேச செயலகம் அல்லது பதிவாளர் நாயகம் திணைக்களத்தால் வழங்கப்படும் சான்றளிக்கப்பட்ட பிறப்புப் பதிவுப் பிரதி.",
    },
  },
  {
    term: {
      en: "EPF / ETF",
      si: "සේවක අර්ථසාධක / භාරකාර අරමුදල",
      ta: "ஊழியர் சேமலாப / நம்பிக்கை நிதியம்",
    },
    meaning: {
      en: "Employees' Provident Fund (Central Bank) and Employees' Trust Fund — mandatory retirement savings in Sri Lanka.",
      si: "ශ්‍රී ලංකාවේ සේවකයින් සඳහා අනිවාර්ය විශ්‍රාම ඉතිරිකිරීමේ අරමුදල් (මහ බැංකුව / ETF මණ්ඩලය).",
      ta: "இலங்கையில் ஊழியர்களுக்கான கட்டாய ஓய்வூதிய சேமிப்பு நிதியங்கள் (மத்திய வங்கி / ETF சபை).",
    },
  },
];

export function CitizenGlossaryCard({ language }: CitizenGlossaryCardProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (item) =>
        item.term.en.toLowerCase().includes(q) ||
        item.term.si.toLowerCase().includes(q) ||
        item.term.ta.toLowerCase().includes(q) ||
        item.meaning.en.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-slate-700 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="rounded-2xl bg-civic-maroon/10 p-2 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {language === "si"
                ? "රාජ්‍ය වචන මාලාව (Glossary)"
                : language === "ta"
                  ? "அரச சொற்களஞ்சியம் (Glossary)"
                  : "Sri Lankan Gov Terms Glossary"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === "si"
                ? "නිල ලේඛනවල බහුලව භාවිතා වන වචනවල තේරුම"
                : language === "ta"
                  ? "அரச ஆவணங்களில் பயன்படுத்தப்படும் முக்கிய சொற்கள்"
                  : "Common Sri Lankan public service terms explained"}
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === "si"
                ? "වචනයක් සොයන්න..."
                : language === "ta"
                  ? "சொல்லைத் தேடுங்கள்..."
                  : "Search glossary..."
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-civic-maroon dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {filtered.map((item) => (
          <div
            key={item.term.en}
            className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/60"
          >
            <h4 className="text-xs font-bold text-civic-maroon dark:text-amber-300">
              {item.term[language] || item.term.en}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {item.meaning[language] || item.meaning.en}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
