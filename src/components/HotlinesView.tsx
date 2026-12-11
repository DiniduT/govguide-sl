"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  PhoneCall,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { Language, ServiceRecord } from "@/lib/types";

interface HotlinesViewProps {
  language: Language;
  services?: ServiceRecord[];
}

interface HotlineEntry {
  num: string;
  name: { en: string; si: string; ta: string };
  dept: { en: string; si: string; ta: string };
  hours: { en: string; si: string; ta: string };
  category: string;
  isAutoDiscovered?: boolean;
}

const CATEGORY_LABELS: Record<string, { en: string; si: string; ta: string }> = {
  All: { en: "All", si: "සියල්ල", ta: "அனைத்தும்" },
  General: { en: "General", si: "පොදු", ta: "பொது" },
  Identity: { en: "Identity", si: "අනන්‍යතා", ta: "அடையாளம்" },
  Transport: { en: "Transport", si: "ප්‍රවාහන", ta: "போக்குவரத்து" },
  Employment: { en: "Employment", si: "රැකියා", ta: "வேலைவாய்ப்பு" },
  Utilities: { en: "Utilities", si: "විදුලිය හා ජලය", ta: "மின்சாரம் & நீர்" },
  "Business & Tax": { en: "Business & Tax", si: "ව්‍යාපාර හා බදු", ta: "வணிகம் & வரி" },
  Education: { en: "Education", si: "අධ්‍යාපන", ta: "கல்வி" },
  Welfare: { en: "Welfare", si: "සුබසාධන", ta: "நலன்புரி" },
  Emergency: { en: "Emergency", si: "හදිසි ඇමතුම්", ta: "அவசரம்" },
  "Department Direct": { en: "Department Direct", si: "දෙපාර්තමේන්තු", ta: "திணைக்களம்" },
};

