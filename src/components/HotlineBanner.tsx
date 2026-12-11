"use client";

import { useEffect, useState } from "react";
import { Info, PhoneCall, X, ExternalLink, Building2 } from "lucide-react";
import type { Language, OfficeTip } from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";
import DownloadAppButton from "@/components/DownloadAppButton";

interface HotlineBannerProps {
  language: Language;
  officeTips: OfficeTip[];
}

export function HotlineBanner({ language, officeTips }: HotlineBannerProps) {
  const [tipsOpen, setTipsOpen] = useState(false);
  const [isInstalledApp, setIsInstalledApp] = useState(false);
  const t = UI_STRINGS[language];

  useEffect(() => {
    try {
      const cap = (
        window as unknown as {
          Capacitor?: { isNativePlatform?: () => boolean };
        }
      ).Capacitor;
      const isNative = Boolean(cap?.isNativePlatform?.());
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
      if (isNative || isStandalone) {
        setIsInstalledApp(true);
      }
    } catch {}
  }, []);

  return (
    <>
      <div className="h-[2px] w-full bg-gradient-to-r from-[#8D153A] via-[#D97706] to-[#059669]" aria-hidden="true" />
      <div className="bg-gradient-to-r from-[#FFF9F0] via-[#FFFDF9] to-[#FFF9F0] backdrop-blur-sm border-b border-stone-200/80 text-zinc-800 dark:from-[#0B0F19] dark:via-[#111827] dark:to-[#0B0F19] dark:border-slate-800 dark:text-zinc-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span>{t.hotlineBadge}</span>
          </div>

          <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
            <a
              href="tel:1919"
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-civic-maroon px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-civic-maroonDark hover:shadow active:scale-95"
            >
              <PhoneCall className="h-3 w-3 shrink-0" />
              <span>{t.call1919}</span>
            </a>

            <button
              type="button"
              onClick={() => setTipsOpen(true)}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border border-amber-300 bg-white/90 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-amber-900 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              <Info className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
              <span>{t.officeTipsBtn}</span>
            </button>

            {!isInstalledApp && (
              <div className="shrink-0 whitespace-nowrap">
                <DownloadAppButton />
              </div>
            )}
          </div>
        </div>
      </div>

      {tipsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] p-0 sm:items-center sm:p-4 animate-fade-in"
          onClick={() => setTipsOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white shadow-2xl overflow-hidden animate-sheet-up dark:border dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 bg-gradient-to-r from-amber-50 to-orange-50/70 px-5 py-4 dark:border-slate-800 dark:from-slate-900 dark:to-slate-800/80">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-xl bg-amber-100 p-2.5 text-amber-800 shadow-2xs dark:bg-amber-950/60 dark:text-amber-300">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {t.officeTipsTitle}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 dark:text-slate-400">
                    {t.officeTipsSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTipsOpen(false)}
                className="rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                aria-label={t.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-5 space-y-3">
              {officeTips.map((tip, idx) => (
                <div
                  key={tip.id}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  className="animate-fade-up rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 transition hover:border-amber-200 hover:bg-amber-50/30 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-amber-500/40"
                >
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {tip.title[language]}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {tip.detail[language]}
                  </p>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-xs text-teal-900 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-200">
                <div>
                  <p className="font-bold">
                    Government Information Centre (GIC) — 1919
                  </p>
                  <p className="text-teal-700 mt-0.5 dark:text-teal-300">
                    Official procedure & office directory
                  </p>
                </div>
                <a
                  href="https://gic.gov.lk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3.5 py-2 font-semibold text-white shadow-xs transition hover:bg-teal-800"
                >
                  <span>gic.gov.lk</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 flex justify-end dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setTipsOpen(false)}
                className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 active:scale-95 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
