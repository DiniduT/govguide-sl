"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  ExternalLink,
  Loader2,
  MapPin,
  PhoneCall,
  Search,
  Sparkles,
} from "lucide-react";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Language } from "@/lib/types";

interface DsOfficesSectionProps {
  language: Language;
}

interface DsOffice {
  id: string;
  division: { en: string; si: string; ta: string };
  district: string;
  province: string;
  phone: string;
  address: string;
  mapsUrl?: string;
  isAiAdded?: boolean;
}

const AI_DS_STORAGE_KEY = "govguide_ai_ds_offices_v1";

const DS_OFFICES: DsOffice[] = [
  {
    id: "ds-colombo",
    division: {
      en: "Colombo Divisional Secretariat",
      si: "කොළඹ ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "கொழும்பு பிரதேச செயலகம்",
    },
    district: "Colombo",
    province: "Western",
    phone: "011-2320042",
    address: "Dam Street, Colombo 12",
  },
  {
    id: "ds-thimbirigasyaya",
    division: {
      en: "Thimbirigasyaya Divisional Secretariat",
      si: "තිඹිරිගස්යාය ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "திம்பிரிகஸ்யாய பிரதேச செயலகம்",
    },
    district: "Colombo",
    province: "Western",
    phone: "011-2582373",
    address: "No. 221, Elvitigala Mawatha, Colombo 05",
  },
  {
    id: "ds-kaduwela",
    division: {
      en: "Kaduwela Divisional Secretariat",
      si: "කඩුවෙල ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "கடுவெல பிரதேச செயலகம்",
    },
    district: "Colombo",
    province: "Western",
    phone: "011-2571215",
    address: "New Kandy Road, Kaduwela",
  },
  {
    id: "ds-dehiwala",
    division: {
      en: "Dehiwala Divisional Secretariat",
      si: "දෙහිවල ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "தெஹிவளை பிரதேச செயலகம்",
    },
    district: "Colombo",
    province: "Western",
    phone: "011-2713422",
    address: "Galle Road, Dehiwala",
  },
  {
    id: "ds-gampaha",
    division: {
      en: "Gampaha Divisional Secretariat",
      si: "ගම්පහ ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "கம்பஹா பிரதேச செயலகம்",
    },
    district: "Gampaha",
    province: "Western",
    phone: "033-2222245",
    address: "Minuwangoda Road, Gampaha",
  },
  {
    id: "ds-negombo",
    division: {
      en: "Negombo Divisional Secretariat",
      si: "මීගමුව ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "நீர்கொழும்பு பிரதேச செயலகம்",
    },
    district: "Gampaha",
    province: "Western",
    phone: "031-2222234",
    address: "Main Street, Negombo",
  },
  {
    id: "ds-kalutara",
    division: {
      en: "Kalutara Divisional Secretariat",
      si: "කළුතර ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "களுத்துறை பிரதேச செயலகம்",
    },
    district: "Kalutara",
    province: "Western",
    phone: "034-2222234",
    address: "Galle Road, Kalutara South",
  },
  {
    id: "ds-kandy",
    division: {
      en: "Kandy Four Gravets & Gangawata Korale DS",
      si: "මහනුවර කඩවත් සතර සහ ගඟවට කෝරළය ප්‍රා.ලේ.",
      ta: "கண்டி நான்கு கசபைகள் & கங்காவட்ட கோரளை பி.செ.",
    },
    district: "Kandy",
    province: "Central",
    phone: "081-2222235",
    address: "William Gopallawa Mawatha, Kandy",
  },
  {
    id: "ds-matale",
    division: {
      en: "Matale Divisional Secretariat",
      si: "මාතලේ ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "மாத்தளை பிரதேச செயலகம்",
    },
    district: "Matale",
    province: "Central",
    phone: "066-2222234",
    address: "King Street, Matale",
  },
  {
    id: "ds-nuwaraeliya",
    division: {
      en: "Nuwara Eliya Divisional Secretariat",
      si: "නුවරඑළිය ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "நுவரெலியா பிரதேச செயலகம்",
    },
    district: "Nuwara Eliya",
    province: "Central",
    phone: "052-2222234",
    address: "Badulla Road, Nuwara Eliya",
  },
  {
    id: "ds-galle",
    division: {
      en: "Galle Four Gravets Divisional Secretariat",
      si: "ගාල්ල කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "காலி நான்கு கசபைகள் பிரதேச செயலகம்",
    },
    district: "Galle",
    province: "Southern",
    phone: "091-2234234",
    address: "Wakwella Road, Galle",
  },
  {
    id: "ds-matara",
    division: {
      en: "Matara Four Gravets Divisional Secretariat",
      si: "මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "மாத்தறை நான்கு கசபைகள் பிரதேச செயலகம்",
    },
    district: "Matara",
    province: "Southern",
    phone: "041-2222234",
    address: "Beach Road, Matara",
  },
  {
    id: "ds-jaffna",
    division: {
      en: "Jaffna Divisional Secretariat",
      si: "යාපනය ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "யாழ்ப்பாணம் பிரதேச செயலகம்",
    },
    district: "Jaffna",
    province: "Northern",
    phone: "021-2222234",
    address: "Kandy Road, Jaffna",
  },
  {
    id: "ds-batticaloa",
    division: {
      en: "Manmunai North (Batticaloa) DS Office",
      si: "මන්මුනේ උතුර (මඩකලපුව) ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "மண்முனை வடக்கு (மட்டக்களப்பு) பிரதேச செயலகம்",
    },
    district: "Batticaloa",
    province: "Eastern",
    phone: "065-2222234",
    address: "Kachcheri Complex, Batticaloa",
  },
  {
    id: "ds-kurunegala",
    division: {
      en: "Kurunegala Divisional Secretariat",
      si: "කුරුණෑගල ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "குருநாகல் பிரதேச செயலகம்",
    },
    district: "Kurunegala",
    province: "North Western",
    phone: "037-2222234",
    address: "Colombo Road, Kurunegala",
  },
  {
    id: "ds-anuradhapura",
    division: {
      en: "Nuwaragam Palatha East (Anuradhapura) DS",
      si: "නුවරගම් පළාත නැගෙනහිර (අනුරාධපුර) ප්‍රා.ලේ.",
      ta: "நுவரகம் பலாத்த கிழக்கு (அனுராதபுரம்) பி.செ.",
    },
    district: "Anuradhapura",
    province: "North Central",
    phone: "025-2222234",
    address: "Maithripala Senanayake Mawatha, Anuradhapura",
  },
  {
    id: "ds-badulla",
    division: {
      en: "Badulla Divisional Secretariat",
      si: "බදුල්ල ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "பதுளை பிரதேச செயலகம்",
    },
    district: "Badulla",
    province: "Uva",
    phone: "055-2222234",
    address: "Kachcheri Road, Badulla",
  },
  {
    id: "ds-ratnapura",
    division: {
      en: "Ratnapura Divisional Secretariat",
      si: "රත්නපුර ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "இரத்தினபுரி பிரதேச செயலகம்",
    },
    district: "Ratnapura",
    province: "Sabaragamuwa",
    phone: "045-2222234",
    address: "Bandaranayake Mawatha, Ratnapura",
  },
];

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allProvinces: string;
    allDistricts: string;
    mapsBtn: string;
    empty: string;
    aiBtn: string;
    aiSearching: string;
    invalidMsg: string;
    aiAddedBadge: string;
  }
