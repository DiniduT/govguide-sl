"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import type { Language, ServiceRecord } from "@/lib/types";

interface HeroInstantSearchProps {
  lang: Language;
  services: ServiceRecord[];
  onSelectService: (serviceId: string) => void;
}

export function HeroInstantSearch({
  lang,
  services,
  onSelectService,
}: HeroInstantSearchProps) {
  const [query, setQuery] = useState("");

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return services
      .filter((s) =>
        `${s.title.en} ${s.title.si} ${s.title.ta} ${s.department.en}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 5);
  }, [query, services]);

  const placeholder =
    lang === "si"
      ? "සේවාවක් සොයන්න (උදා: පාස්පෝට්, NIC, රියදුරු බලපත්‍ර)..."
      : lang === "ta"
        ? "சேவையைத் தேடுங்கள் (எ.கா: கடவுச்சீட்டு, NIC)..."
        : "Search any service (e.g., Passport, NIC, Driving License)...";

  return (
    <div className="relative max-w-xl pt-1">
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-2xl border border-stone-200 bg-stone-50/90 py-3 pl-10 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#8D153A] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/90 dark:text-zinc-100"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-3 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {query.trim() && (
        <div className="mt-2 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {matches.length === 0 ? (
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("govguide:search-homepage", {
                    detail: { query: query.trim() },
                  })
                );
              }}
              className="w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#8D153A] hover:bg-rose-50 dark:text-amber-300 dark:hover:bg-slate-800"
            >
              {lang === "si"
                ? `"${query.trim()}" AI මගින් සොයන්න →`
                : lang === "ta"
                  ? `"${query.trim()}" AI மூலம் தேடவும் →`
                  : `Search "${query.trim()}" with AI →`}
            </button>
          ) : (
            matches.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setQuery("");
                  onSelectService(m.id);
                }}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs hover:bg-stone-100 dark:hover:bg-slate-800"
              >
                <span className="font-bold text-zinc-900 dark:text-zinc-100">
                  {m.title[lang] || m.title.en}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#8D153A] dark:text-amber-400" />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
