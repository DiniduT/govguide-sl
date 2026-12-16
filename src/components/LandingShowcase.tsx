"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { HeroInstantSearch } from "./HeroInstantSearch";
import {
  ArrowRight,
  Bot,
  CalendarDays,
  CheckCircle2,
  Circle,
  Compass,
  CreditCard,
  FileCheck2,
  FileText,
  Globe,
  Globe2,
  HeartPulse,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import type { User } from "firebase/auth";
import type { Language, ServiceRecord } from "@/lib/types";

const AppRatingWidget = dynamic(
  () => import("./AppRatingWidget").then((m) => m.AppRatingWidget),
  { ssr: false }
);

interface LandingShowcaseProps {
  lang: Language;
  services: ServiceRecord[];
  user: User | null;
  isSignedIn: boolean;
  onExploreServices: () => void;
  onOpenAI: () => void;
  onSelectService: (serviceId: string) => void;
  onNavigateTab: (tab: "services" | "tools" | "hotlines" | "portals") => void;
  onOpenAuth: () => void;
}

const COPY: Record<
  Language,
  {
    badge: string;
    heroTitle: string;
    heroHighlight: string;
    heroDesc: string;
    exploreBtn: string;
    aiBtn: string;
    portalsBtn: string;
    stat1: string;
    stat2: string;
    stat3: string;
    previewTag: string;
    previewTitle: string;
    previewDocs: string;
    previewSteps: string[];
    previewCta: string;
    toolsTitle: string;
    toolsSub: string;
    toolEmergency: string;
    toolEmergencyDesc: string;
    toolHolidays: string;
    toolHolidaysDesc: string;
    toolPostal: string;
    toolPostalDesc: string;
    toolForm: string;
    toolFormDesc: string;
    popularTitle: string;
    popularSub: string;
    howTitle: string;
    howSub: string;
    steps: { title: string; desc: string }[];
    ctaTitle: string;
    ctaDesc: string;
    ctaBtn: string;
    ctaSignedIn: string;
  }
> = {
  en: {
    badge: "Independent Sri Lankan Citizen Guide",
    heroTitle: "Navigate Sri Lankan Government Services",
    heroHighlight: "Without the Guesswork.",
    heroDesc:
      "Step-by-step document checklists, official .gov.lk links, fee breakdowns, and AI assistance in English, Sinhala, and Tamil.",
    exploreBtn: "Explore All Services",
    aiBtn: "Ask AI Assistant",
    portalsBtn: "Official .gov.lk Portals",
    stat1: "3 Languages",
    stat2: "100% Free",
    stat3: "Verified .gov.lk Portals",
    previewTag: "Live Checklist Preview",
    previewTitle: "National Identity Card (NIC)",
    previewDocs: "5 Required Documents • ~15 mins",
    previewSteps: [
      "Original Birth Certificate",
      "Grama Niladhari Certified Form",
      "Studio Photo (ICAO Standard)",
    ],
    previewCta: "Open Full Checklist",
    toolsTitle: "Quick Citizen Tools",
    toolsSub: "Instant access to essential Sri Lankan civic utilities",
    toolEmergency: "Emergency Hotlines",
    toolEmergencyDesc: "119 Police • 1990 Suwa Seriya • 1919 Gov Info",
    toolHolidays: "Public Holidays",
    toolHolidaysDesc: "Poya days, mercantile & bank holidays",
    toolPostal: "Postal Codes",
    toolPostalDesc: "Search Sri Lanka Post codes by town",
    toolForm: "AI Form Helper",
    toolFormDesc: "Translate & understand official forms",
    popularTitle: "Most Searched Services",
    popularSub: "Jump straight into the checklists citizens use every day",
    howTitle: "How GovGuide Works",
    howSub: "Four simple steps from preparation to submission",
    steps: [
      { title: "Choose a Service", desc: "Pick from verified Sri Lankan public services." },
      { title: "Check Documents", desc: "Tick off every required certificate and photocopy." },
      { title: "Verify Fees & Offices", desc: "See exact stamp duties, hours, and .gov.lk links." },
      { title: "Save Progress", desc: "Sign in to sync your checklists across devices." },
    ],
    ctaTitle: "Save Your Checklists Across Devices",
    ctaDesc:
      "Create a free Citizen Account to bookmark services and keep your document progress synced wherever you go.",
    ctaBtn: "Sign In / Create Account",
    ctaSignedIn: "You are signed in — your checklists are synced!",
  },
  si: {
    badge: "ස්වාධීන ශ්‍රී ලාංකික පුරවැසි මාර්ගෝපදේශය",
    heroTitle: "ශ්‍රී ලංකා රාජ්‍ය සේවා පහසුවෙන්",
    heroHighlight: "පැහැදිලිව හඳුනාගන්න.",
    heroDesc:
      "සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් පියවරෙන් පියවර ලේඛන පිරික්සුම් ලැයිස්තු, නිල .gov.lk සබැඳි සහ AI සහාය.",
    exploreBtn: "සියලුම සේවා බලන්න",
    aiBtn: "AI සහායකයාගෙන් අසන්න",
    portalsBtn: "නිල .gov.lk වෙබ් අඩවි",
    stat1: "භාෂා 3ක්",
    stat2: "100% නොමිලේ",
    stat3: "තහවුරු කළ .gov.lk",
    previewTag: "සජීවී පිරික්සුම් පෙරදසුන",
    previewTitle: "ජාතික හැඳුනුම්පත (NIC)",
    previewDocs: "අවශ්‍ය ලේඛන 5ක් • මිනිත්තු 15ක් පමණ",
    previewSteps: [
      "මුල් උප්පැන්න සහතිකය",
      "ග්‍රාම නිලධාරී සහතික කළ අයදුම්පත",
      "ICAO ප්‍රමිතියේ ඡායාරූපය",
    ],
    previewCta: "සම්පූර්ණ ලැයිස්තුව බලන්න",
    toolsTitle: "ක්ෂණික පුරවැසි මෙවලම්",
    toolsSub: "අත්‍යවශ්‍ය ශ්‍රී ලාංකික රාජ්‍ය තොරතුරු වෙත ඉක්මන් ප්‍රවේශය",
    toolEmergency: "හදිසි ඇමතුම් අංක",
    toolEmergencyDesc: "119 පොලිසිය • 1990 සුවසැරිය • 1919 රාජ්‍ය තොරතුරු",
    toolHolidays: "රජයේ නිවාඩු දින",
    toolHolidaysDesc: "පෝය දින, වෙළඳ හා බැංකු නිවාඩු",
    toolPostal: "තැපැල් කේත",
    toolPostalDesc: "නගරය අනුව ශ්‍රී ලංකා තැපැල් කේත සොයන්න",
    toolForm: "AI පෝරම සහායක",
    toolFormDesc: "නිල පෝරම පරිවර්තනය කර තේරුම් ගන්න",
    popularTitle: "වැඩිපුරම සොයන සේවා",
    popularSub: "පුරවැසියන් නිතර භාවිතා කරන සේවා වෙත කෙලින්ම පිවිසෙන්න",
    howTitle: "GovGuide ක්‍රියා කරන ආකාරය",
    howSub: "සූදානම් වීමේ සිට ඉදිරිපත් කිරීම දක්වා සරල පියවර 4ක්",
    steps: [
      { title: "සේවාව තෝරන්න", desc: "තහවුරු කළ රාජ්‍ය සේවා අතරින් තෝරන්න." },
      { title: "ලේඛන පරීක්ෂා කරන්න", desc: "අවශ්‍ය සෑම සහතිකයක්ම සලකුණු කරන්න." },
      { title: "ගාස්තු සහ කාර්යාල", desc: "නිවැරදි ගාස්තු සහ .gov.lk සබැඳි බලන්න." },
      { title: "ප්‍රගතිය සුරකින්න", desc: "උපාංග අතර සුරැකීමට ගිණුමට පිවිසෙන්න." },
    ],
    ctaTitle: "ඔබගේ පිරික්සුම් ලැයිස්තු සුරකින්න",
    ctaDesc:
      "සේවා පිටු සලකුණු කිරීමට සහ ඔබගේ ලේඛන ප්‍රගතිය සුරැකීමට නොමිලේ පුරවැසි ගිණුමක් සාදන්න.",
    ctaBtn: "පිවිසෙන්න / ගිණුමක් සාදන්න",
    ctaSignedIn: "ඔබ පිවිස ඇත — ඔබගේ ලැයිස්තු සුරැකී ඇත!",
  },
  ta: {
    badge: "சுயாதீன இலங்கை குடிமகன் வழிகாட்டி",
    heroTitle: "இலங்கை அரச சேவைகளை",
    heroHighlight: "எளிதாக அணுகுங்கள்.",
    heroDesc:
      "தமிழ், சிங்களம் மற்றும் ஆங்கிலத்தில் படிப்படியான ஆவண சரிபார்ப்பு பட்டியல்கள், அதிகாரப்பூர்வ .gov.lk இணைப்புகள் மற்றும் AI உதவி.",
    exploreBtn: "அனைத்து சேவைகளையும் பார்க்க",
    aiBtn: "AI உதவியாளரிடம் கேளுங்கள்",
    portalsBtn: "அதிகாரப்பூர்வ .gov.lk தளங்கள்",
    stat1: "3 மொழிகள்",
    stat2: "100% இலவசம்",
    stat3: "சரிபார்க்கப்பட்ட .gov.lk",
    previewTag: "நேரடி பட்டியல் முன்னோட்டம்",
    previewTitle: "தேசிய அடையாள அட்டை (NIC)",
    previewDocs: "5 தேவையான ஆவணங்கள் • ~15 நிமிடங்கள்",
    previewSteps: [
      "அசல் பிறப்புச் சான்றிதழ்",
      "கிராம உத்தியோகத்தர் சான்றளித்த படிவம்",
      "ICAO தர புகைப்படம்",
    ],
    previewCta: "முழு பட்டியலைத் திறக்கவும்",
    toolsTitle: "விரைவு குடிமகன் கருவிகள்",
    toolsSub: "அத்தியாவசிய இலங்கை பொது சேவைகளுக்கான உடனடி அணுகல்",
    toolEmergency: "அவசர தொலைபேசி எண்கள்",
    toolEmergencyDesc: "119 காவல்துறை • 1990 சுவசெரிய • 1919 அரசு தகவல்",
    toolHolidays: "பொது விடுமுறை நாட்கள்",
    toolHolidaysDesc: "பௌர்ணமி, வர்த்தக மற்றும் வங்கி விடுமுறைகள்",
    toolPostal: "அஞ்சல் குறியீடுகள்",
    toolPostalDesc: "நகரத்தின் அடிப்படையில் அஞ்சல் குறியீடுகள்",
    toolForm: "AI படிவ உதவியாளர்",
    toolFormDesc: "அதிகாரப்பூர்வ படிவங்களை மொழிபெயர்க்கவும்",
    popularTitle: "அதிகம் தேடப்படும் சேவைகள்",
    popularSub: "தினசரி பயன்படுத்தப்படும் முக்கிய சேவைகளுக்குச் செல்லுங்கள்",
    howTitle: "GovGuide எவ்வாறு செயல்படுகிறது",
    howSub: "தயாரிப்பு முதல் சமர்ப்பிப்பு வரை 4 எளிய படிகள்",
    steps: [
      { title: "சேவையைத் தேர்ந்தெடுக்கவும்", desc: "சரிபார்க்கப்பட்ட சேவைகளில் ஒன்றைத் தேர்ந்தெடுக்கவும்." },
      { title: "ஆவணங்களைச் சரிபார்க்கவும்", desc: "தேவையான ஒவ்வொரு சான்றிதழையும் குறிக்கவும்." },
      { title: "கட்டணம் & அலுவலகம்", desc: "சரியான கட்டணம் மற்றும் .gov.lk இணைப்புகளைப் பார்க்கவும்." },
      { title: "முன்னேற்றத்தைச் சேமிக்கவும்", desc: "சாதனங்களில் ஒத்திசைக்க உள்நுழையவும்." },
    ],
    ctaTitle: "உங்கள் சரிபார்ப்பு பட்டியல்களைச் சேமிக்கவும்",
    ctaDesc:
      "சேவைகளைப் புக்மார்க் செய்யவும் உங்கள் ஆவண முன்னேற்றத்தைச் சேமிக்கவும் இலவச குடிமகன் கணக்கை உருவாக்கவும்.",
    ctaBtn: "உள்நுழையவும் / கணக்கை உருவாக்கவும்",
    ctaSignedIn: "நீங்கள் உள்நுழைந்துள்ளீர்கள் — உங்கள் பட்டியல்கள் சேமிக்கப்பட்டுள்ளன!",
  },
};

const POPULAR_IDS = [
  "nic-application",
  "passport-all-countries",
  "birth-certificate-copy",
  "driving-license-renewal",
];

export function LandingShowcase({
  lang,
  services,
  user,
  isSignedIn,
  onExploreServices,
  onOpenAI,
  onSelectService,
  onNavigateTab,
  onOpenAuth,
}: LandingShowcaseProps) {
  const t = COPY[lang] || COPY.en;

  const popularServices = POPULAR_IDS.map((id) =>
    services.find((s) => s.id === id || s.id.includes(id.split("-")[0]))
  ).filter((s): s is ServiceRecord => Boolean(s));

  const fallbackPopular =
    popularServices.length >= 4 ? popularServices.slice(0, 4) : services.slice(0, 4);

  const [previewChecked, setPreviewChecked] = useState<Record<number, boolean>>({
    0: true,
    1: false,
    2: false,
  });

  const previewCheckedCount = Object.values(previewChecked).filter(Boolean).length;
  const previewPct = Math.round((previewCheckedCount / t.previewSteps.length) * 100);

  return (
    <div className="space-y-12 pb-10 animate-fade-up">
      {/* 1. Split Interactive Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-stone-200/80 bg-white p-6 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none sm:p-8">
        <div className="grid items-center gap-7 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#8D153A]/20 bg-[#8D153A]/5 px-3.5 py-1 text-xs font-semibold text-[#8D153A] dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              {t.badge}
            </span>

            <h1
              className={`font-bold text-zinc-900 dark:text-zinc-100 ${
                lang === "ta"
                  ? "hero-display-ta text-2xl sm:text-3xl lg:text-[2.05rem] leading-[1.48]"
                  : lang === "si"
                    ? "hero-display-si text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.32]"
                    : "hero-display-en text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.18]"
              }`}
            >
              {t.heroTitle}{" "}
              <span className="text-[#8D153A] dark:text-amber-400">
                {t.heroHighlight}
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
              {t.heroDesc}
            </p>
            <HeroInstantSearch lang={lang} services={services} onSelectService={onSelectService} />

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onExploreServices}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#8D153A] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#8D153A]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#6B0F2B] active:scale-[0.97] dark:bg-amber-500 dark:text-slate-950 dark:shadow-none dark:hover:bg-amber-400"
              >
                <Compass className="h-4 w-4" />
                {t.exploreBtn}
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenAI}
                className="inline-flex items-center gap-2 rounded-2xl border border-stone-200/90 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8D153A]/30 hover:text-[#8D153A] active:scale-[0.97] dark:border-slate-700 dark:bg-slate-800 dark:text-zinc-100 dark:hover:border-amber-400/40 dark:hover:text-amber-300"
              >
                <Bot className="h-4 w-4 text-[#047857] dark:text-emerald-400" />
                {t.aiBtn}
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab("portals")}
                className="inline-flex items-center gap-2 rounded-2xl border border-teal-200/90 bg-teal-50/70 px-4 py-3 text-sm font-semibold text-[#00534E] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-100 active:scale-[0.97] dark:border-teal-800/60 dark:bg-teal-950/50 dark:text-teal-300 dark:hover:bg-teal-950"
              >
                <Globe className="h-4 w-4" />
                {t.portalsBtn}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="h-4 w-4 text-[#8D153A] dark:text-amber-400" />
                {t.stat1}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#047857] dark:text-emerald-400" />
                {t.stat2}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#B45309] dark:text-amber-400" />
                {t.stat3}
              </span>
            </div>
          </div>

          {/* Interactive Live Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] dark:border-slate-800 dark:bg-[#0B0F19] dark:shadow-none dark:hover:border-amber-400/40">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
                  {t.previewTag}
                </span>
                <CreditCard className="h-5 w-5 text-[#8D153A] dark:text-amber-400" />
              </div>

              <h2 className="mt-3 text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {t.previewTitle}
              </h2>
              <div className="mt-0.5 flex items-center justify-between text-xs text-zinc-700 dark:text-zinc-300">
                <span>{t.previewDocs}</span>
                <span className="font-bold text-[#047857] dark:text-emerald-400">
                  {previewCheckedCount}/{t.previewSteps.length}
                </span>
              </div>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#047857] to-emerald-500 transition-all duration-300 ease-out"
                  style={{ width: `${previewPct}%` }}
                />
              </div>

              <div className="mt-4 space-y-2">
                {t.previewSteps.map((step, idx) => {
                  const isDone = Boolean(previewChecked[idx]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setPreviewChecked((prev) => ({
                          ...prev,
                          [idx]: !prev[idx],
                        }))
                      }
                      className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all duration-200 active:scale-[0.98] ${
                        isDone
                          ? "border-emerald-200 bg-emerald-50/80 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200"
                          : "border-stone-200/80 bg-white text-zinc-800 hover:border-[#8D153A]/30 dark:border-slate-800 dark:bg-[#131A2A] dark:text-zinc-200"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#047857] animate-check-pop" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-stone-400 dark:text-slate-600" />
                      )}
                      <span className={isDone ? "line-through opacity-85" : ""}>
                        {step}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onSelectService(fallbackPopular[0]?.id || "nic-first")}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-[#8D153A] active:scale-[0.97] dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
              >
                {t.previewCta}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Citizen Tools Grid */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl">
            {t.toolsTitle}
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
            {t.toolsSub}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigateTab("hotlines")}
            style={{ animationDelay: "50ms" }}
            className="animate-fade-up group rounded-2xl border border-stone-200/80 bg-white p-5 text-left shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] active:scale-[0.98] dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-rose-400/40"
          >
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-rose-500/10 p-2 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400">
                <PhoneCall className="h-4 w-4" />
              </div>
              <HeartPulse className="h-4 w-4 text-rose-600 opacity-80" />
            </div>
            <h3 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {t.toolEmergency}
            </h3>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {t.toolEmergencyDesc}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab("tools")}
            style={{ animationDelay: "100ms" }}
            className="animate-fade-up group rounded-2xl border border-stone-200/80 bg-white p-5 text-left shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] active:scale-[0.98] dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40"
          >
            <div className="inline-flex rounded-xl bg-amber-500/15 p-2 text-[#B45309] dark:text-amber-400">
              <CalendarDays className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {t.toolHolidays}
            </h3>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {t.toolHolidaysDesc}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab("tools")}
            style={{ animationDelay: "150ms" }}
            className="animate-fade-up group rounded-2xl border border-stone-200/80 bg-white p-5 text-left shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] active:scale-[0.98] dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-emerald-400/40"
          >
            <div className="inline-flex rounded-xl bg-emerald-500/15 p-2 text-[#047857] dark:text-emerald-400">
              <MapPin className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {t.toolPostal}
            </h3>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {t.toolPostalDesc}
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenAI}
            style={{ animationDelay: "200ms" }}
            className="animate-fade-up group rounded-2xl border border-stone-200/80 bg-white p-5 text-left shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] active:scale-[0.98] dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40"
          >
            <div className="inline-flex rounded-xl bg-[#8D153A]/10 p-2 text-[#8D153A] dark:bg-amber-400/15 dark:text-amber-400">
              <FileText className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {t.toolForm}
            </h3>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {t.toolFormDesc}
            </p>
          </button>
        </div>
      </section>

      {/* 3. Most Searched Services */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl">
              {t.popularTitle}
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
              {t.popularSub}
            </p>
          </div>
          <button
            type="button"
            onClick={onExploreServices}
            className="text-xs font-semibold text-[#8D153A] hover:underline dark:text-amber-400"
          >
            {t.exploreBtn} →
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {fallbackPopular.map((svc, idx) => (
            <button
              key={svc.id}
              type="button"
              style={{ animationDelay: `${(idx + 1) * 50}ms` }}
              onClick={() => onSelectService(svc.id)}
              className="animate-fade-up group flex flex-col justify-between rounded-2xl border border-stone-200/80 bg-white p-5 text-left shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] active:scale-[0.98] dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40"
            >
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-slate-800 dark:text-zinc-300">
                  <FileCheck2 className="h-3 w-3" />
                  {(svc.required_documents?.originals?.length ?? 0) +
                    (svc.required_documents?.certified_photocopies?.length ?? 0)}{" "}
                  docs
                </span>
                <h3 className="mt-2.5 text-base font-semibold text-zinc-900 group-hover:text-[#8D153A] dark:text-zinc-100 dark:group-hover:text-amber-400">
                  {svc.title[lang] || svc.title.en}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                  {svc.summary[lang] || svc.summary.en}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#8D153A] dark:text-amber-400">
                {t.previewCta}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. How It Works & Citizen Account CTA */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A] sm:p-6 lg:col-span-7">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.howTitle}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">{t.howSub}</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {t.steps.map((st, idx) => {
              const portalCount = new Set(
                services
                  .map((s) => {
                    try {
                      return s.official_portal_url
                        ? new URL(s.official_portal_url).hostname.replace(/^www\./, "")
                        : null;
                    } catch {
                      return null;
                    }
                  })
                  .filter(Boolean)
              ).size;

              return (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-civic-maroon text-xs font-bold text-white dark:bg-amber-500 dark:text-slate-950">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {st.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {idx === 0
                        ? lang === "si"
                          ? `තහවුරු කළ රාජ්‍ය සේවා ${services.length}+ අතරින් තෝරන්න.`
                          : lang === "ta"
                            ? `${services.length}+ சரிபார்க்கப்பட்ட சேவைகளில் ஒன்றைத் தேர்ந்தெடுக்கவும்.`
                            : `Pick from ${services.length}+ verified Sri Lankan public services.`
                        : idx === 2
                          ? lang === "si"
                            ? `නිවැරදි ගාස්තු, වේලාවන් සහ තහවුරු කළ .gov.lk වෙබ් අඩවි ${portalCount}+ බලන්න.`
                            : lang === "ta"
                              ? `சரியான கட்டணம் மற்றும் ${portalCount}+ .gov.lk இணைப்புகளைப் பார்க்கவும்.`
                              : `See exact stamp duties, hours, and ${portalCount}+ verified .gov.lk links.`
                          : st.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-6 lg:col-span-5">
          <div>
            <div className="inline-flex rounded-2xl bg-civic-maroon/10 p-2.5 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-400">
              <UserCheck className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t.ctaTitle}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
              {t.ctaDesc}
            </p>
          </div>

          <div className="mt-6">
            {isSignedIn ? (
              <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                {t.ctaSignedIn}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 rounded-xl bg-civic-maroon px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-civic-maroonDark dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
              >
                {t.ctaBtn}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 5. About GovGuide */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-2 md:col-span-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-civic-teal/10 px-3 py-1 text-xs font-bold text-civic-teal dark:bg-teal-950/60 dark:text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {lang === "si"
                ? "GovGuide පිළිබඳව"
                : lang === "ta"
                  ? "GovGuide பற்றி"
                  : "About GovGuide"}
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {lang === "si"
                ? "ස්වාධීන, නොමිලේ සහ ත්‍රිභාෂා පුරවැසි මාර්ගෝපදේශය"
                : lang === "ta"
                  ? "சுயாதீன, இலவச மற்றும் மும்மொழி குடிமகன் வழிகாட்டி"
                  : "Independent, Free & Trilingual Citizen Guide"}
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
              {lang === "si"
                ? "GovGuide යනු ශ්‍රී ලංකාවේ රාජ්‍ය සේවා පහසුවෙන් අවබෝධ කර ගැනීමට නිර්මාණය කළ ස්වාධීන වේදිකාවකි. තහවුරු කළ .gov.lk මූලාශ්‍ර, නොබැඳි PWA සහාය සහ පෞද්ගලිකත්වයට මුල්තැන දෙන නිර්මාණය."
                : lang === "ta"
                  ? "GovGuide என்பது இலங்கை அரச சேவைகளை எளிதாகப் புரிந்துகொள்ள உருவாக்கப்பட்ட சுயாதீன தளமாகும். சரிபார்க்கப்பட்ட .gov.lk ஆதாரங்கள், ஆஃப்லைன் PWA ஆதரவு மற்றும் தனியுரிமைக்கு முன்னுரிமை."
                  : "GovGuide is an independent civic platform built to help Sri Lankans navigate public services with clarity — powered by verified .gov.lk sources, offline PWA support, and a privacy-first design."}
            </p>
          </div>
          <div className="flex flex-col justify-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Verified .gov.lk Portals</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Offline PWA Support</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Privacy-First & 100% Free</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Interactive User Rating & Feedback */}
      <AppRatingWidget language={lang} user={user} onOpenAuth={onOpenAuth} />

      {/* 7. Legal & Compliance Footer (Required for Google AdSense) */}
      <footer className="rounded-2xl border border-slate-200/80 bg-white/90 px-5 py-5 text-xs text-slate-700 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300">
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="font-bold text-slate-800 dark:text-slate-200">
              GovGuide — Independent Sri Lankan Citizen Guide
            </p>
            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
              Not affiliated with the Government of Sri Lanka • Gov Info Center (GIC): 1919
            </p>
          </div>

          <nav
            aria-label="Legal and About links"
            className="flex flex-wrap items-center justify-center gap-4 font-semibold text-slate-700 dark:text-slate-300"
          >
            <Link
              href="/about"
              className="transition hover:text-[#8D153A] hover:underline dark:hover:text-amber-400"
            >
              About Us
            </Link>
            <span className="text-slate-400 dark:text-slate-600">•</span>
            <Link
              href="/privacy"
              className="transition hover:text-[#8D153A] hover:underline dark:hover:text-amber-400"
            >
              Privacy Policy
            </Link>
            <span className="text-slate-400 dark:text-slate-600">•</span>
            <Link
              href="/terms"
              className="transition hover:text-[#8D153A] hover:underline dark:hover:text-amber-400"
            >
              Terms of Service
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
