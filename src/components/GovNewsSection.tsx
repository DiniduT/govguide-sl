"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Newspaper,
  RefreshCw,
  Sparkles,
  WifiOff,
  X,
} from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import type { Language } from "@/lib/types";
import type { NewsCategory, NewsItem } from "@/app/api/news/route";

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
    readMoreDetail: string;
    visitSource: string;
    loadMore: string;
    showingCount: string;
    keyTakeaways: string;
    close: string;
    emptyCategory: string;
    categories: Record<"all" | NewsCategory, string>;
  }
> = {
  en: {
    title: "Official Citizen Notices & Updates (Last 30 Days)",
    subtitle:
      "Exam results, Government job interviews, Gazettes, Passport/NIC, DMT, Welfare & Weather alerts.",
    refresh: "Refresh Latest Updates",
    loading: "Fetching last 30 days of official notices...",
    aiBadge: "30-Day Official Feed",
    readMoreDetail: "Read More Details",
    visitSource: "Open Official Source",
    loadMore: "Load More Updates",
    showingCount: "Showing",
    keyTakeaways: "Key Instructions & Action Steps",
    close: "Close",
    emptyCategory: "No recent updates in this category right now. Check All updates.",
    categories: {
      all: "All Updates",
      exams: "Exam Results & Dates",
      jobs_gazette: "Gov Jobs, Interviews & Gazette",
      identity: "NIC, Passport & Civil",
      transport: "Transport & DMT",
      welfare_finance: "Welfare, EPF & Tax",
      notices: "Holidays & Weather Alerts",
    },
  },
  si: {
    title: "නිල පුරවැසි නිවේදන සහ යාවත්කාලීන කිරීම් (පසුගිය දින 30)",
    subtitle:
      "විභාග ප්‍රතිඵල, රජයේ සම්මුඛ පරීක්ෂණ, ගැසට් නිවේදන, පාස්පෝට්/NIC, DMT, සුබසාධන සහ කාලගුණ නිවේදන.",
    refresh: "නවතම නිවේදන යාවත්කාලීන කරන්න",
    loading: "පසුගිය දින 30 නවතම රාජ්‍ය නිවේදන ලබා ගනිමින්...",
    aiBadge: "දින 30 නිල පුවත්",
    readMoreDetail: "වැඩි විස්තර කියවන්න",
    visitSource: "නිල මූලාශ්‍රයට පිවිසෙන්න",
    loadMore: "තවත් නිවේදන පෙන්වන්න",
    showingCount: "පෙන්වන ගණන",
    keyTakeaways: "වැදගත් උපදෙස් සහ පියවර",
    close: "වසන්න",
    emptyCategory: "මෙම අංශය සඳහා නවතම නිවේදන දැනට නොමැත. 'සියල්ල' බලන්න.",
    categories: {
      all: "සියල්ල",
      exams: "විභාග ප්‍රතිඵල සහ කාලසටහන්",
      jobs_gazette: "රජයේ රැකියා, සම්මුඛ පරීක්ෂණ සහ ගැසට්",
      identity: "හැඳුනුම්පත් සහ ගමන් බලපත්‍ර",
      transport: "ප්‍රවාහන සහ DMT",
      welfare_finance: "සුබසාධන, EPF සහ බදු",
      notices: "නිවාඩු සහ කාලගුණ නිවේදන",
    },
  },
  ta: {
    title: "அதிகாரப்பூர்வ குடிமக்கள் அறிவிப்புகள் (கடந்த 30 நாட்கள்)",
    subtitle:
      "பரீட்சை முடிவுகள், அரச நேர்முகத் தேர்வுகள், வர்த்தமானி, கடவுச்சீட்டு/NIC, DMT & காலநிலை அறிவிப்புகள்.",
    refresh: "புதிய அறிவிப்புகளைப் புதுப்பிக்கவும்",
    loading: "கடந்த 30 நாட்களின் அரச அறிவிப்புகளைப் பெறுகிறது...",
    aiBadge: "30-நாள் அதிகாரப்பூர்வ செய்திகள்",
    readMoreDetail: "மேலும் விவரங்களைப் படிக்க",
    visitSource: "அதிகாரப்பூர்வ மூலத்திற்குச் செல்ல",
    loadMore: "மேலும் அறிவிப்புகளைக் காட்டு",
    showingCount: "காட்டப்படுபவை",
    keyTakeaways: "முக்கிய அறிவுறுத்தல்கள் & படிகள்",
    close: "மூடு",
    emptyCategory: "இந்தப் பிரிவில் தற்போது புதிய அறிவிப்புகள் இல்லை.",
    categories: {
      all: "அனைத்தும்",
      exams: "பரீட்சை முடிவுகள் & திகதிகள்",
      jobs_gazette: "அரச வேலைகள், நேர்முகத் தேர்வு & வர்த்தமானி",
      identity: "அடையாள அட்டை & கடவுச்சீட்டு",
      transport: "போக்குவரத்து & DMT",
      welfare_finance: "நலன்புரி, EPF & வரி",
      notices: "விடுமுறை & காலநிலை அறிவிப்புகள்",
    },
  },
};

