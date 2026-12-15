"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ExternalLink,
  Newspaper,
  RefreshCw,
  ShieldCheck,
  WifiOff,
  X,
} from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import type { Language } from "@/lib/types";
import type { DirectNewsItem, NewsCategory } from "@/app/api/news/route";

interface GovNewsSectionProps {
  language: Language;
}

interface StoredDirectNews {
  savedAt: number;
  en: DirectNewsItem[];
  si: DirectNewsItem[];
  ta: DirectNewsItem[];
}

const DIRECT_NEWS_STORAGE_KEY = "govguide_direct_newslk_v3";
const AUTO_REFRESH_INTERVAL_MS = 12 * 60 * 60 * 1000; // 12 hours

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    updateNow: string;
    loading: string;
    aiBadge: string;
    verifiedGov: string;
    readMore: string;
    visitArticleCta: string;
    loadMore: string;
    showingCount: string;
    close: string;
    emptyCategory: string;
    emptyFeed: string;
    visitPortalDirect: string;
    categories: Record<"all" | NewsCategory, string>;
  }
> = {
  en: {
    title: "Official Sri Lanka Government News (news.lk & .gov.lk)",
    subtitle:
      "Auto-updated every 12 hours from news.lk & official .gov.lk state portals. Tap any news card to view details or open the official page.",
    updateNow: "Update Now",
    loading: "Fetching latest official news from news.lk & .gov.lk...",
    aiBadge: "Official Feed — news.lk & .gov.lk",
    verifiedGov: "Verified State Portal",
    readMore: "Read details",
    visitArticleCta: "Open Official Page",
    loadMore: "Show More News",
    showingCount: "Showing",
    close: "Close",
    emptyCategory: "No news in this category right now. Check All News.",
    emptyFeed: "Could not load live feed right now. Open news.lk directly below:",
    visitPortalDirect: "Visit Official news.lk Portal",
    categories: {
      all: "All News",
      exams: "Exams & Education",
      jobs_gazette: "Jobs & Gazette",
      identity: "NIC & Passport",
      transport: "Transport",
      welfare_finance: "Welfare & Economy",
      notices: "State Notices",
    },
  },
  si: {
    title: "නිල රජයේ පුවත් සහ නිවේදන (sinhala.news.lk & .gov.lk)",
    subtitle:
      "රජයේ ප්‍රවෘත්ති දෙපාර්තමේන්තුව (sinhala.news.lk) සහ .gov.lk වෙබ් අඩවි වලින් පැය 12කට වරක් ස්වයංක්‍රීයව යාවත්කාලීන වේ.",
    updateNow: "දැන් යාවත්කාලීන කරන්න",
    loading: "sinhala.news.lk සහ .gov.lk වෙතින් නවතම පුවත් ලබා ගනිමින්...",
    aiBadge: "නිල පුවත් — sinhala.news.lk & .gov.lk",
    verifiedGov: "නිල රාජ්‍ය වෙබ් අඩවිය",
    readMore: "විස්තර කියවන්න",
    visitArticleCta: "නිල පිටුවට පිවිසෙන්න",
    loadMore: "තවත් පුවත් පෙන්වන්න",
    showingCount: "පෙන්වන ගණන",
    close: "වසන්න",
    emptyCategory: "මෙම අංශය සඳහා පුවත් දැනට නොමැත. 'සියල්ල' බලන්න.",
    emptyFeed: "දැනට පුවත් ලබාගැනීමට නොහැකි විය. පහත බොත්තමෙන් sinhala.news.lk වෙත පිවිසෙන්න:",
    visitPortalDirect: "sinhala.news.lk නිල වෙබ් අඩවියට පිවිසෙන්න",
    categories: {
      all: "සියල්ල",
      exams: "විභාග හා අධ්‍යාපන",
      jobs_gazette: "රැකියා හා ගැසට්",
      identity: "හැඳුනුම්පත් හා පාස්පෝට්",
      transport: "ප්‍රවාහන",
      welfare_finance: "සුබසාධන හා ආර්ථික",
      notices: "රාජ්‍ය නිවේදන",
    },
  },
  ta: {
    title: "அதிகாரப்பூர்வ அரசாங்க செய்திகள் (tamil.news.lk & .gov.lk)",
    subtitle:
      "அரசாங்க தகவல் திணைக்களம் (tamil.news.lk) மற்றும் .gov.lk தளங்களிலிருந்து 12 மணிநேரத்திற்கு ஒருமுறை தானாகப் புதுப்பிக்கப்படுகிறது.",
    updateNow: "இப்போது புதுப்பிக்கவும்",
    loading: "tamil.news.lk மற்றும் .gov.lk இலிருந்து செய்திகளைப் பெறுகிறது...",
    aiBadge: "நேரடி செய்திகள் — tamil.news.lk & .gov.lk",
    verifiedGov: "உத்தியோகபூர்வ அரசு தளம்",
    readMore: "விவரங்களைப் படிக்க",
    visitArticleCta: "அதிகாரப்பூர்வ பக்கத்திற்குச் செல்ல",
    loadMore: "மேலும் செய்திகளைக் காட்டு",
    showingCount: "காட்டப்படுபவை",
    close: "மூடு",
    emptyCategory: "இந்தப் பிரிவில் தற்போது செய்திகள் இல்லை.",
    emptyFeed: "தற்போது செய்திகளைப் பெற முடியவில்லை. கீழே உள்ள இணைப்பின் மூலம் நேரடியாகப் பார்க்கவும்:",
    visitPortalDirect: "tamil.news.lk இணையதளத்திற்குச் செல்ல",
    categories: {
      all: "அனைத்தும்",
      exams: "பரீட்சை & கல்வி",
      jobs_gazette: "வேலைவாய்ப்பு & வர்த்தமானி",
      identity: "அடையாள அட்டை & கடவுச்சீட்டு",
      transport: "போக்குவரத்து",
      welfare_finance: "நலன்புரி & பொருளாதாரம்",
      notices: "அரச அறிவிப்புகள்",
    },
  },
};

