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

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    refresh: string;
    loading: string;
    aiBadge: string;
    verifiedGov: string;
    readMoreDetail: string;
    visitSource: string;
    visitArticleCta: string;
    loadMore: string;
    showingCount: string;
    keyTakeaways: string;
    close: string;
    emptyCategory: string;
    categories: Record<"all" | NewsCategory, string>;
  }
> = {
  en: {
    title: "Official Government Notices & Updates",
    subtitle:
      "Verified announcements strictly from .gov.lk, doenets.lk, news.lk & official state portals with direct links to each notice.",
    refresh: "Refresh Official Feed",
    loading: "Fetching verified .gov.lk notices & deep article links...",
    aiBadge: "Verified .gov.lk Feed",
    verifiedGov: "Official State Source",
    readMoreDetail: "Read Full Notice",
    visitSource: "Open Official Notice",
    visitArticleCta: "Read Full Official Article on Gov Portal →",
    loadMore: "Show More Official Notices",
    showingCount: "Showing",
    keyTakeaways: "Key Instructions, Deadlines & Action Steps",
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
    title: "නිල රාජ්‍ය නිවේදන සහ යාවත්කාලීන කිරීම්",
    subtitle:
      ".gov.lk, doenets.lk, news.lk සහ නිල රාජ්‍ය වෙබ් අඩවිවල අදාළ නිවේදන පිටුවටම සෘජුවම පිවිසිය හැකි තහවුරු කළ පුවත්.",
    refresh: "නවතම නිවේදන යාවත්කාලීන කරන්න",
    loading: "තහවුරු කළ .gov.lk නිල නිවේදන සහ සෘජු සබැඳි ලබා ගනිමින්...",
    aiBadge: "තහවුරු කළ .gov.lk පුවත්",
    verifiedGov: "නිල රාජ්‍ය මූලාශ්‍රය",
    readMoreDetail: "සම්පූර්ණ විස්තරය කියවන්න",
    visitSource: "නිල නිවේදනය බලන්න",
    visitArticleCta: "වැඩි විස්තර සඳහා නිල ලිපියට පිවිසෙන්න →",
    loadMore: "තවත් නිවේදන පෙන්වන්න (Show More)",
    showingCount: "පෙන්වන ගණන",
    keyTakeaways: "වැදගත් උපදෙස්, අවසන් දින සහ පියවර",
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
    title: "அதிகாரப்பூர்வ அரசாங்க அறிவிப்புகள்",
    subtitle:
      ".gov.lk, doenets.lk, news.lk மற்றும் அதிகாரப்பூர்வ அரச தளங்களின் நேரடி அறிவிப்பு இணைப்புகள்.",
    refresh: "அதிகாரப்பூர்வ செய்திகளைப் புதுப்பிக்கவும்",
    loading: "சரிபார்க்கப்பட்ட .gov.lk அறிவிப்புகளைப் பெறுகிறது...",
    aiBadge: "சரிபார்க்கப்பட்ட .gov.lk செய்திகள்",
    verifiedGov: "அதிகாரப்பூர்வ அரச மூலம்",
    readMoreDetail: "முழு விவரங்களைப் படிக்க",
    visitSource: "அதிகாரப்பூர்வ அறிவிப்பைப் பார்க்க",
    visitArticleCta: "மேலும் விவரங்களுக்கு அதிகாரப்பூர்வ கட்டுரைக்குச் செல்லவும் →",
    loadMore: "மேலும் அறிவிப்புகளைக் காட்டு (Show More)",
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
        };
        setItems(data.items || []);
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
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck className="h-3 w-3" />
              {t.verifiedGov}
            </span>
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
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-civic-maroon dark:bg-slate-800 dark:text-amber-300">
                      {t.categories[item.category] || item.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.date}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {item.source}
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedNews(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-civic-maroon px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-civic-maroonDark active:scale-95 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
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

          {/* Bottom Show More Button */}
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

      {/* Clean Light-Backdrop Editorial News Reader Modal */}
      {selectedNews && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/20 p-4 backdrop-blur-[3px] animate-fade-in"
          onClick={() => setSelectedNews(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-[0_24px_60px_-12px_rgba(15,23,42,0.28)] dark:border-slate-700 dark:bg-[#0F172A]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Civic Maroon Official Banner Header */}
            <div className="relative bg-gradient-to-r from-[#8D153A] via-[#7A1131] to-[#5E0D25] px-6 py-5 text-white">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-white/15 px-3 py-1 font-bold text-amber-200">
                    {t.categories[selectedNews.category] || selectedNews.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-rose-100">
                    <Calendar className="h-3.5 w-3.5" />
                    {selectedNews.date}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedNews(null)}
                  aria-label={t.close}
                  className="rounded-full bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <h3 className="mt-3 text-lg font-extrabold leading-snug text-white sm:text-xl">
                {selectedNews.title}
              </h3>

              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-black/20 px-2.5 py-1 text-xs font-medium text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                <span>
                  {t.verifiedGov}: <strong>{selectedNews.source}</strong>
                </span>
              </div>
            </div>

            {/* Scrollable Article Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 bg-white dark:bg-[#0F172A]">
              {/* Full News Paragraphs */}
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

              {/* Direct Deep Link Banner inside Article */}
              <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/50 dark:bg-teal-950/30">
                <p className="text-[11px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                  {t.verifiedGov} — Direct Page Link
                </p>
                <a
                  href={selectedNews.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 break-all text-xs font-bold text-[#8D153A] underline hover:text-[#B91C1C] dark:text-amber-300 sm:text-sm"
                >
                  <span>{selectedNews.url}</span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </a>
              </div>

              {/* Actionable Key Points Box */}
              {selectedNews.keyPoints && selectedNews.keyPoints.length > 0 && (
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 dark:border-amber-500/20 dark:bg-amber-950/20">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#8D153A] dark:text-amber-400">
                    {t.keyTakeaways}
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {selectedNews.keyPoints.map((pt, idx) => (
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
              )}
            </div>

            {/* Sticky Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-stone-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {t.close}
              </button>

              <a
                href={selectedNews.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8D153A] to-[#B91C1C] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
              >
                {t.visitArticleCta}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