> = {
  en: {
    title: "Divisional Secretariat (DS) Offices",
    subtitle:
      "Find your local Sri Lankan Divisional Secretariat office by province, district, or division name.",
    searchPlaceholder: "Search DS division (e.g. Kuliyapitiya, Wattala, Kaduwela)...",
    allProvinces: "All Provinces",
    allDistricts: "All Districts",
    mapsBtn: "Open in Google Maps",
    empty: "No local match found. Use AI Search to verify & add this Sri Lankan DS Office.",
    aiBtn: "Search with AI",
    aiSearching: "Verifying DS Office...",
    invalidMsg:
      "Invalid search: Please enter a valid Sri Lankan Divisional Secretariat or town name.",
    aiAddedBadge: "AI Verified",
  },
  si: {
    title: "ප්‍රාදේශීය ලේකම් කාර්යාල (DS Offices)",
    subtitle:
      "පළාත, දිස්ත්‍රික්කය හෝ ප්‍රාදේශීය ලේකම් කොට්ඨාසය අනුව ඔබේ කාර්යාලය සොයා ගන්න.",
    searchPlaceholder: "ප්‍රාදේශීය ලේකම් කාර්යාලය සොයන්න (උදා: කුලියාපිටිය, වත්තල)...",
    allProvinces: "සියලුම පළාත්",
    allDistricts: "සියලුම දිස්ත්‍රික්ක",
    mapsBtn: "Google Maps හි බලන්න",
    empty: "දේශීය ලැයිස්තුවේ හමු නොවීය. මෙම කාර්යාලය AI මගින් සොයා එක් කරන්න.",
    aiBtn: "AI මගින් සොයන්න",
    aiSearching: "පරීක්ෂා කරමින්...",
    invalidMsg:
      "වලංගු නොවන සෙවුමකි: කරුණාකර වලංගු ශ්‍රී ලංකා ප්‍රාදේශීය ලේකම් කාර්යාලයක් හෝ නගර නාමයක් ඇතුළත් කරන්න.",
    aiAddedBadge: "AI තහවුරු කළ",
  },
  ta: {
    title: "பிரதேச செயலகங்கள் (DS Offices)",
    subtitle:
      "மாகாணம், மாவட்டம் அல்லது பிரதேச செயலகப் பிரிவின் அடிப்படையில் உங்கள் அலுவலகத்தைக் கண்டறியவும்.",
    searchPlaceholder: "பிரதேச செயலகத்தைத் தேடுங்கள் (எ.கா. குளியாப்பிட்டிய, வத்தளை)...",
    allProvinces: "அனைத்து மாகாணங்கள்",
    allDistricts: "அனைத்து மாவட்டங்கள்",
    mapsBtn: "Google Maps இல் திறக்கவும்",
    empty: "உள்ளூர் பட்டியலில் இல்லை. AI மூலம் தேடிச் சேர்க்கவும்.",
    aiBtn: "AI மூலம் தேடுங்கள்",
    aiSearching: "சரிபார்க்கிறது...",
    invalidMsg:
      "தவறான தேடல்: தயவுசெய்து சரியான இலங்கை பிரதேச செயலகம் அல்லது நகரத்தின் பெயரை உள்ளிடவும்.",
    aiAddedBadge: "AI சரிபார்க்கப்பட்டது",
  },
};