const CORE_GOV_HOTLINES: HotlineEntry[] = [
  {
    num: "1919",
    name: { en: "Government Information Centre (GIC)", si: "රාජ්‍ය තොරතුරු කේන්ද්‍රය (1919)", ta: "அரச தகவல் நிலையம் (1919)" },
    dept: { en: "All Sri Lankan Government Services & Inquiries", si: "සියලුම ශ්‍රී ලංකා රාජ්‍ය සේවා සහ විමසීම්", ta: "அனைத்து இலங்கை அரச சேவைகள் மற்றும் விசாரணைகள்" },
    hours: { en: "8:00 AM – 8:00 PM (Daily)", si: "පෙ.ව. 8:00 – ප.ව. 8:00 (දිනපතා)", ta: "காலை 8:00 – இரவு 8:00 (தினமும்)" },
    category: "General",
  },
  {
    num: "1901",
    name: { en: "Department for Registration of Persons (NIC)", si: "පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව", ta: "ஆட்பதிவுத் திணைக்களம்" },
    dept: { en: "National Identity Card (NIC) Status & Inquiries", si: "ජාතික හැඳුනුම්පත් තත්ත්වය සහ විමසීම්", ta: "தேசிய அடையாள அட்டை நிலை மற்றும் விசாரணைகள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Identity",
  },
  {
    num: "1962",
    name: { en: "Department of Immigration & Emigration", si: "ආගමන හා විගමන දෙපාර්තමේන්තුව", ta: "குடிவரவு மற்றும் குடியகல்வுத் திணைக்களம்" },
    dept: { en: "Passport Appointments, One-Day & Visa Services", si: "විදේශ ගමන් බලපත්‍ර, එක්දින සහ වීසා සේවා", ta: "கடவுச்சீட்டு, ஒரு நாள் மற்றும் விசா சேவைகள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Identity",
  },
  {
    num: "1912",
    name: { en: "Department of Motor Traffic (DMT)", si: "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව", ta: "மோட்டார் போக்குவரத்துத் திணைக்களம்" },
    dept: { en: "Driving License, Vehicle Registration & Transfers", si: "රියදුරු බලපත්‍ර, වාහන ලියාපදිංචිය සහ පැවරීම්", ta: "சாரதி அனுமதிப்பத்திரம், வாகனப் பதிவு மற்றும் மாற்றம்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Transport",
  },
  {
    num: "1989",
    name: { en: "Sri Lanka Bureau of Foreign Employment (SLBFE)", si: "ශ්‍රී ලංකා විදේශ සේවා නියුක්ති කාර්යාංශය", ta: "இலங்கை வெளிநாட்டு வேலைவாய்ப்புப் பணியகம்" },
    dept: { en: "Foreign Job Registration, Welfare & Migrant Support", si: "විදේශ රැකියා ලියාපදිංචිය සහ සුබසාධන සහාය", ta: "வெளிநாட்டு வேலைப் பதிவு மற்றும் நலன்புரி உதவி" },
    hours: { en: "24/7 Hotline", si: "පැය 24 පුරා සේවාව", ta: "24 மணி நேர சேவை" },
    category: "Employment",
  },
  {
    num: "1987",
    name: { en: "Ceylon Electricity Board (CEB)", si: "ලංකා විදුලිබල මණ්ඩලය", ta: "இலங்கை மின்சார சபை" },
    dept: { en: "New Electricity Connections, Billing & Breakdowns", si: "නව විදුලි සබඳතා, බිල්පත් සහ විදුලි බිඳවැටීම්", ta: "புதிய மின் இணைப்புகள், கட்டணங்கள் மற்றும் பழுதுகள்" },
    hours: { en: "24/7 Call Centre", si: "පැය 24 ඇමතුම් මධ්‍යස්ථානය", ta: "24 மணி நேர அழைப்பு நிலையம்" },
    category: "Utilities",
  },
  {
    num: "1939",
    name: { en: "National Water Supply & Drainage Board", si: "ජාතික ජල සම්පාදන හා ජලාපවහන මණ්ඩලය", ta: "தேசிய நீர் வழங்கல் மற்றும் வடிகாலமைப்புச் சபை" },
    dept: { en: "New Water Connections, Leaks & Billing", si: "නව ජල සබඳතා, ජල කාන්දු සහ බිල්පත්", ta: "புதிய நீர் இணைப்புகள் மற்றும் கட்டணங்கள்" },
    hours: { en: "24/7 Call Centre", si: "පැය 24 ඇමතුම් මධ්‍යස්ථානය", ta: "24 மணி நேர அழைப்பு நிலையம்" },
    category: "Utilities",
  },
  {
    num: "1944",
    name: { en: "Inland Revenue Department (IRD)", si: "දේශීය ආදායම් දෙපාර්තමේන්තුව", ta: "உள்நாட்டு இறைவரித் திணைக்களம்" },
    dept: { en: "TIN Registration, Income Tax & RAMIS Support", si: "TIN ලියාපදිංචිය, ආදායම් බදු සහ RAMIS සහාය", ta: "TIN பதிவு, வருமான வரி மற்றும் RAMIS உதவி" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Business & Tax",
  },
  {
    num: "1959",
    name: { en: "Sri Lanka Railways Inquiries", si: "ශ්‍රී ලංකා දුම්රිය දෙපාර්තමේන්තුව", ta: "இலங்கை புகையிரத திணைக்களம்" },
    dept: { en: "Train Schedules, Seat Reservations & Parcel Service", si: "දුම්රිය කාලසටහන් සහ ආසන වෙන්කිරීම්", ta: "புகையிரத நேர அட்டவணை மற்றும் ஆசன முன்பதிவு" },
    hours: { en: "24/7 Inquiry Line", si: "පැය 24 තොරතුරු අංකය", ta: "24 மணி நேர விசாரணை" },
    category: "Transport",
  },
  {
    num: "1969",
    name: { en: "Expressway & Road Development Authority (RDA)", si: "මාර්ග සංවර්ධන අධිකාරිය (RDA)", ta: "வீதி அபிவிருத்தி அதிகாரசபை" },
    dept: { en: "Expressway Assistance, Road Hazards & Tolls", si: "අධිවේගී මාර්ග හදිසි සහාය සහ මාර්ග තොරතුරු", ta: "அதிவேக நெடுஞ்சாலை உதவி மற்றும் சாலைத் தகவல்" },
    hours: { en: "24/7 Emergency", si: "පැය 24 හදිසි සේවාව", ta: "24 மணி நேர அவசர சேவை" },
    category: "Transport",
  },
  {
    num: "1911",
    name: { en: "University Grants Commission (UGC)", si: "විශ්වවිද්‍යාල ප්‍රතිපාදන කොමිෂන් සභාව", ta: "பல்கலைக்கழக மானியங்கள் ஆணைக்குழு" },
    dept: { en: "University Admissions, Z-Score & Student Inquiries", si: "විශ්වවිද්‍යාල ප්‍රවේශය, Z-Score සහ ශිෂ්‍ය විමසීම්", ta: "பல்கலைக்கழக அனுமதி மற்றும் மாணவர் விசாரணைகள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Education",
  },
  {
    num: "1938",
    name: { en: "Women & Child Helpline", si: "කාන්තා හා ළමා උපකාරක සේවාව", ta: "பெண்கள் மற்றும் சிறுவர் உதவி சேவை" },
    dept: { en: "Protection, Legal Aid & Emergency Support", si: "ආරක්ෂාව, නීති ආධාර සහ හදිසි සහාය", ta: "பாதுகாப்பு, சட்ட உதவி மற்றும் அவசர ஆதரவு" },
    hours: { en: "24/7 Free Confidential", si: "පැය 24 නොමිලේ රහසිගත සේවාව", ta: "24 மணி நேர இலவச சேவை" },
    category: "Welfare",
  },
  {
    num: "1929",
    name: { en: "National Child Protection Authority (NCPA)", si: "ජාතික ළමා ආරක්ෂක අධිකාරිය", ta: "தேசிய சிறுவர் பாதுகாப்பு அதிகாரசபை" },
    dept: { en: "Child Rights, Safety & Emergency Reporting", si: "ළමා අයිතිවාසිකම් සහ ආරක්ෂාව පිළිබඳ පැමිණිලි", ta: "சிறுவர் உரிமைகள் மற்றும் பாதுகாப்பு புகார்கள்" },
    hours: { en: "24/7 Free Hotline", si: "පැය 24 නොමිලේ සේවාව", ta: "24 மணி நேர இலவச சேவை" },
    category: "Welfare",
  },
  {
    num: "1990",
    name: { en: "Suwa Seriya Emergency Ambulance", si: "සුව සැරිය හදිසි ගිලන් රථ සේවාව", ta: "சுவ செரிய அவசர அம்புலன்ஸ் சேவை" },
    dept: { en: "Free Pre-Hospital Emergency Medical Care", si: "නොමිලේ හදිසි ගිලන් රථ සහ වෛද්‍ය සේවාව", ta: "இலவச அவசர அம்புலன்ஸ் மருத்துவ சேவை" },
    hours: { en: "24/7 Emergency", si: "පැය 24 හදිසි සේවාව", ta: "24 மணி நேர அவசர சேவை" },
    category: "Emergency",
  },
  {
    num: "119",
    name: { en: "Sri Lanka Police Emergency", si: "ශ්‍රී ලංකා පොලිස් හදිසි ඇමතුම්", ta: "இலங்கை பொலிஸ் அவசர அழைப்பு" },
    dept: { en: "Police Emergency & Crime Reporting", si: "පොලිස් හදිසි සහාය සහ පැමිණිලි", ta: "பொலிஸ் அவசர உதவி மற்றும் புகார்கள்" },
    hours: { en: "24/7 Emergency", si: "පැය 24 හදිසි සේවාව", ta: "24 மணி நேர அவசர சேவை" },
    category: "Emergency",
  },
  {
    num: "118",
    name: { en: "National Security & Defense Emergency", si: "ජාතික ආරක්ෂක හදිසි ඇමතුම්", ta: "தேசிய பாதுகாப்பு அவசர அழைப்பு" },
    dept: { en: "National Emergency & Disaster Assistance", si: "ජාතික හදිසි ආපදා සහ ආරක්ෂක සහාය", ta: "தேசிய அவசர மற்றும் பேரிடர் உதவி" },
    hours: { en: "24/7 Emergency", si: "පැය 24 හදිසි සේවාව", ta: "24 மணி நேர அவசர சேவை" },
    category: "Emergency",
  },
];

export function HotlinesView({ language, services = [] }: HotlinesViewProps) {
  const [query, setQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("All");

  const allHotlines = useMemo(() => {
    const map = new Map<string, HotlineEntry>();
    for (const h of CORE_GOV_HOTLINES) {
      map.set(h.num, h);
    }

    for (const svc of services) {
      const blob = JSON.stringify(svc);
      const matches = blob.match(/\b(19\d{2}|0\d{2}[-\s]?\d{7})\b/g) || [];
      for (const rawNum of matches) {
        const cleanNum = rawNum.replace(/\s+/g, "");
        if (!map.has(cleanNum)) {
          map.set(cleanNum, {
            num: cleanNum,
            name: svc.department,
            dept: svc.title,
            hours: {
              en: "8:30 AM – 4:15 PM (Mon–Fri)",
              si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)",
              ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)",
            },
            category: "Department Direct",
            isAutoDiscovered: true,
          });
        }
      }
    }

    return Array.from(map.values());
  }, [services]);

  const categories = useMemo(() => {
    const cats = new Set<string>(["All"]);
    for (const h of allHotlines) cats.add(h.category);
    return Array.from(cats);
  }, [allHotlines]);

  const filtered = allHotlines.filter((h) => {
    if (selectedCat !== "All" && h.category !== selectedCat) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      h.num.toLowerCase().includes(q) ||
      h.name.en.toLowerCase().includes(q) ||
      h.name.si.toLowerCase().includes(q) ||
      h.name.ta.toLowerCase().includes(q) ||
      h.dept.en.toLowerCase().includes(q) ||
      h.dept.si.toLowerCase().includes(q) ||
      h.dept.ta.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="rounded-3xl bg-gradient-to-br from-[#8D153A] via-[#6E102D] to-[#00534E] p-5 text-white shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-[#FFBE29]">
              <PhoneCall className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold sm:text-xl">
                {language === "si"
                  ? "රාජ්‍ය සහ හදිසි දුරකථන අංක (Official Gov Hotlines)"
                  : language === "ta"
                    ? "அரச மற்றும் அவசர தொலைபேசி எண்கள்"
                    : "Sri Lanka Official Government & Emergency Hotlines"}
              </h2>
              <p className="text-xs text-rose-100">
                {language === "si"
                  ? `සියලුම නිල කෙටි අංක ${allHotlines.length} • ඇමතීමට අංකය මත ඔබන්න`
                  : language === "ta"
                    ? `அனைத்து அதிகாரப்பூர்வ எண்கள் ${allHotlines.length} • அழைக்க எண்ணைத் தட்டவும்`
                    : `All ${allHotlines.length} official shortcodes & department numbers • Tap any card to call`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search + Category Filter Pills */}
      <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === "si"
                ? "අංකය හෝ දෙපාර්තමේන්තුව සොයන්න (උදා: 1919, විදේශ ගමන්, විදුලිය)..."
                : language === "ta"
                  ? "எண் அல்லது திணைக்களத்தைத் தேடுங்கள் (எ.கா. 1919, கடவுச்சீட்டு)..."
                  : "Search hotline by number or department (e.g. 1919, Passport, DMT, CEB)..."
            }
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#8D153A] focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-400"
          />
        </div>

        <div className="relative flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Scroll hotline categories left"
            onClick={() => {
              const el = document.getElementById("hotline-cats-strip");
              el?.scrollBy({ left: -180, behavior: "smooth" });
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-[#8D153A] hover:bg-rose-50 hover:text-[#8D153A] active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            id="hotline-cats-strip"
            className="flex flex-1 gap-1.5 overflow-x-auto no-scrollbar py-0.5 scroll-smooth"
          >
            {categories.map((cat) => {
              const label = CATEGORY_LABELS[cat]?.[language] || cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    selectedCat === cat
                      ? "bg-[#8D153A] text-white shadow-2xs dark:bg-amber-500 dark:text-slate-950"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Scroll hotline categories right"
            onClick={() => {
              const el = document.getElementById("hotline-cats-strip");
              el?.scrollBy({ left: 180, behavior: "smooth" });
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-[#8D153A] hover:bg-rose-50 hover:text-[#8D153A] active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {filtered.map((h) => {
          const catLabel = CATEGORY_LABELS[h.category]?.[language] || h.category;
          return (
            <div
              key={h.num}
              className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8D153A]/30 hover:shadow-md dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#8D153A] dark:border-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300">
                    {catLabel}
                  </span>
                  {h.isAutoDiscovered && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <Sparkles className="h-2.5 w-2.5" />
                      {language === "si" ? "නව" : language === "ta" ? "புதியது" : "Auto-Synced"}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" /> {h.hours[language] || h.hours.en}
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                  {h.name[language] || h.name.en}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {h.dept[language] || h.dept.en}
                </p>
              </div>

              <a
                href={`tel:${h.num}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#00534E] to-emerald-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:opacity-95 active:scale-95"
              >
                <PhoneCall className="h-4 w-4" />
                <span>{h.num}</span>
              </a>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/35 dark:text-amber-200">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <span>
          {language === "si"
            ? "ඕනෑම දේශීය ජංගම හෝ ස්ථාවර දුරකථන ජාලයකින් මෙම ඉලක්කම් 4 කෙටි අංක වෙත ඇමතිය හැක."
            : language === "ta"
              ? "எந்தவொரு உள்ளூர் தொலைபேசி வலையமைப்பிலிருந்தும் இந்த 4 இலக்க குறுகிய எண்களை அழைக்கலாம்."
              : "All Sri Lankan Government short codes and direct department numbers are accessible from any local mobile or landline network."}
        </span>
      </div>
    </div>
  );
}