export function GovNewsSection({ language }: GovNewsSectionProps) {
  const [feeds, setFeeds] = useState<{
    en: DirectNewsItem[];
    si: DirectNewsItem[];
    ta: DirectNewsItem[];
  }>({ en: [], si: [], ta: [] });
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<"all" | NewsCategory>("all");
  const [visibleCount, setVisibleCount] = useState(6);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const isOnline = useOnlineStatus();

  const t = COPY[language] || COPY.en;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selectedNewsId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedNewsId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedNewsId]);

  const fetchDirectFeeds = async (silentBackground = false) => {
    if (!isOnline) {
      setLoading(false);
      return;
    }

    if (!silentBackground) {
      setLoading(true);
    }

    try {
      const res = await fetch(`/api/news?t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          en?: DirectNewsItem[];
          si?: DirectNewsItem[];
          ta?: DirectNewsItem[];
        };
        const nextFeeds = {
          en: Array.isArray(data.en) ? data.en : [],
          si: Array.isArray(data.si) ? data.si : [],
          ta: Array.isArray(data.ta) ? data.ta : [],
        };

        if (
          nextFeeds.en.length > 0 ||
          nextFeeds.si.length > 0 ||
          nextFeeds.ta.length > 0
        ) {
          setFeeds(nextFeeds);
          if (typeof window !== "undefined") {
            try {
              const payload: StoredDirectNews = {
                savedAt: Date.now(),
                ...nextFeeds,
              };
              localStorage.setItem(
                DIRECT_NEWS_STORAGE_KEY,
                JSON.stringify(payload)
              );
            } catch {
              // ignore storage quota
            }
          }
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let hasCached = false;
    let isStale = true;

    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(DIRECT_NEWS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as StoredDirectNews;
          if (
            parsed &&
            ((parsed.en && parsed.en.length > 0) ||
              (parsed.si && parsed.si.length > 0) ||
              (parsed.ta && parsed.ta.length > 0))
          ) {
            setFeeds({
              en: parsed.en || [],
              si: parsed.si || [],
              ta: parsed.ta || [],
            });
            setLoading(false);
            hasCached = true;
            isStale =
              Date.now() - (parsed.savedAt || 0) >= AUTO_REFRESH_INTERVAL_MS;
          }
        }
      } catch {
        // ignore parse error
      }
    }

    if (!hasCached) {
      void fetchDirectFeeds(false);
    } else if (isStale) {
      void fetchDirectFeeds(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline]);

  useEffect(() => {
    setVisibleCount(6);
  }, [category, language]);

  const activeList = useMemo(() => {
    const chosen = feeds[language];
    if (chosen && chosen.length > 0) return chosen;
    return feeds.en || [];
  }, [feeds, language]);

  const categoryCounts = useMemo(() => {
    const counts: Record<"all" | NewsCategory, number> = {
      all: activeList.length,
      exams: 0,
      jobs_gazette: 0,
      identity: 0,
      transport: 0,
      welfare_finance: 0,
      notices: 0,
    };
    for (const item of activeList) {
      if (counts[item.category] !== undefined) {
        counts[item.category] += 1;
      }
    }
    return counts;
  }, [activeList]);

  const filtered =
    category === "all"
      ? activeList
      : activeList.filter((i) => i.category === category);

  const displayedItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const selectedNews =
    activeList.find((i) => i.id === selectedNewsId) || null;

  const categoryKeys: Array<"all" | NewsCategory> = [
    "all",
    "exams",
    "jobs_gazette",
    "identity",
    "transport",
    "welfare_finance",
    "notices",
  ];

  const readerOverlay =
    selectedNews && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6 bg-stone-900/20 backdrop-blur-[2px]"
            onClick={() => setSelectedNewsId(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="flex max-h-[86dvh] sm:max-h-[85vh] w-full sm:max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-stone-200/90 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] dark:border-slate-700/80 dark:bg-[#131A2A]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-center pt-3 pb-1 sm:hidden">
                <span className="h-1.5 w-11 rounded-full bg-stone-300 dark:bg-slate-600" />
              </div>

              <div className="border-b border-stone-100 px-5 pt-3 pb-4 sm:px-7 sm:pt-6 sm:pb-5 dark:border-slate-800">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-rose-50 px-3 py-1 font-bold text-[#8D153A] dark:bg-amber-400/15 dark:text-amber-300">
                      {t.categories[selectedNews.category] ||
                        selectedNews.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {selectedNews.date}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedNewsId(null)}
                    aria-label={t.close}
                    className="rounded-full bg-stone-100 p-2 text-slate-600 transition hover:bg-stone-200 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="mt-3 text-base sm:text-xl font-extrabold leading-snug text-slate-900 dark:text-white">
                  {selectedNews.title}
                </h3>

                <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    {t.verifiedGov} — <strong>{selectedNews.source}</strong>
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5 space-y-5">
                <div className="space-y-3.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[15px]">
                  {(selectedNews.articleBody &&
                  selectedNews.articleBody.length > 0
                    ? selectedNews.articleBody
                    : [selectedNews.summary]
                  ).map((paragraph, index) => (
                    <p key={index} className="leading-7">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-stone-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {selectedNews.source} — Official Link
                  </p>
                  <a
                    href={selectedNews.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-bold text-[#8D153A] underline hover:text-[#B91C1C] dark:text-amber-300 sm:text-sm"
                  >
                    <span>{selectedNews.url}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-stone-100 bg-stone-50/70 px-5 py-3.5 sm:px-7 sm:py-4 dark:border-slate-800 dark:bg-slate-900/80">
                <button
                  type="button"
                  onClick={() => setSelectedNewsId(null)}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {t.close}
                </button>

                <a
                  href={selectedNews.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8D153A] to-[#B91C1C] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-95"
                >
                  {t.visitArticleCta}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-civic-maroon/10 px-3 py-1 text-xs font-bold text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
              <Newspaper className="h-3.5 w-3.5" />
              {t.aiBadge}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck className="h-3 w-3" />
              {t.verifiedGov}
            </span>
          </div>
          <h2 className="mt-2 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            {t.title}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchDirectFeeds(false)}
          disabled={!isOnline || loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8D153A] to-[#B91C1C] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {t.updateNow}
        </button>
      </div>

      {!isOnline && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-medium text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            {language === "si"
              ? "අන්තර්ජාල සම්බන්ධතාවය නොමැත — ගබඩා කර ඇති පුවත් පෙන්වයි."
              : language === "ta"
                ? "இணைய இணைப்பு இல்லை — சேமிக்கப்பட்ட செய்திகள் காட்டப்படுகின்றன."
                : "Offline Mode — Showing saved official news from news.lk."}
          </span>
        </div>
      )}

      <div className="relative flex items-center gap-1.5 rounded-2xl border border-stone-200/80 bg-white p-2 shadow-xs dark:border-slate-800 dark:bg-[#0F172A]">
        <button
          type="button"
          aria-label="Scroll categories left"
          onClick={() => {
            const el = document.getElementById("gov-news-cat-bar");
            el?.scrollBy({ left: -220, behavior: "smooth" });
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-slate-600 transition hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          ‹
        </button>

        <div
          id="gov-news-cat-bar"
          className="flex flex-1 flex-nowrap items-center gap-2 overflow-x-auto scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {categoryKeys.map((cat) => {
            const active = category === cat;
            const count = categoryCounts[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#8D153A] to-[#B91C1C] text-white shadow-sm dark:from-amber-500 dark:to-amber-600 dark:text-slate-950"
                    : "bg-stone-100 text-slate-700 hover:bg-stone-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                <span>{t.categories[cat]}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active
                      ? "bg-white/25 text-white dark:bg-slate-950/20 dark:text-slate-950"
                      : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label="Scroll categories right"
          onClick={() => {
            const el = document.getElementById("gov-news-cat-bar");
            el?.scrollBy({ left: 220, behavior: "smooth" });
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-slate-600 transition hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          ›
        </button>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {t.loading}
        </div>
      ) : activeList.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t.emptyFeed}
          </p>
          <a
            href="https://news.lk"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8D153A] to-[#B91C1C] px-4 py-2 text-xs font-bold text-white shadow-sm"
          >
            {t.visitPortalDirect}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {t.emptyCategory}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {displayedItems.map((item) => {
              const isSelected = selectedNewsId === item.id;
              return (
                <article
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedNewsId(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedNewsId(item.id);
                    }
                  }}
                  className={`group cursor-pointer flex flex-col justify-between rounded-2xl border bg-white p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 dark:bg-[#131A2A] ${
                    isSelected
                      ? "border-[#8D153A] ring-2 ring-[#8D153A]/20 shadow-md dark:border-amber-400 dark:ring-amber-400/20"
                      : "border-stone-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] hover:border-[#8D153A]/40 dark:border-slate-800/90 dark:shadow-none dark:hover:border-amber-400/40"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-civic-maroon dark:bg-slate-800 dark:text-amber-300">
                        {t.categories[item.category] || item.category}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {item.date}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 transition group-hover:text-[#8D153A] dark:text-white dark:group-hover:text-amber-300">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {item.source}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8D153A] transition-transform group-hover:translate-x-0.5 dark:text-amber-300">
                      {t.readMore}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-center gap-2.5 pt-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.showingCount} {displayedItems.length} / {filtered.length}
            </p>
            {hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8D153A] to-[#B91C1C] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-95 dark:from-amber-500 dark:to-amber-600 dark:text-slate-950"
              >
                <ChevronDown className="h-4 w-4" />
                {t.loadMore} ({filtered.length - displayedItems.length}+)
              </button>
            )}
          </div>
        </>
      )}

      {readerOverlay}
    </section>
  );
}