export function DsOfficesSection({ language }: DsOfficesSectionProps) {
  const [query, setQuery] = useState("");
  const [province, setProvince] = useState("all");
  const [district, setDistrict] = useState("all");
  const [aiOffices, setAiOffices] = useState<DsOffice[]>([]);
  const [searchingAi, setSearchingAi] = useState(false);
  const [invalidError, setInvalidError] = useState<string | null>(null);

  const t = COPY[language] || COPY.en;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(AI_DS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DsOffice[];
        if (Array.isArray(parsed)) setAiOffices(parsed);
      }
    } catch {}

    if (!db) return;
    void (async () => {
      try {
        const snap = await getDocs(collection(db, "discovered_ds_offices"));
        const remote = snap.docs.map((d) => d.data() as DsOffice);
        if (remote.length > 0) {
          setAiOffices((prev) => {
            const map = new Map<string, DsOffice>();
            for (const o of [...remote, ...prev]) map.set(o.id, o);
            const merged = Array.from(map.values());
            try {
              window.localStorage.setItem(AI_DS_STORAGE_KEY, JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
      } catch {}
    })();
  }, []);

  const allOffices = useMemo(() => {
    const map = new Map<string, DsOffice>();
    for (const o of [...aiOffices, ...DS_OFFICES]) {
      map.set(o.id, o);
    }
    return Array.from(map.values());
  }, [aiOffices]);

  const provinces = useMemo(
    () => Array.from(new Set(allOffices.map((o) => o.province))).sort(),
    [allOffices]
  );

  const districts = useMemo(() => {
    const base =
      province === "all"
        ? allOffices
        : allOffices.filter((o) => o.province === province);
    return Array.from(new Set(base.map((o) => o.district))).sort();
  }, [province, allOffices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allOffices.filter((o) => {
      if (province !== "all" && o.province !== province) return false;
      if (district !== "all" && o.district !== district) return false;
      if (!q) return true;
      return (
        o.division.en.toLowerCase().includes(q) ||
        o.division.si.toLowerCase().includes(q) ||
        o.division.ta.toLowerCase().includes(q) ||
        o.district.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q)
      );
    });
  }, [query, province, district, allOffices]);

  async function handleAiSearch() {
    const trimmed = query.trim();
    if (trimmed.length < 2 || searchingAi) return;
    setSearchingAi(true);
    setInvalidError(null);
    try {
      const res = await fetch("/api/ds-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        error?: string;
        office?: DsOffice;
      };
      if (!res.ok || data.error) {
        setInvalidError(data.error || "AI service temporarily busy, please try again");
        return;
      }
      if (!data.valid || !data.office) {
        setInvalidError(t.invalidMsg);
        return;
      }
      const added: DsOffice = { ...data.office, isAiAdded: true };
      setAiOffices((prev) => {
        const next = [added, ...prev.filter((o) => o.id !== added.id)];
        try {
          window.localStorage.setItem(AI_DS_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
      if (db) {
        void setDoc(doc(db, "discovered_ds_offices", added.id), added).catch(
          () => {}
        );
      }
      setProvince("all");
      setDistrict("all");
    } catch {
      setInvalidError(t.invalidMsg);
    } finally {
      setSearchingAi(false);
    }
  }

  return (
    <section className="space-y-5 animate-fade-up">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-civic-maroon/10 p-2.5 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              {t.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-12">
          <div className="relative flex gap-2 sm:col-span-6">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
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
                placeholder={t.searchPlaceholder}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-civic-maroon dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            {query.trim().length >= 2 && (
              <button
                type="button"
                disabled={searchingAi}
                onClick={() => void handleAiSearch()}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-civic-maroon px-3.5 text-xs font-bold text-white shadow-xs transition hover:bg-civic-maroonDark disabled:opacity-60 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
              >
                {searchingAi ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">
                  {searchingAi ? t.aiSearching : t.aiBtn}
                </span>
              </button>
            )}
          </div>

          <select
            value={province}
            onChange={(e) => {
              setProvince(e.target.value);
              setDistrict("all");
            }}
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-800 outline-none focus:border-civic-maroon dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 sm:col-span-3"
          >
            <option value="all">{t.allProvinces}</option>
            {provinces.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-800 outline-none focus:border-civic-maroon dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 sm:col-span-3"
          >
            <option value="all">{t.allDistricts}</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {invalidError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{invalidError}</span>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0F172A]">
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.empty}</p>
          {query.trim().length >= 2 && (
            <button
              type="button"
              disabled={searchingAi}
              onClick={() => void handleAiSearch()}
              className="inline-flex items-center gap-2 rounded-xl bg-civic-maroon px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-civic-maroonDark disabled:opacity-60 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
            >
              {searchingAi ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>{searchingAi ? t.aiSearching : `${t.aiBtn}: "${query.trim()}"`}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((office) => (
            <div
              key={office.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-civic-maroon/10 px-2.5 py-0.5 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
                      {office.province} Province
                    </span>
                    {office.isAiAdded && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <Sparkles className="h-2.5 w-2.5" />
                        {t.aiAddedBadge}
                      </span>
                    )}
                  </div>
                  <span className="text-slate-500 dark:text-slate-400">
                    {office.district} District
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                  {office.division[language] || office.division.en}
                </h3>

                <div className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{office.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <PhoneCall className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <a
                      href={`tel:${office.phone}`}
                      className="font-semibold hover:text-civic-maroon dark:hover:text-amber-400"
                    >
                      {office.phone}
                    </a>
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <a
                  href={
                    office.mapsUrl ||
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${office.division.en} ${office.address} Sri Lanka`
                    )}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-civic-maroon hover:underline dark:text-amber-400"
                >
                  {t.mapsBtn}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
