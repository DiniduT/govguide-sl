"use client";

import { ExternalLink, Globe, PhoneCall, ShieldCheck } from "lucide-react";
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

  return (
    <div className="space-y-4">
      <div className="animate-fade-up relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white/90 backdrop-blur-md p-5 shadow-sm">
        <div className="sl-ribbon-animated absolute left-0 right-0 top-0 h-1" />
        <div className="flex items-start gap-3.5">
          <div className="rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-100/70 p-3 text-teal-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {t.portalsTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
              {t.portalsSubtitle}
            </p>
          </div>
        </div>
        <p className="mt-3.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-600">
          {disclaimer}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {sources.map((src, idx) => (
          <a
            key={src.id}
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ animationDelay: `${idx * 45}ms` }}
            className="animate-fade-up group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800">
                  <Globe className="h-3.5 w-3.5" />
                  {src.url.replace("https://", "")}
                </span>
                <ExternalLink className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-700" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900 group-hover:text-teal-900">
                {src.name[language]}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {src.scope[language]}
              </p>
            </div>

            {src.hotline && (
              <div className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-900">
                <PhoneCall className="h-3 w-3" />
                <span>Hotline: {src.hotline}</span>
              </div>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
