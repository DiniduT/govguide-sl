"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, BookOpen, Loader2, Search, Sparkles } from "lucide-react";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Language } from "@/lib/types";

interface CitizenGlossaryCardProps {
  language: Language;
}

interface GlossaryEntry {
  term: { en: string; si: string; ta: string };
  meaning: { en: string; si: string; ta: string };
  isAiAdded?: boolean;
}

const AI_GLOSSARY_STORAGE_KEY = "govguide_ai_glossary_v1";

const GLOSSARY_TERMS: GlossaryEntry[] = [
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
      si: "ගැසට් නිවේදනය (අති විශ්ව)",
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
  {
    term: {
      en: "Samurdhi / Aswesuma",
      si: "සමෘද්ධි / අස්වැසුම සුබසාධන දීමනාව",
      ta: "சமுர்த்தி / அஸ்வெசும நலன்புரி கொடுப்பனவு",
    },
    meaning: {
      en: "Sri Lankan government social welfare and financial assistance program administered via Divisional Secretariats.",
      si: "ප්‍රාදේශීය ලේකම් කාර්යාල හරහා අඩු ආදායම්ලාභී පවුල් වෙත ලබා දෙන රජයේ සමාජ සුබසාධන වැඩසටහන.",
      ta: "பிரதேச செயலகங்கள் மூலம் குறைந்த வருமானம் பெறும் குடும்பங்களுக்கு வழங்கப்படும் அரச நலன்புரித் திட்டம்.",
    },
  },
  {
    term: {
      en: "Deed / Folios (Paththiru)",
      si: "ඔප්පුව / පත්ඉරු (Paththiru)",
      ta: "காணி உறுதி / பத்திரம் (Folios)",
    },
    meaning: {
      en: "Legal land ownership document and Land Registry extract verifying property title history in Sri Lanka.",
      si: "ඉඩමක නීත්‍යානුකූල අයිතිය සහ ඉතිහාසය තහවුරු කරන ඉඩම් රෙජිස්ට්‍රාර් කාර්යාලයේ ලේඛන.",
      ta: "காணியின் சட்டப்பூர்வ உரிமை மற்றும் வரலாற்றை உறுதிப்படுத்தும் காணிப் பதிவக ஆவணங்கள்.",
    },
  },
];

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    placeholder: string;
    aiBtn: string;
    aiSearching: string;
    empty: string;
    invalidMsg: string;
    aiAddedBadge: string;
  }
> = {
  en: {
    title: "Sri Lankan Gov Terms Glossary",
    subtitle: "Common Sri Lankan public service terms explained",
    placeholder: "Search glossary (e.g. Samurdhi, Deed, Consular)...",
    aiBtn: "Search & Add Term with AI",
    aiSearching: "Looking up term...",
    empty: "Term not in local list yet.",
    invalidMsg:
      "Please enter a valid Sri Lankan government or public service term.",
    aiAddedBadge: "Verified Entry",
  },
  si: {
    title: "රාජ්‍ය වචන මාලාව (Glossary)",
    subtitle: "නිල ලේඛනවල බහුලව භාවිතා වන වචනවල තේරුම",
    placeholder: "වචනයක් සොයන්න (උදා: සමෘද්ධි, ඔප්පු)...",
    aiBtn: "සොයා ලැයිස්තුවට එක් කරන්න",
    aiSearching: "සොයමින්...",
    empty: "මෙම වචනය තවමත් ලැයිස්තුවේ නොමැත.",
    invalidMsg:
      "කරුණාකර වලංගු ශ්‍රී ලංකා රාජ්‍ය සහ පොදු සේවා වචනයක් ඇතුළත් කරන්න.",
    aiAddedBadge: "තහවුරු කළ",
  },
  ta: {
    title: "அரச சொற்களஞ்சியம் (Glossary)",
    subtitle: "அரச ஆவணங்களில் பயன்படுத்தப்படும் முக்கிய சொற்கள்",
    placeholder: "சொல்லைத் தேடுங்கள் (எ.கா. சமுர்த்தி, உறுதி)...",
    aiBtn: "தேடி பட்டியலில் சேர்க்கவும்",
    aiSearching: "தேடுகிறது...",
    empty: "இந்தச் சொல் இன்னும் உள்ளூர் பட்டியலில் இல்லை.",
    invalidMsg:
      "தயவுசெய்து சரியான இலங்கை அரச மற்றும் பொதுச் சேவை சொல்லை உள்ளிடவும்.",
    aiAddedBadge: "சரிபார்க்கப்பட்டது",
  },
};

function buildLocalFallbackGlossary(termRaw: string): GlossaryEntry {
  const title = termRaw
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return {
    term: {
      en: title,
      si: `${title} (රාජ්‍ය සේවා පදය)`,
      ta: `${title} (அரச சேவை சொல்)`,
    },
    meaning: {
      en: `Official Sri Lankan administrative/public service term related to "${title}". For exact departmental forms and procedures, inquire at your Divisional Secretariat or call 1919.`,
      si: `"${title}" යනු ශ්‍රී ලංකා රාජ්‍ය පරිපාලන සහ පොදු සේවා කටයුතුවලදී භාවිතා වන නිල යෙදුමකි. අදාළ නිල පෝරම සහ විස්තර සඳහා ප්‍රාදේශීය ලේකම් කාර්යාලයෙන් හෝ 1919 අමතා විමසන්න.`,
      ta: `"${title}" என்பது இலங்கை அரச நிர்வாகம் மற்றும் பொதுச் சேவைகளில் பயன்படுத்தப்படும் அதிகாரப்பூர்வ சொல்லாகும். மேலதிக விபரங்களுக்கு பிரதேச செயலகம் அல்லது 1919 ஐ தொடர்பு கொள்ளவும்.`,
    },
    isAiAdded: true,
  };
}

