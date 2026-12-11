"use client";

import { useState } from "react";
import {
  ExternalLink,
  Globe,
  Info,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { Language, VerifiedSource } from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface PortalsViewProps {
  language: Language;
  sources: VerifiedSource[];
  disclaimer: string;
}

export function PortalsView({
  language,
  sources,
  disclaimer,
}: PortalsViewProps) {
  const t = UI_STRINGS[language];
  const [query, setQuery] = useState("");

  const filtered = sources.filter((src) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      src.name.en.toLowerCase().includes(q) ||
      src.name.si.toLowerCase().includes(q) ||
      src.name.ta.toLowerCase().includes(q) ||
      src.url.toLowerCase().includes(q) ||
      src.scope.en.toLowerCase().includes(q) ||
      src.scope.si.toLowerCase().includes(q) ||
      src.scope.ta.toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-full max-w-full space-y-4 pb-6 animate-fade-up overflow-x-hidden">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-civic-maroon/10 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-400 sm:h-11 sm:w-11">
            <Globe className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              {t.portalsTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
              {t.portalsSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative w-full">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            language === "si"
              ? "නිල .gov.lk වෙබ් අඩවියක් සොයන්න..."
              : language === "ta"
                ? "அதிகாரப்பூர்வ .gov.lk தளத்தைத் தேடுங்கள்..."
                : "Search official .gov.lk portals..."
          }
          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-civic-maroon focus:outline-none dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      {/* Portal Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {filtered.map((src) => {
          const cleanHost = (() => {
            try {
              return new URL(src.url).hostname.replace(/^www\./, "");
            } catch {
              return src.url.replace(/^https?:\/\//, "").split("/")[0];
            }
          })();

          return (
            <div
              key={src.id}
              className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-slate-700"
            >
              <div className="min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-[#00534E] dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <ShieldCheck className="h-3 w-3 shrink-0" />
                    <span className="truncate">{cleanHost}</span>
                  </span>
                </div>

                <h3 className="text-sm font-extrabold leading-snug text-slate-900 break-words dark:text-slate-100 sm:text-base">
                  {src.name[language] || src.name.en}
                </h3>

                <p className="text-xs leading-relaxed text-slate-600 break-words line-clamp-3 dark:text-slate-400">
                  {src.scope[language] || src.scope.en}
                </p>
              </div>

              <div className="mt-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#00534E] to-teal-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95 active:scale-95"
                >
                  <span className="truncate">
  {language === "si"
    ? "නිල වෙබ් අඩවියට පිවිසෙන්න"
    : language === "ta"
      ? "அதிகாரப்பூர்வ தளத்தைத் திறக்கவும்"
      : "Open Official Portal"}
</span>

                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Disclaimer Box */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p className="min-w-0 flex-1 break-words">{disclaimer}</p>
      </div>
    </div>
  );
}
