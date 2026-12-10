"use client";

import React, { useState } from "react";

type Lang = "en" | "si" | "ta";

const CONTENT: Record<
  Lang,
  { badge: string; title: string; message: string; sub: string; retry: string }
> = {
  en: {
    badge: "SYSTEM UPDATE IN PROGRESS",
    title: "Service Under Maintenance",
    message:
      "We are currently updating GovGuide SL with the latest Sri Lankan government service details and improvements.",
    sub: "Please check back in a few minutes. The app will automatically resume once completed.",
    retry: "Check Again",
  },
  si: {
    badge: "පද්ධති යාවත්කාලීන කිරීමක් සිදුවෙමින් පවතී",
    title: "සේවාව නඩත්තු කටයුතු සඳහා තාවකාලිකව නවතා ඇත",
    message:
      "ශ්‍රී ලංකා රාජ්‍ය සේවා තොරතුරු සහ නව විශේෂාංග යාවත්කාලීන කරමින් පවතී.",
    sub: "කරුණාකර මිනිත්තු කිහිපයකින් නැවත පරීක්ෂා කරන්න. යාවත්කාලීන කිරීම අවසන් වූ වහාම යෙදුම ස්වයංක්‍රීයව ක්‍රියාත්මක වේ.",
    retry: "නැවත පරීක්ෂා කරන්න",
  },
  ta: {
    badge: "கணினி புதுப்பிப்பு நடைபெறுகிறது",
    title: "சேவை பராமரிப்பில் உள்ளது",
    message:
      "இலங்கை அரச சேவை விவரங்கள் மற்றும் புதிய மேம்பாடுகளுடன் GovGuide SL தற்போது புதுப்பிக்கப்படுகிறது.",
    sub: "சில நிமிடங்களில் மீண்டும் முயற்சிக்கவும். புதுப்பிப்பு முடிந்ததும் செயலி தானாகவே இயங்கும்.",
    retry: "மீண்டும் சரிபார்க்கவும்",
  },
};

export default function MaintenanceOverlay() {
  const [lang, setLang] = useState<Lang>("si");
  const isMaintenance = process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";

  if (!isMaintenance) return null;

  const t = CONTENT[lang];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-xl">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-gradient-to-b from-slate-900 to-slate-950 p-6 text-center text-white shadow-2xl">
        {/* Language Switcher */}
        <div className="mb-5 flex justify-center gap-2">
          {(["si", "ta", "en"] as Lang[]).map((code) => (
            <button
              key={code}
              onClick={() => setLang(code)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                lang === code
                  ? "bg-[#8D153A] text-white shadow-md"
                  : "bg-white/10 text-slate-300 hover:bg-white/20"
              }`}
            >
              {code === "si" ? "සිංහල" : code === "ta" ? "தமிழ்" : "English"}
            </button>
          ))}
        </div>

        {/* Animated Gear / Pulse Icon */}
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#8D153A]/20 ring-1 ring-[#8D153A]/50">
          <svg
            className="h-8 w-8 animate-spin text-amber-400"
            style={{ animationDuration: "6s" }}
            xmlns="http://w3.org"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </div>

        <span className="inline-block rounded-full bg-amber-500/15 px-3 py-1 text-[10px] font-bold tracking-wider text-amber-300">
          {t.badge}
        </span>

        <h2 className="mt-3 text-xl font-bold tracking-tight text-white">
          {t.title}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          {t.message}
        </p>

        <p className="mt-2 text-xs text-slate-400">{t.sub}</p>

        <button
          onClick={() => window.location.reload()}
          className="mt-6 w-full rounded-xl bg-[#8D153A] py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#a31943]"
        >
          {t.retry}
        </button>
      </div>
    </div>
  );
}