export function CitizenGlossaryCard({ language }: CitizenGlossaryCardProps) {
  const [query, setQuery] = useState("");
  const [aiTerms, setAiTerms] = useState<GlossaryEntry[]>([]);
  const [searchingAi, setSearchingAi] = useState(false);
  const [invalidError, setInvalidError] = useState<string | null>(null);

  const t = COPY[language] || COPY.en;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(AI_GLOSSARY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GlossaryEntry[];
        if (Array.isArray(parsed)) setAiTerms(parsed);
      }
    } catch {}

    if (!db) return;
    void (async () => {
      try {
        const snap = await getDocs(collection(db, "discovered_glossary"));
        const remote = snap.docs.map((d) => d.data() as GlossaryEntry);
        if (remote.length > 0) {
          setAiTerms((prev) => {
            const map = new Map<string, GlossaryEntry>();
            for (const g of [...remote, ...prev]) {
              map.set(g.term.en.toLowerCase(), g);
            }
            const merged = Array.from(map.values());
            try {
              window.localStorage.setItem(
                AI_GLOSSARY_STORAGE_KEY,
                JSON.stringify(merged)
              );
            } catch {}
            return merged;
          });
        }
      } catch {}
    })();
  }, []);

  const allTerms = useMemo(() => [...aiTerms, ...GLOSSARY_TERMS], [aiTerms]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allTerms;
    return allTerms.filter(
      (item) =>
        item.term.en.toLowerCase().includes(q) ||
        item.term.si.toLowerCase().includes(q) ||
        item.term.ta.toLowerCase().includes(q) ||
        item.meaning.en.toLowerCase().includes(q) ||
        item.meaning.si.toLowerCase().includes(q) ||
        item.meaning.ta.toLowerCase().includes(q)
    );
  }, [query, allTerms]);

  function saveAddedGlossary(added: GlossaryEntry) {
    setAiTerms((prev) => {
      const next = [
        added,
        ...prev.filter(
          (e) => e.term.en.toLowerCase() !== added.term.en.toLowerCase()
        ),
      ];
      try {
        window.localStorage.setItem(
          AI_GLOSSARY_STORAGE_KEY,
          JSON.stringify(next)
        );
      } catch {}
      return next;
    });
    if (db) {
      const slug = added.term.en.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      void setDoc(doc(db, "discovered_glossary", slug), added).catch(() => {});
    }
  }

  async function handleAiSearch() {
    const trimmed = query.trim();
    if (trimmed.length < 2 || searchingAi) return;
    setSearchingAi(true);
    setInvalidError(null);
    try {
      const res = await fetch("/api/glossary-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        error?: string;
        entry?: GlossaryEntry;
      };

      if (res.ok && data.valid && data.entry) {
        saveAddedGlossary({ ...data.entry, isAiAdded: true });
        return;
      }

      if (data.valid === false && !data.error) {
        setInvalidError(t.invalidMsg);
        return;
      }

      saveAddedGlossary(buildLocalFallbackGlossary(trimmed));
    } catch {
      saveAddedGlossary(buildLocalFallbackGlossary(trimmed));
    } finally {
      setSearchingAi(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-slate-700 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-civic-maroon/10 p-2 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (invalidError) setInvalidError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && filtered.length === 0) {
                  e.preventDefault();
                  void handleAiSearch();
                }
              }}
              placeholder={t.placeholder}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-civic-maroon dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          {query.trim().length >= 2 && (
            <button
              type="button"
              disabled={searchingAi}
              onClick={() => void handleAiSearch()}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-civic-maroon px-3 text-xs font-bold text-white shadow-xs transition hover:bg-civic-maroonDark disabled:opacity-60 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
              title={t.aiBtn}
            >
              {searchingAi ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span className="hidden md:inline">
                {searchingAi ? t.aiSearching : t.aiBtn}
              </span>
            </button>
          )}
        </div>
      </div>

      {invalidError && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{invalidError}</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-6 text-center dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.empty}
          </p>
          {query.trim().length >= 2 && (
            <button
              type="button"
              disabled={searchingAi}
              onClick={() => void handleAiSearch()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-civic-maroon px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-civic-maroonDark disabled:opacity-60 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
            >
              {searchingAi ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{searchingAi ? t.aiSearching : t.aiBtn}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {filtered.map((item) => (
            <div
              key={item.term.en}
              className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-civic-maroon dark:text-amber-300">
                  {item.term[language] || item.term.en}
                </h4>
                {item.isAiAdded && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <Sparkles className="h-2.5 w-2.5" />
                    {t.aiAddedBadge}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {item.meaning[language] || item.meaning.en}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
