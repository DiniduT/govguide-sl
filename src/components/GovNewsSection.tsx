"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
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
import type { NewsCategory, NewsItem } from "@/app/api/news/route";

interface GovNewsSectionProps {
  language: Language;
}

interface TranslatedNewsPayload {
  id?: string;
  title: string;
  summary: string;
  articleBody: string[];
  keyPoints: string[];
}

const NEWS_ITEMS_STORAGE_KEY = "govguide_news_items_v8";
const NEWS_TR_STORAGE_KEY = "govguide_news_tr_v8";

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    refresh: string;
    loading: string;
    aiBadge: string;
    verifiedGov: string;
    readMore: string;
    visitArticleCta: string;
    loadMore: string;
    showingCount: string;
    keyTakeaways: string;
    close: string;
    translating: string;
    emptyCategory: string;
    defaultBullets: string[];
    categories: Record<"all" | NewsCategory, string>;
  }
> = {
  en: {
    title: "Official Government Notices & Updates",
    subtitle:
      "Verified announcements strictly from .gov.lk, doenets.lk, news.lk & official state portals. Tap any card to read full details.",
    refresh: "Refresh Feed",
    loading: "Fetching verified .gov.lk notices...",
    aiBadge: "Verified .gov.lk Feed",
    verifiedGov: "Official State Source",
    readMore: "Read full notice",
    visitArticleCta: "Open Official Page",
    loadMore: "Show More Official Notices",
    showingCount: "Showing",
    keyTakeaways: "Key Instructions & Action Steps",
    close: "Close",
    translating: "Translating...",
    emptyCategory: "No recent updates in this category right now. Check All Updates.",
    defaultBullets: [
      "Verify circular numbers, deadlines, and official documents on the linked .gov.lk portal.",
      "For general assistance or confirmation, contact the Government Information Center on 1919.",
    ],
    categories: {
      all: "All Updates",
      exams: "Exams & Results",
      jobs_gazette: "Gov Jobs & Gazette",
      identity: "NIC & Passport",
      transport: "Transport & DMT",
      welfare_finance: "Welfare & EPF",
      notices: "Public Notices",
    },
  },
  si: {
    title: "නිල රාජ්‍ය නිවේදන සහ යාවත්කාලීන කිරීම්",
    subtitle:
      ".gov.lk, doenets.lk, news.lk සහ නිල රාජ්‍ය වෙබ් අඩවි වලින් පමණක් තහවුරු කළ පුවත්. සම්පූර්ණ විස්තරය කියවීමට පුවත මත click කරන්න.",
    refresh: "යාවත්කාලීන කරන්න",
    loading: "තහවුරු කළ .gov.lk නිල නිවේදන ලබා ගනිමින්...",
    aiBadge: "තහවුරු කළ .gov.lk පුවත්",
    verifiedGov: "නිල රාජ්‍ය මූලාශ්‍රය",
    readMore: "සම්පූර්ණයෙන් කියවන්න",
    visitArticleCta: "නිල පිටුවට පිවිසෙන්න",
    loadMore: "තවත් නිවේදන පෙන්වන්න",
    showingCount: "පෙන්වන ගණන",
    keyTakeaways: "වැදගත් උපදෙස් සහ පියවර",
    close: "වසන්න",
    translating: "සිංහලට පරිවර්තනය කරමින්...",
    emptyCategory: "මෙම අංශය සඳහා නවතම නිවේදන දැනට නොමැත. 'සියල්ල' බලන්න.",
    defaultBullets: [
      "අදාළ නිල .gov.lk වෙබ් පිටුවට පිවිස චක්‍රලේඛ අංක, අවසන් දින සහ ලේඛන තහවුරු කරගන්න.",
      "වැඩිදුර තොරතුරු සඳහා රාජ්‍ය තොරතුරු කේන්ද්‍රය (1919) අමතන්න.",
    ],
    categories: {
      all: "සියල්ල",
      exams: "විභාග හා ප්‍රතිඵල",
      jobs_gazette: "රජයේ රැකියා හා ගැසට්",
      identity: "හැඳුනුම්පත් හා පාස්පෝට්",
      transport: "ප්‍රවාහන හා DMT",
      welfare_finance: "සුබසාධන හා EPF",
      notices: "පොදු නිවේදන",
    },
  },
  ta: {
    title: "அதிகாரப்பூர்வ அரசாங்க அறிவிப்புகள்",
    subtitle:
      ".gov.lk, doenets.lk, news.lk மற்றும் அதிகாரப்பூர்வ அரசு தளங்களிலிருந்து பெறப்பட்ட செய்திகள். முழு விவரங்களைப் படிக்க அட்டையை கிளிக் செய்யவும்.",
    refresh: "புதுப்பிக்கவும்",
    loading: "சரிபார்க்கப்பட்ட .gov.lk அறிவிப்புகளைப் பெறுகிறது...",
    aiBadge: "சரிபார்க்கப்பட்ட .gov.lk செய்திகள்",
    verifiedGov: "அதிகாரப்பூர்வ அரசு மூலம்",
    readMore: "முழுமையாகப் படிக்க",
    visitArticleCta: "அதிகாரப்பூர்வ பக்கத்திற்குச் செல்ல",
    loadMore: "மேலும் அறிவிப்புகளைக் காட்டு",
    showingCount: "காட்டப்படுபவை",
    keyTakeaways: "முக்கிய அறிவுறுத்தல்கள் & படிகள்",
    close: "மூடு",
    translating: "தமிழில் மொழிபெயர்க்கப்படுகிறது...",
    emptyCategory: "இந்தப் பிரிவில் தற்போது புதிய அறிவிப்புகள் இல்லை.",
    defaultBullets: [
      "அதிகாரப்பூர்வ .gov.lk பக்கத்தில் சுற்றறிக்கை எண்கள் மற்றும் இறுதித் திகதிகளைச் சரிபார்க்கவும்.",
      "மேலதிக தகவல்களுக்கு அரசாங்க தகவல் நிலையத்தை (1919) தொடர்பு கொள்ளவும்.",
    ],
    categories: {
      all: "அனைத்தும்",
      exams: "பரீட்சை முடிவுகள்",
      jobs_gazette: "அரச வேலைகள் & வர்த்தமானி",
      identity: "அடையாள அட்டை & கடவுச்சீட்டு",
      transport: "போக்குவரத்து & DMT",
      welfare_finance: "நலன்புரி & EPF",
      notices: "பொது அறிவிப்புகள்",
    },
  },
};

