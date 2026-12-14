"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  ExternalLink,
  Newspaper,
  RefreshCw,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import type { Language } from "@/lib/types";
import type { NewsItem } from "@/app/api/news/route";

interface GovNewsSectionProps {
  language: Language;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    refresh: string;
    loading: string;
    aiBadge: string;
    readMore: string;
    categories: Record<"all" | NewsItem["category"], string>;
  }
> = {
  en: {
    title: "Live Sri Lankan Government News",
    subtitle:
      "Recent Gazette updates, Passport/NIC announcements, DMT, Examinations & .gov.lk circulars.",
    refresh: "Refresh Latest News",
    loading: "Fetching latest .gov.lk updates...",
    aiBadge: "AI Search Grounded",
    readMore: "Read Official Source",
    categories: {
      all: "All",
      identity: "Identity & Passport",
      transport: "Transport",
      education: "Education",
      notices: "Public Notices",
    },
  },
  si: {
    title: "සජීවී ශ්‍රී ලංකා රාජ්‍ය පුවත්",
    subtitle:
      "නවතම ගැසට් නිවේදන, විදේශ ගමන් බලපත්‍ර/NIC, DMT, විභාග සහ .gov.lk චක්‍රලේඛ.",
    refresh: "නවතම පුවත් යාවත්කාලීන කරන්න",
    loading: "නවතම රාජ්‍ය තොරතුරු ලබා ගනිමින්...",
    aiBadge: "AI සෙවුම් පදනම්",
    readMore: "නිල මූලාශ්‍රය බලන්න",
    categories: {
      all: "සියල්ල",
      identity: "හැඳුනුම්පත් සහ ගමන් බලපත්‍ර",
      transport: "ප්‍රවාහන",
      education: "අධ්‍යාපන",
      notices: "පොදු නිවේදන",
    },
  },
  ta: {
    title: "நேரடி இலங்கை அரச செய்திகள்",
    subtitle:
      "சமீபத்திய வர்த்தமானி அறிவிப்புகள், கடவுச்சீட்டு/NIC, DMT, பரீட்சைகள் & .gov.lk சுற்றறிக்கைகள்.",
    refresh: "புதிய செய்திகளைப் புதுப்பிக்கவும்",
    loading: "சமீபத்திய அரச அறிவிப்புகளைப் பெறுகிறது...",
    aiBadge: "AI தேடல் ஆதாரம்",
    readMore: "அதிகாரப்பூர்வ மூலத்தைப் படிக்க",
    categories: {
      all: "அனைத்தும்",
      identity: "அடையாள அட்டை & கடவுச்சீட்டு",
      transport: "போக்குவரத்து",
      education: "கல்வி",
      notices: "பொது அறிவிப்புகள்",
    },
  },
};

export function GovNewsSection({ language }: GovNewsSectionProps) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [grounded, setGrounded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<"all" | NewsItem["category"]>("all");
  const isOnline = useOnlineStatus();

  const t = COPY[language] || COPY.en;

  const fetchNews = async () => {
    if (!isOnline) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/news?lang=${language}&t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          items?: NewsItem[];
          grounded?: boolean;
        };
        setItems(data.items || []);
        setGrounded(Boolean(data.grounded));
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchNews();
    const interval = setInterval(() => {
      void fetchNews();
    }, 15 * 60 * 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, isOnline]);

  const filtered =
    category === "all" ? items : items.filter((i) => i.category === category);

  return (
    <section className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-civic-maroon/10 px-3 py-1 text-xs font-bold text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
              <Newspaper className="h-3.5 w-3.5" />
              {t.aiBadge}
            </span>
            {grounded && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <Sparkles className="h-3 w-3" />
                Live
              </span>
            )}
          </div>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            {t.title}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchNews()}
          disabled={!isOnline || loading}
          className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-civic-maroon px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-civic-maroonDark disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {t.refresh}
        </button>
      </div>

      {!isOnline && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-medium text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            {language === "si"
              ? "අන්තර්ජාල සම්බන්ධතාවය නොමැත — සජීවී පුවත් ලබාගැනීමට අන්තර්ජාලයට සම්බන්ධ වන්න."
              : language === "ta"
                ? "இணைய இணைப்பு இல்லை — நேரடி செய்திகளைப் பெற இணையத்துடன் இணைக்கவும்."
                : "No Internet Connection — Connect to the internet to fetch live government news."}
          </span>
        </div>
      )}

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {(
          ["all", "identity", "transport", "education", "notices"] as const
        ).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              category === cat
                ? "bg-civic-maroon text-white shadow-sm dark:bg-amber-500 dark:text-slate-950"
                : "border border-slate-200 bg-white text-slate-700 hover:border-civic-maroon/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            {t.categories[cat]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {t.loading}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {t.categories[item.category] || item.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {item.date}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.summary}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.source}
                </span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-civic-maroon hover:underline dark:text-amber-400"
                >
                  {t.readMore}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