export function GovNewsSection({ language }: GovNewsSectionProps) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [grounded, setGrounded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<"all" | NewsCategory>("all");
  const [visibleCount, setVisibleCount] = useState(6);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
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

  useEffect(() => {
    setVisibleCount(6);
  }, [category, language]);

  const filtered =
    category === "all" ? items : items.filter((i) => i.category === category);

  const displayedItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const categoryKeys: Array<"all" | NewsCategory> = [
    "all",
    "exams",
    "jobs_gazette",
    "identity",
    "transport",
    "welfare_finance",
    "notices",
  ];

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

      {/* Citizen Notice Category Filters */}
      <div className="flex flex-wrap gap-2">
        {categoryKeys.map((cat) => (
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
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {t.emptyCategory}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {displayedItems.map((item) => (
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

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {item.source}
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedNews(item)}
                      className="inline-flex items-center gap-1 rounded-xl bg-civic-maroon/10 px-3 py-1.5 text-xs font-bold text-civic-maroon transition hover:bg-civic-maroon hover:text-white dark:bg-amber-400/15 dark:text-amber-300 dark:hover:bg-amber-400 dark:hover:text-slate-950"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      {t.readMoreDetail}
                    </button>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-teal-800 hover:underline dark:text-teal-300"
                    >
                      {t.visitSource}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Bottom Load More Button */}
          <div className="flex flex-col items-center justify-center gap-2 pt-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.showingCount} {displayedItems.length} / {filtered.length}
            </p>
            {hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="inline-flex items-center gap-2 rounded-2xl border border-civic-maroon/30 bg-white px-6 py-2.5 text-xs font-bold text-civic-maroon shadow-xs transition hover:bg-civic-maroon hover:text-white active:scale-95 dark:border-amber-400/40 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-amber-400 dark:hover:text-slate-950"
              >
                <ChevronDown className="h-4 w-4" />
                {t.loadMore} ({filtered.length - displayedItems.length}+)
              </button>
            )}
          </div>
        </>
      )}

      {/* Detailed News Modal */}
      {selectedNews && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedNews(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0F172A]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-civic-maroon/10 px-3 py-1 font-bold text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
                  {t.categories[selectedNews.category] || selectedNews.category}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  {selectedNews.date}
                </span>
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  • {selectedNews.source}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                aria-label={t.close}
                className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h3 className="mt-4 text-lg font-extrabold leading-snug text-slate-900 dark:text-white sm:text-xl">
              {selectedNews.title}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {selectedNews.details || selectedNews.summary}
            </p>

            {selectedNews.keyPoints && selectedNews.keyPoints.length > 0 && (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/70">
                <h4 className="text-xs font-bold uppercase tracking-wider text-civic-maroon dark:text-amber-400">
                  {t.keyTakeaways}
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {selectedNews.keyPoints.map((pt, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {t.close}
              </button>
              <a
                href={selectedNews.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-civic-maroon px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-civic-maroonDark"
              >
                {t.visitSource}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