function sanitizeNoticeText(raw: string): string {
  if (!raw) return "";
  const cleaned = raw
    .replace(/HOME\s+ABOUT\s+US[\s\S]*?(?:Menu|NOTICES|SERVICES|Gazette Papers|CONTACT US)/gi, " ")
    .replace(/English\s+සිංහල\s+தமிழ்/g, " ")
    .replace(/Skip to main content|Toggle navigation|Search here\.\.\.|Read More\s*»?/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned;
}

export function GovNewsSection({ language }: GovNewsSectionProps) {
  const [baseItems, setBaseItems] = useState<NewsItem[]>([]);
  const [translatedCache, setTranslatedCache] = useState<
    Record<string, TranslatedNewsPayload>
  >({});
  const inFlightRef = useRef<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);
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

  const fetchNews = async (forceRefresh = false) => {
    if (!forceRefresh && typeof window !== "undefined") {
      try {
        const savedItemsRaw = localStorage.getItem(NEWS_ITEMS_STORAGE_KEY);
        const savedTrRaw = localStorage.getItem(NEWS_TR_STORAGE_KEY);
        if (savedTrRaw) {
          const parsedTr = JSON.parse(savedTrRaw) as Record<string, TranslatedNewsPayload>;
          if (parsedTr && typeof parsedTr === "object") {
            setTranslatedCache(parsedTr);
          }
        }
        if (savedItemsRaw) {
          const parsedItems = JSON.parse(savedItemsRaw) as NewsItem[];
          if (Array.isArray(parsedItems) && parsedItems.length > 0) {
            setBaseItems(parsedItems);
            setLoading(false);
            return;
          }
        }
      } catch {
        // ignore storage error
      }
    }

    if (!isOnline) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/news?t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { items?: NewsItem[] };
        const cleanItems = (data.items || []).map((item) => {
          const summary = sanitizeNoticeText(item.summary) || item.title;
          const bodyParts = (item.articleBody || [])
            .map((p) => sanitizeNoticeText(p))
            .filter((p) => p.length > 15 && !p.includes("Overview Vision"));
          return {
            ...item,
            summary,
            articleBody: bodyParts.length > 0 ? bodyParts : [summary],
          };
        });
        setBaseItems(cleanItems);
        if (typeof window !== "undefined" && cleanItems.length > 0) {
          try {
            localStorage.setItem(NEWS_ITEMS_STORAGE_KEY, JSON.stringify(cleanItems));
          } catch {
            // ignore quota errors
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
    void fetchNews(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setVisibleCount(6);
  }, [category]);

  useEffect(() => {
    if (language === "en" || !isOnline || baseItems.length === 0) {
      setIsTranslating(false);
      return;
    }

    let cancelled = false;

    const translateBatch = async () => {
      const currentlyFiltered =
        category === "all"
          ? baseItems
          : baseItems.filter((i) => i.category === category);
      const visibleSlice = currentlyFiltered.slice(0, visibleCount);
      const selectedItem = baseItems.find((i) => i.id === selectedNewsId);

      const priorityMap = new Map<string, NewsItem>();
      if (selectedItem) priorityMap.set(selectedItem.id, selectedItem);
      for (const item of visibleSlice) priorityMap.set(item.id, item);

      const pending = Array.from(priorityMap.values()).filter((item) => {
        const key = `${item.id}:${language}`;
        return !translatedCache[key] && !inFlightRef.current.has(key);
      });

      if (pending.length === 0) {
        setIsTranslating(false);
        return;
      }

      setIsTranslating(true);
      const batch = pending.slice(0, 6);
      for (const item of batch) {
        inFlightRef.current.add(`${item.id}:${language}`);
      }

      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetLanguage: language,
            newsItems: batch.map((item) => ({
              id: item.id,
              title: item.title,
              summary: item.summary,
              articleBody: item.articleBody,
              keyPoints: item.keyPoints,
            })),
          }),
        });

        if (res.ok && !cancelled) {
          const data = (await res.json()) as {
            translatedItems?: TranslatedNewsPayload[];
          };
          const list = data.translatedItems || [];
          if (list.length > 0) {
            setTranslatedCache((prev) => {
              const updated = { ...prev };
              for (const tr of list) {
                if (tr.id && tr.title) {
                  updated[`${tr.id}:${language}`] = tr;
                }
              }
              if (typeof window !== "undefined") {
                try {
                  localStorage.setItem(NEWS_TR_STORAGE_KEY, JSON.stringify(updated));
                } catch {
                  // ignore
                }
              }
              return updated;
            });
          }
        }
      } catch {
        // allow retry
      } finally {
        for (const item of batch) {
          inFlightRef.current.delete(`${item.id}:${language}`);
        }
        if (!cancelled) {
          setIsTranslating(false);
        }
      }
    };

    void translateBatch();

    return () => {
      cancelled = true;
    };
  }, [language, baseItems, category, visibleCount, selectedNewsId, isOnline, translatedCache]);

  const resolvedItems: NewsItem[] = useMemo(
    () =>
      baseItems.map((item) => {
        if (language === "en") return item;
        const cached = translatedCache[`${item.id}:${language}`];
        if (!cached) return item;
        return {
          ...item,
          title: cached.title,
          summary: cached.summary,
          articleBody: cached.articleBody,
          keyPoints: cached.keyPoints,
        };
      }),
    [baseItems, language, translatedCache]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<"all" | NewsCategory, number> = {
      all: resolvedItems.length,
      exams: 0,
      jobs_gazette: 0,
      identity: 0,
      transport: 0,
      welfare_finance: 0,
      notices: 0,
    };
    for (const item of resolvedItems) {
      if (counts[item.category] !== undefined) {
        counts[item.category] += 1;
      }
    }
    return counts;
  }, [resolvedItems]);

  const filtered =
    category === "all"
      ? resolvedItems
      : resolvedItems.filter((i) => i.category === category);

  const displayedItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const selectedNews =
    resolvedItems.find((i) => i.id === selectedNewsId) || null;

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
              {/* Mobile Drag Handle */}
              <div className="flex justify-center pt-3 pb-1 sm:hidden">
                <span className="h-1.5 w-11 rounded-full bg-stone-300 dark:bg-slate-600" />
              </div>

              {/* Clean Header */}
              <div className="border-b border-stone-100 px-5 pt-3 pb-4 sm:px-7 sm:pt-6 sm:pb-5 dark:border-slate-800">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-rose-50 px-3 py-1 font-bold text-[#8D153A] dark:bg-amber-400/15 dark:text-amber-300">
                      {t.categories[selectedNews.category] || selectedNews.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {selectedNews.date}
                    </span>
                    {isTranslating && language !== "en" && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        {t.translating}
                      </span>
                    )}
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
                    {t.verifiedGov}: <strong>{selectedNews.source}</strong>
                  </span>
                </div>
              </div>

              {/* Scrollable Article Content */}
              <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5 space-y-5">
                <div className="space-y-3.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[15px]">
                  {(selectedNews.articleBody && selectedNews.articleBody.length > 0
                    ? selectedNews.articleBody
                    : [selectedNews.summary]
                  ).map((paragraph, index) => (
                    <p key={index} className="leading-7">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="rounded-2xl border border-amber-200/70 bg-amber-50/50 p-4 dark:border-amber-500/20 dark:bg-amber-950/20">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#8D153A] dark:text-amber-400">
                    {t.keyTakeaways}
                  </h4>
                  <ul className="mt-2.5 space-y-2">
                    {(selectedNews.keyPoints && selectedNews.keyPoints.length > 0
                      ? selectedNews.keyPoints
                      : t.defaultBullets
                    ).map((pt, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200 sm:text-sm"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Direct Official Source Card */}
                <div className="rounded-2xl border border-stone-200/80 bg-stone-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.verifiedGov} — Direct Link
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

              {/* Clean Footer */}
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
      {/* Header Banner */}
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
            {isTranslating && language !== "en" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                {t.translating}
              </span>
            )}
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
          onClick={() => void fetchNews(true)}
          disabled={!isOnline || loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-civic-maroon px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-civic-maroonDark disabled:cursor-not-allowed disabled:opacity-50"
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
              ? "අන්තර්ජාල සම්බන්ධතාවය නොමැත — කලින් සුරැකි පුවත් පෙන්වයි."
              : language === "ta"
                ? "இணைய இணைப்பு இல்லை — சேமிக்கப்பட்ட செய்திகள் காட்டப்படுகின்றன."
                : "Offline Mode — Showing previously saved official government notices."}
          </span>
        </div>
      )}

      {/* Single-Line Category Bar with Left/Right Scroll Controls */}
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

      {/* News Grid */}
      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {t.loading}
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
