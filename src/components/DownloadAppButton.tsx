"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";

export default function DownloadAppButton() {
  const [isAppMode, setIsAppMode] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true ||
      document.referrer.includes("android-app://");

    setIsAppMode(standalone);
  }, []);

  if (isAppMode) return null;

  return (
    <a
      href="/downloads/GovGuide.apk"
      download="GovGuide.apk"
      className="group inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8D153A] to-[#b31b4a] px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow active:scale-95"
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-300" />
      </span>
      <Download className="h-3 w-3 text-amber-200 transition-transform duration-200 group-hover:translate-y-0.5" />
      <span>Get App</span>
    </a>
  );
}
