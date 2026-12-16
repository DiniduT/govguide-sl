"use client";

import { useEffect, useMemo, useState } from "react";
import { normalizeServiceTranslations, translateCategoryLabel } from "@/lib/trilingualNormalizer";
import {
  ArrowUpDown,
  BookOpenCheck,
  Briefcase,
  Building2,
  Calculator,
  Car,
  Check,
  ChevronRight,
  Clock,
  Coins,
  Download,
  FileCheck2,
  Filter,
  Globe,
  GraduationCap,
  Home,
  IdCard,
  Landmark,
  ListChecks,
  LogIn,
  LogOut,
  MapPin,
  MessageSquareText,
  Mic,
  Newspaper,
  PhoneCall,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

import type {
  Language,
  ServiceRecord,
  ServicesKnowledgeBase,
} from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";
import dynamic from "next/dynamic";
import { HotlineBanner } from "./HotlineBanner";
import { ThemeToggle } from "./ThemeToggle";
import { LandingShowcase } from "./LandingShowcase";
import { AppUpdateBanner } from "./AppUpdateBanner";

const ServiceDetailDrawer = dynamic(
  () => import("./ServiceDetailDrawer").then((m) => m.ServiceDetailDrawer),
  { ssr: false }
);
const AiAssistantView = dynamic(
  () => import("./AiAssistantView").then((m) => m.AiAssistantView),
  { ssr: false }
);
const PortalsView = dynamic(
  () => import("./PortalsView").then((m) => m.PortalsView),
  { ssr: false }
);
const CitizenToolsView = dynamic(
  () => import("./CitizenToolsView").then((m) => m.CitizenToolsView),
  { ssr: false }
);
const HotlinesView = dynamic(
  () => import("./HotlinesView").then((m) => m.HotlinesView),
  { ssr: false }
);
const GovNewsSection = dynamic(
  () => import("./GovNewsSection").then((m) => m.GovNewsSection),
  { ssr: false }
);
const DsOfficesSection = dynamic(
  () => import("./DsOfficesSection").then((m) => m.DsOfficesSection),
  { ssr: false }
);
const AuthModal = dynamic(
  () => import("./AuthModal").then((m) => m.AuthModal),
  { ssr: false }
);
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const CHECKLIST_STORAGE_KEY = "govguide_sl_checklist_v1";
const LANGUAGE_STORAGE_KEY = "govguide_sl_lang_v1";
const ACCESS_COUNTS_STORAGE_KEY = "service_access_counts";
const SAVED_SERVICES_STORAGE_KEY = "govguide_saved_services_v1";

interface GovGuideAppProps {
  initialData: ServicesKnowledgeBase;
}

type ActiveView =
  | "home"
  | "services"
  | "ds-offices"
  | "news"
  | "assistant"
  | "tools"
  | "portals"
  | "hotlines";

function getCategoryTheme(category: string) {
  switch (category) {
    case "identity-civil":
      return {
        icon: IdCard,
        topBar: "from-[#8D153A] via-rose-500 to-[#FFBE29]",
        iconBg:
          "bg-gradient-to-br from-[#8D153A] to-rose-600 text-white shadow-sm",
        pillBg:
          "bg-rose-50 text-[#8D153A] border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/50",
        ringHover: "hover:border-[#8D153A]/45",
      };
    case "vehicles":
      return {
        icon: Car,
        topBar: "from-[#EB7400] via-amber-500 to-[#FFBE29]",
        iconBg:
          "bg-gradient-to-br from-[#EB7400] to-amber-500 text-white shadow-sm",
        pillBg:
          "bg-amber-50 text-amber-900 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/50",
        ringHover: "hover:border-amber-400/70",
      };
    case "business-tax":
      return {
        icon: Briefcase,
        topBar: "from-indigo-600 via-sky-500 to-cyan-400",
        iconBg:
          "bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-sm",
        pillBg:
          "bg-indigo-50 text-indigo-800 border-indigo-200/80 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/50",
        ringHover: "hover:border-indigo-400/60",
      };
    case "land-utilities":
      return {
        icon: MapPin,
        topBar: "from-[#00534E] via-emerald-500 to-teal-400",
        iconBg:
          "bg-gradient-to-br from-[#00534E] to-emerald-600 text-white shadow-sm",
        pillBg:
          "bg-emerald-50 text-[#00534E] border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/50",
        ringHover: "hover:border-emerald-400/60",
      };
    case "welfare-education":
      return {
        icon: GraduationCap,
        topBar: "from-violet-600 via-fuchsia-500 to-rose-400",
        iconBg:
          "bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-sm",
        pillBg:
          "bg-violet-50 text-violet-800 border-violet-200/80 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/50",
        ringHover: "hover:border-violet-400/60",
      };
    case "health-environment":
      return {
        icon: Sparkles,
        topBar: "from-teal-600 via-green-500 to-lime-400",
        iconBg:
          "bg-gradient-to-br from-teal-600 to-green-600 text-white shadow-sm",
        pillBg:
          "bg-teal-50 text-teal-900 border-teal-200/80 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/50",
        ringHover: "hover:border-teal-400/60",
      };
    case "employment-legal":
      return {
        icon: ShieldCheck,
        topBar: "from-sky-700 via-blue-600 to-indigo-500",
        iconBg:
          "bg-gradient-to-br from-sky-700 to-blue-600 text-white shadow-sm",
        pillBg:
          "bg-sky-50 text-sky-900 border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/50",
        ringHover: "hover:border-sky-400/60",
      };
    default:
      return {
        icon: BookOpenCheck,
        topBar: "from-slate-700 to-slate-500",
        iconBg: "bg-slate-700 text-white",
        pillBg:
          "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
        ringHover: "hover:border-slate-300",
      };
  }
}

export function GovGuideApp({ initialData }: GovGuideAppProps) {
  const [services, setServices] = useState<ServiceRecord[]>(() =>
  initialData.services.map(normalizeServiceTranslations)
  );
  const [pendingServices, setPendingServices] = useState<
    Array<ServiceRecord & { raw_user_query?: string }>
  >([]);
  const [directoryTab, setDirectoryTab] = useState<"main" | "explored" | "saved">(
    "main"
  );
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);

  const [language, setLanguage] = useState<Language>("en");
  const isOnline = useOnlineStatus();
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.setAttribute("data-lang", language);
  }, [language]);
  const [activeView, setActiveView] = useState<ActiveView>("home");
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [deptSearchTerm, setDeptSearchTerm] = useState("");

  const [serviceMode, setServiceMode] = useState<"all" | "online" | "forms">(
    "all"
  );
  const [speedFilter, setSpeedFilter] = useState<"all" | "oneday" | "fast">(
    "all"
  );
  const [freeOnly, setFreeOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<"default" | "az" | "docs" | "readiness">(
    "default"
  );
  const [isFilterModalOpen, setIsFilterModalOpen] = useState<boolean>(false);

  const [selectedService, setSelectedService] = useState<ServiceRecord | null>(
    null
  );
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [accessCounts, setAccessCounts] = useState<Record<string, number>>({});
  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null);
  const [fetchingAiService, setFetchingAiService] = useState(false);
  const [discoverStatus, setDiscoverStatus] = useState("");
  const [discoverError, setDiscoverError] = useState<string | null>(null);
  const [existingMatchNotice, setExistingMatchNotice] = useState<string | null>(
    null
  );
  const [quickAccessPage, setQuickAccessPage] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  function normalizeServiceKey(title: string): string {
    const stop = new Set([
      "a", "an", "the", "for", "of", "in", "on", "to", "and", "or",
      "registration", "application", "sri", "lanka", "service", "services",
      "obtain", "obtaining", "apply", "applying", "how", "make", "file", "filing", "get",
    ]);
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !stop.has(w))
      .sort()
      .join(" ");
  }

  function dedupeServiceList<T extends ServiceRecord>(list: T[]): T[] {
    const seenIds = new Set<string>();
    const seenKeys = new Set<string>();
    const result: T[] = [];
    for (const item of list) {
      const key = normalizeServiceKey(item.title?.en || item.id);
      if (seenIds.has(item.id) || (key && seenKeys.has(key))) continue;
      seenIds.add(item.id);
      if (key) seenKeys.add(key);
      result.push(item);
    }
    return result;
  }

  function findMatchingExistingService(
    query: string
  ): { service: ServiceRecord; tab: "main" | "explored" } | null {
    const qLower = query.trim().toLowerCase();
    const qKey = normalizeServiceKey(query);
    const qTokens = qKey ? qKey.split(" ") : [];
    const isEntryQuery =
      /\b(entry|complaint|report|lost|theft|stolen|incident)\b/i.test(qLower);

    const searchPool = (
      list: ServiceRecord[],
      tab: "main" | "explored"
    ): { service: ServiceRecord; tab: "main" | "explored" } | null => {
      for (const svc of list) {
        if (
          svc.title.en.toLowerCase() === qLower ||
          svc.title.si.toLowerCase() === qLower ||
          svc.title.ta.toLowerCase() === qLower
        ) {
          return { service: svc, tab };
        }
        if (isEntryQuery && /\bclearance\b/i.test(svc.title.en)) continue;
        if (qTokens.length === 0) continue;
        const svcTokens = normalizeServiceKey(svc.title.en)
          .split(" ")
          .filter(Boolean);
        const svcSet = new Set(svcTokens);
        const overlap = qTokens.filter((t) => svcSet.has(t)).length;
        const union = new Set([...qTokens, ...svcTokens]).size;
        if (
          (overlap === qTokens.length && overlap === svcTokens.length) ||
          (union > 0 && overlap / union >= 0.75)
        ) {
          return { service: svc, tab };
        }
      }
      return null;
    };

    return (
      searchPool(services, "main") || searchPool(pendingServices, "explored")
    );
  }
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  useEffect(() => {
    try {
      const offlineKey = "govguide_offline_db_v1";
      const existing = window.localStorage.getItem(offlineKey);
      if (!existing) {
        window.localStorage.setItem(
          offlineKey,
          JSON.stringify({
            services: initialData.services.map(normalizeServiceTranslations),
            seededAt: new Date().toISOString(),
          })
        );
      } else if (isOnline) {
        window.localStorage.setItem(
          offlineKey,
          JSON.stringify({
            services: initialData.services.map(normalizeServiceTranslations),
            syncedAt: new Date().toISOString(),
          })
        );
      }
    } catch {}
  }, [initialData.services, isOnline]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("govguide_discovered_services_v1");
      if (raw) {
        const parsed = JSON.parse(raw) as Array<
          ServiceRecord & { raw_user_query?: string }
        >;
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cleaned = dedupeServiceList(parsed);
          setPendingServices(cleaned);
          window.localStorage.setItem(
            "govguide_discovered_services_v1",
            JSON.stringify(cleaned)
          );
        }
      }
    } catch {}

    if (!db) return;
    void (async () => {
      try {
        const snap = await getDocs(collection(db, "discovered_services"));
        const remote = snap.docs.map(
          (d) => d.data() as ServiceRecord & { raw_user_query?: string }
        );
        if (remote.length > 0) {
          setPendingServices((prev) => {
            const merged = dedupeServiceList([...remote, ...prev]);
            try {
              window.localStorage.setItem(
                "govguide_discovered_services_v1",
                JSON.stringify(merged)
              );
            } catch {}
            return merged;
          });
        }
      } catch {}
    })();
    void (async () => {
      try {
        const approvedSnap = await getDocs(collection(db, "services"));
        const approvedRemote = approvedSnap.docs.map(
          (d) => d.data() as ServiceRecord
        );
        if (approvedRemote.length > 0) {
          setServices((prev) => dedupeServiceList([...approvedRemote, ...prev]));
        }
      } catch {}
    })();
  }, []);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const savedRaw = window.localStorage.getItem(
            `govguide_saved_services_${firebaseUser.uid}`
          );
          if (savedRaw) {
            setSavedIds(JSON.parse(savedRaw));
          }
          const checkRaw = window.localStorage.getItem(
            `govguide_checklist_${firebaseUser.uid}`
          );
          if (checkRaw) {
            setCheckedDocs(JSON.parse(checkRaw));
          }
        } catch {}
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;
    try {
      window.localStorage.setItem(
        `govguide_saved_services_${user.uid}`,
        JSON.stringify(savedIds)
      );
    } catch {}
  }, [user, savedIds]);

  useEffect(() => {
    if (!user) return;
    try {
      window.localStorage.setItem(
        `govguide_checklist_${user.uid}`,
        JSON.stringify(checkedDocs)
      );
    } catch {}
  }, [user, checkedDocs]);

  async function handleFetchAndAddService(query: string) {
    const trimmed = query.trim();
    if (!trimmed || fetchingAiService) return;

    const localMatch = findMatchingExistingService(trimmed);
    if (localMatch) {
      setDiscoverError(null);
      setExistingMatchNotice(
        language === "si"
          ? "ඔබේ සෙවුමට ගැලපෙන දැනටමත් තහවුරු කළ සේවාව පෙන්වයි."
          : language === "ta"
            ? "உங்கள் தேடலுக்குப் பொருந்தும் ஏற்கனவே உள்ள சேவை காட்டப்படுகிறது."
            : "Showing existing verified/explored service matching your search."
      );
      setDirectoryTab(localMatch.tab);
      setSelectedService(localMatch.service);
      return;
    }

    setFetchingAiService(true);
    setDiscoverError(null);
    setExistingMatchNotice(null);
    setDiscoverStatus("Finding official .gov.lk procedure & forms...");
    const t1 = setTimeout(
      () => setDiscoverStatus("Reading steps & documents from official site..."),
      1800
    );
    const t2 = setTimeout(
      () =>
        setDiscoverStatus(
          "Translating to Sinhala, Tamil & English and adding to directory..."
        ),
      3800
    );
    try {
      const existingTitles = [...services, ...pendingServices].map((s) => ({
        id: s.id,
        title: s.title.en,
      }));
      const res = await fetch("/api/discover-service", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, existingTitles }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          success?: boolean;
          alreadyExists?: boolean;
          matchedId?: string;
          service?: ServiceRecord;
        };
        if (data.alreadyExists) {
          const allCombined = [...services, ...pendingServices];
          const matchedSvc =
            (data.matchedId &&
              allCombined.find((s) => s.id === data.matchedId)) ||
            (data.service &&
              allCombined.find((s) => s.id === data.service?.id)) ||
            data.service;
          if (matchedSvc) {
            const isMain = services.some((s) => s.id === matchedSvc.id);
            setExistingMatchNotice(
              language === "si"
                ? "ඔබේ සෙවුමට ගැලපෙන දැනටමත් තහවුරු කළ සේවාව පෙන්වයි."
                : language === "ta"
                  ? "உங்கள் தேடலுக்குப் பொருந்தும் ஏற்கனவே உள்ள சேவை காட்டப்படுகிறது."
                  : "Showing existing verified/explored service matching your search."
            );
            setDirectoryTab(isMain ? "main" : "explored");
            setSelectedService(matchedSvc);
            return;
          }
        }
        const added = data.service as
          | (ServiceRecord & { raw_user_query?: string })
          | undefined;
        if (added) {
          const duplicateAfterAi = findMatchingExistingService(added.title.en);
          if (duplicateAfterAi) {
            setExistingMatchNotice(
              language === "si"
                ? "ඔබේ සෙවුමට ගැලපෙන දැනටමත් තහවුරු කළ සේවාව පෙන්වයි."
                : language === "ta"
                  ? "உங்கள் தேடலுக்குப் பொருந்தும் ஏற்கனவே உள்ள சேவை காட்டப்படுகிறது."
                  : "Showing existing verified/explored service matching your search."
            );
            setDirectoryTab(duplicateAfterAi.tab);
            setSelectedService(duplicateAfterAi.service);
            return;
          }
          setPendingServices((prev) => {
            const next = dedupeServiceList([added, ...prev]);
            try {
              window.localStorage.setItem(
                "govguide_discovered_services_v1",
                JSON.stringify(next)
              );
            } catch {}
            return next;
          });
          if (db) {
            const stableDocId =
              normalizeServiceKey(added.title.en).replace(/\s+/g, "-") ||
              added.id;
            void setDoc(doc(db, "discovered_services", stableDocId), {
              ...added,
              id: stableDocId,
            }).catch(() => {});
          }

          setDirectoryTab("explored");
          setSelectedService(added);
          setSearchQuery("");
        }
      } else {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setDiscoverError(
          errData.error || `Failed to discover service (${res.status}).`
        );
      }
    } catch (err) {
      console.error("Failed to discover and add service:", err);
      setDiscoverError("Network error while searching for service.");
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setDiscoverStatus("");
      setFetchingAiService(false);
    }
  }

  useEffect(() => {
    fetch("/api/pending-services")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          d: {
            services?: Array<ServiceRecord & { raw_user_query?: string }>;
          } | null
        ) => {
          if (d?.services) setPendingServices(d.services.map(normalizeServiceTranslations));
        }
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      const savedLang = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (savedLang === "en" || savedLang === "si" || savedLang === "ta") {
        setLanguage(savedLang);
      }
      const savedChecklist = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (savedChecklist) {
        setCheckedDocs(JSON.parse(savedChecklist) as Record<string, boolean>);
      }
      const savedCounts = window.localStorage.getItem(
        ACCESS_COUNTS_STORAGE_KEY
      );
      if (savedCounts) {
        setAccessCounts(JSON.parse(savedCounts) as Record<string, number>);
      }
      const savedBookmarks = window.localStorage.getItem(
        SAVED_SERVICES_STORAGE_KEY
      );
      if (savedBookmarks) {
        setSavedIds(JSON.parse(savedBookmarks) as string[]);
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {}
  }, [language, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        CHECKLIST_STORAGE_KEY,
        JSON.stringify(checkedDocs)
      );
    } catch {}
  }, [checkedDocs, hydrated]);

  function toggleSaveService(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [id, ...prev];
      try {
        window.localStorage.setItem(
          SAVED_SERVICES_STORAGE_KEY,
          JSON.stringify(next)
        );
      } catch {}
      return next;
    });
  }

  function handleVoiceSearch() {
    type SpeechRecInstance = {
      lang: string;
      interimResults: boolean;
      onstart: () => void;
      onend: () => void;
      onerror: () => void;
      onresult: (e: { results: Array<Array<{ transcript: string }>> }) => void;
      start: () => void;
    };
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert("Voice search works on Google Chrome, Edge, and Android browsers.");
      return;
    }
    const recognition = new SpeechRec();
    recognition.lang =
      language === "si" ? "si-LK" : language === "ta" ? "ta-LK" : "en-LK";
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        setSearchQuery(transcript);
      }
    };
    recognition.start();
  }

  async function handleShareApp() {
    const shareUrl = window.location.origin;
    const shareText =
      "GovGuide — Sri Lanka Citizen Guide for NIC, Passport, Driving License, Postal Codes & Official .gov.lk Portals:";
    if (navigator.share) {
      try {
        await navigator.share({
          title: "GovGuide",
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {}
    }
    const u = new URL("https://example.com");
    u.hostname = "api." + "whatsapp.com";
    u.pathname = "/send";
    u.searchParams.set("text", `${shareText} ${shareUrl}`);
    window.open(u.toString(), "_blank", "noopener,noreferrer");
  }

  const t = UI_STRINGS[language];

  const categories = useMemo(() => {
    const knownLabels: Record<string, string> = {
      "identity-civil": t.catIdentityCivil,
      vehicles: t.catVehicles,
      "business-tax": t.catBusinessTax,
      "land-utilities": t.catLandUtilities,
      "welfare-education": t.catWelfareEducation,
      "health-environment":
        language === "si"
          ? "සෞඛ්‍ය සහ පරිසර"
          : language === "ta"
            ? "சுகாதாரம் & சுற்றுச்சூழல்"
            : "Health & Environment",
      "employment-legal":
        language === "si"
          ? "රැකියා සහ නීති"
          : language === "ta"
            ? "வேலைவாய்ப்பு & சட்டம்"
            : "Employment & Legal",
    };

    const counts = new Map<string, number>();
    for (const svc of services) {
      const catId = (svc.category || "identity-civil").trim();
      counts.set(catId, (counts.get(catId) ?? 0) + 1);
    }

    const dynamicList: Array<{ id: string; label: string; count: number }> = [
      { id: "all", label: t.allCategories, count: services.length },
    ];

    for (const [id, label] of Object.entries(knownLabels)) {
      dynamicList.push({ id, label, count: counts.get(id) ?? 0 });
      counts.delete(id);
    }

    for (const [newCatId, count] of counts.entries()) {
      const rawFormatted = newCatId
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" & ");
      dynamicList.push({
        id: newCatId,
        label: translateCategoryLabel(rawFormatted, language),
        count,
      });
    }

    return dynamicList;
  }, [services, t, language]);

  const departmentOptions = useMemo(() => {
    const KNOWN_DEPT_NAMES: Record<string, { si: string; ta: string }> = {
      "department for registration of persons": {
        si: "පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව",
        ta: "ஆட்பதிவுத் திணைக்களம்",
      },
      "department of immigration and emigration": {
        si: "ආගමන හා විගමන දෙපාර්තමේන්තුව",
        ta: "குடிவரவு மற்றும் குடியகல்வுத் திணைக்களம்",
      },
      "department of motor traffic": {
        si: "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව",
        ta: "மோட்டார் போக்குவரத்துத் திணைக்களம்",
      },
      "registrar general's department": {
        si: "රෙජිස්ට්‍රාර් ජනරාල් දෙපාර්තමේන්තුව",
        ta: "பதிவாளர் நாயகம் திணைக்களம்",
      },
      "department of registrar of companies": {
        si: "සමාගම් රෙජිස්ට්‍රාර් දෙපාර්තමේන්තුව",
        ta: "கம்பனிகள் பதிவாளர் திணைக்களம்",
      },
      "inland revenue department": {
        si: "දේශීය ආදායම් දෙපාර්තමේන්තුව",
        ta: "உள்நாட்டு இறைவரித் திணைக்களம்",
      },
      "department of pensions": {
        si: "විශ්‍රාම වැටුප් දෙපාර්තමේන්තුව",
        ta: "ஓய்வூதியத் திணைக்களம்",
      },
      "department of labour": {
        si: "කම්කරු දෙපාර්තමේන්තුව",
        ta: "தொழில் திணைக்களம்",
      },
      "department of examinations": {
        si: "විභාග දෙපාර්තමේන්තුව",
        ta: "பரீட்சைத் திணைக்களம்",
      },
      "sri lanka police": {
        si: "ශ්‍රී ලංකා පොලිසිය",
        ta: "இலங்கை பொலிஸ்",
      },
    };

    const map = new Map<string, { key: string; label: string; count: number }>();
    for (const svc of services) {
      if (selectedCategory !== "all" && svc.category !== selectedCategory) {
        continue;
      }
      const deptKey = svc.department.en.trim();
      if (!deptKey) continue;

      const known = KNOWN_DEPT_NAMES[deptKey.toLowerCase()];
      let deptLabel = (svc.department[language] || svc.department.en).trim();

      if (language === "en") {
        deptLabel = deptKey;
      } else if (language === "si") {
        if (known) {
          deptLabel = known.si;
        } else if (/[\u0B80-\u0BFF]/.test(deptLabel) || /රෙජිස්ට්‍රිකරණ/.test(deptLabel)) {
          deptLabel = deptKey;
        }
      } else if (language === "ta") {
        if (known) {
          deptLabel = known.ta;
        } else if (/[\u0D80-\u0DFF]/.test(deptLabel)) {
          deptLabel = deptKey;
        }
      }

      const existing = map.get(deptKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(deptKey, { key: deptKey, label: deptLabel, count: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.label.localeCompare(b.label)
    );
  }, [services, selectedCategory, language]);

  const filteredDepartmentOptions = useMemo(() => {
    const q = deptSearchTerm.trim().toLowerCase();
    if (!q) return departmentOptions;
    return departmentOptions.filter(
      (d) =>
        d.label.toLowerCase().includes(q) || d.key.toLowerCase().includes(q)
    );
  }, [departmentOptions, deptSearchTerm]);

  const quickAccessServices = useMemo(() => {
    return [...services].sort(
      (a, b) => (accessCounts[b.id] ?? 0) - (accessCounts[a.id] ?? 0)
    );
  }, [services, accessCounts]);

  const dynamicVerifiedSources = useMemo(() => {
    const initialByHost = new Map<
      string,
      (typeof initialData.verified_sources)[number]
    >();
    for (const src of initialData.verified_sources) {
      try {
        const host = new URL(src.url).hostname
          .replace(/^www\./, "")
          .toLowerCase();
        if (host) initialByHost.set(host, src);
      } catch {}
    }

    const result: typeof initialData.verified_sources = [];
    const seenHosts = new Set<string>();
    const gic = initialByHost.get("gic.gov.lk");
    if (gic) {
      result.push(gic);
      seenHosts.add("gic.gov.lk");
    }
    for (const s of services) {
      const rawUrl =
        s.official_portal_url ||
        s.online_service?.online_url ||
        s.downloads_section?.downloads_page_url;
      if (!rawUrl) continue;
      try {
        const parsed = new URL(rawUrl);
        const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
        if (!host || seenHosts.has(host)) continue;
        seenHosts.add(host);
        const existing = initialByHost.get(host);
        if (existing) {
          result.push(existing);
        } else {
          result.push({
            id: `portal-${host}`,
            name: s.department,
            url: rawUrl,
            scope: s.summary || s.title,
          });
        }
      } catch {}
    }
    return result;
  }, [initialData.verified_sources, services]);

  const uniquePortalCount = dynamicVerifiedSources.length;
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const searchParam =
      params.get("search") ||
      window.sessionStorage.getItem("govguide_pending_search");
    if (searchParam) {
      setActiveView("services");
      setDirectoryTab("main");
      setSearchQuery(searchParam);
      try {
        window.sessionStorage.removeItem("govguide_pending_search");
      } catch {}
      window.history.replaceState({}, "", "/");
    }
    const handler = (e: Event) => {
      const q = (e as CustomEvent<{ query?: string }>).detail?.query || "";
      setActiveView("services");
      setDirectoryTab("main");
      if (q) setSearchQuery(q);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("govguide:search-homepage", handler);
    return () =>
      window.removeEventListener("govguide:search-homepage", handler);
  }, []);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = services.filter((svc) => {
      if (selectedCategory !== "all" && svc.category !== selectedCategory) {
        return false;
      }
      if (
        selectedDepartment !== "all" &&
        svc.department.en.trim() !== selectedDepartment
      ) {
        return false;
      }
      if (serviceMode === "online" && !svc.online_service?.is_available) {
        return false;
      }
      if (
        serviceMode === "forms" &&
        !((svc.downloads_section?.required_forms?.length ?? 0) > 0)
      ) {
        return false;
      }
      if (speedFilter !== "all") {
        const timeEn = (svc.estimated_processing_time?.en || "").toLowerCase();
        if (
          speedFilter === "oneday" &&
          !/(same day|one-day|one day|instant|immediate|24 hours|minutes)/i.test(
            timeEn
          )
        ) {
          return false;
        }
        if (
          speedFilter === "fast" &&
          !/(same day|one-day|one day|instant|1-3|2-3|3-5|5-7|7-10|1 week|2 weeks|days)/i.test(
            timeEn
          )
        ) {
          return false;
        }
      }
      if (freeOnly) {
        const feeText = (svc.official_fees_lkr?.en || []).join(" ").toLowerCase();
        if (!/(free|no fee|lkr 0|rs\.?\s*0\b)/i.test(feeText)) {
          return false;
        }
      }
      if (!q) return true;
      const searchable = [
        svc.title.en,
        svc.title.si,
        svc.title.ta,
        svc.department.en,
        svc.department.si,
        svc.department.ta,
        svc.summary.en,
        svc.summary.si,
        svc.summary.ta,
      ]
        .join(" ")
        .toLowerCase();
      if (searchable.includes(q)) return true;
      const stopWords = new Set([
        "sri",
        "lanka",
        "and",
        "the",
        "for",
        "of",
        "in",
        "registration",
        "renewal",
        "application",
        "certificate",
        "permit",
        "license",
        "national",
        "authority",
        "department",
        "ministry",
        "board",
        "service",
      ]);
      const tokens = q
        .replace(/[^a-z0-9\u0D80-\u0DFF\u0B80-\u0BFF]+/gi, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 2 && !stopWords.has(w));
      if (tokens.length === 0) return false;
      return tokens.every((t) => searchable.includes(t));
    });

    if (sortBy === "az") {
      return [...list].sort((a, b) =>
        (a.title[language] || a.title.en).localeCompare(
          b.title[language] || b.title.en
        )
      );
    }
    if (sortBy === "docs") {
      return [...list].sort((a, b) => {
        const countA =
          a.required_documents.originals.length +
          a.required_documents.certified_photocopies.length;
        const countB =
          b.required_documents.originals.length +
          b.required_documents.certified_photocopies.length;
        return countA - countB;
      });
    }
    if (sortBy === "readiness") {
      return [...list].sort((a, b) => {
        const idsA = [
          ...a.required_documents.originals.map((d) => d.id),
          ...a.required_documents.certified_photocopies.map((d) => d.id),
        ];
        const idsB = [
          ...b.required_documents.originals.map((d) => d.id),
          ...b.required_documents.certified_photocopies.map((d) => d.id),
        ];
        const pctA =
          idsA.length > 0
            ? idsA.filter((id) => checkedDocs[id]).length / idsA.length
            : 0;
        const pctB =
          idsB.length > 0
            ? idsB.filter((id) => checkedDocs[id]).length / idsB.length
            : 0;
        return pctB - pctA;
      });
    }
    return list;
  }, [
    services,
    searchQuery,
    selectedCategory,
    selectedDepartment,
    serviceMode,
    speedFilter,
    freeOnly,
    sortBy,
    language,
    checkedDocs,
  ]);

  const savedServicesList = useMemo(() => {
    const all = [...services, ...pendingServices];
    return savedIds
      .map((id) => all.find((s) => s.id === id))
      .filter((s): s is ServiceRecord => Boolean(s));
  }, [services, pendingServices, savedIds]);

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedDepartment !== "all" ? 1 : 0) +
    (serviceMode !== "all" ? 1 : 0) +
    (speedFilter !== "all" ? 1 : 0) +
    (freeOnly ? 1 : 0);

  function resetAllFilters() {
    setSelectedCategory("all");
    setSelectedDepartment("all");
    setDeptSearchTerm("");
    setServiceMode("all");
    setSpeedFilter("all");
    setFreeOnly(false);
    setSortBy("default");
    setSearchQuery("");
  }

  const hasExactTitleMatch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 3) return false;
    return [...services, ...pendingServices].some(
      (svc) =>
        svc.title.en.toLowerCase() === q ||
        svc.title.si.toLowerCase() === q ||
        svc.title.ta.toLowerCase() === q
    );
  }, [searchQuery, services, pendingServices]);

  function handleOpenService(service: ServiceRecord) {
    setSelectedService(service);
    setAccessCounts((prev) => {
      const next = { ...prev, [service.id]: (prev[service.id] ?? 0) + 1 };
      try {
        window.localStorage.setItem(
          ACCESS_COUNTS_STORAGE_KEY,
          JSON.stringify(next)
        );
      } catch {}
      return next;
    });
  }

  function handleServiceCached(_newService: ServiceRecord) {
    // Disabled
  }

  function handleToggleDoc(docId: string) {
    setCheckedDocs((prev) => ({
      ...prev,
      [docId]: !prev[docId],
    }));
  }

  function handleResetServiceDocs(docIds: string[]) {
    setCheckedDocs((prev) => {
      const next = { ...prev };
      for (const id of docIds) {
        delete next[id];
      }
      return next;
    });
  }

  function handleAskAiFromService(service: ServiceRecord) {
    const prompts: Record<Language, string> = {
      en: `Explain the documents, steps, and fees for: ${service.title.en}`,
      si: `${service.title.si} සඳහා අවශ්‍ය ලේඛන, පියවර සහ ගාස්තු පැහැදිලි කරන්න`,
      ta: `${service.title.ta} என்பதற்கான ஆவணங்கள், படிகள் மற்றும் கட்டணங்களை விளக்கவும்`,
    };
    setSelectedService(null);
    setQueuedPrompt(prompts[language]);
    setActiveView("assistant");
  }

  const [expiringAlerts, setExpiringAlerts] = useState<
    Array<{ id: string; type: string; label: string; daysLeft: number }>
  >([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("govguide_doc_expiry_v1");
      if (!raw) return;
      const docs = JSON.parse(raw) as Array<{
        id: string;
        type: string;
        label: string;
        expiryDate: string;
      }>;
      const urgent = docs
        .map((d) => ({
          ...d,
          daysLeft: Math.ceil(
            (new Date(d.expiryDate).getTime() - Date.now()) /
              (1000 * 60 * 60 * 24)
          ),
        }))
        .filter((d) => d.daysLeft <= 30);
      setExpiringAlerts(urgent);
    } catch {}
  }, [activeView]);

  const isSlOfficeOpen = (() => {
    try {
      const slDate = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Colombo" })
      );
      const day = slDate.getDay();
      const mins = slDate.getHours() * 60 + slDate.getMinutes();
      return day >= 1 && day <= 5 && mins >= 8 * 60 + 30 && mins <= 16 * 60 + 15;
    } catch {
      return false;
    }
  })();

  const navItems: Array<{
    id: ActiveView;
    icon: typeof Home;
    label: string;
  }> = [
    {
      id: "home",
      icon: Home,
      label: language === "si" ? "මුල් පිටුව" : language === "ta" ? "முகப்பு" : "Home",
    },
    {
      id: "services",
      icon: BookOpenCheck,
      label: t.navServices,
    },
    {
      id: "assistant",
      icon: MessageSquareText,
      label: t.navAssistant,
    },
    {
      id: "portals",
      icon: Globe,
      label: t.navPortals,
    },
    {
      id: "tools",
      icon: Calculator,
      label: language === "si" ? "මෙවලම්" : language === "ta" ? "கருவிகள்" : "Tools",
    },
    {
      id: "ds-offices",
      icon: Building2,
      label:
        language === "si"
          ? "ප්‍රාදේශීය ලේකම්"
          : language === "ta"
            ? "பிரதேச செயலகம்"
            : "DS Offices",
    },
    {
      id: "news",
      icon: Newspaper,
      label: language === "si" ? "පුවත්" : language === "ta" ? "செய்திகள்" : "News",
    },
    {
      id: "hotlines",
      icon: PhoneCall,
      label:
        language === "si"
          ? "හදිසි අංක"
          : language === "ta"
            ? "அவசர எண்கள்"
            : "Hotlines",
    },
  ];

  return (
    <div
      className={`min-h-screen w-full max-w-full overflow-x-hidden flex flex-col pb-8 lang-${language}`}
    >
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/95 backdrop-blur-xl shadow-2xs dark:border-slate-800 dark:bg-[#0B0F19]/95">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveView("home")}
              className="flex items-center gap-3 text-left group"
            >
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8D153A] via-[#7A1132] to-[#EB7400] text-white shadow-md transition-transform duration-200 group-hover:scale-105">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">{t.appName}</span>
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#00534E] dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                    LK .gov.lk
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold border ${
                      isSlOfficeOpen
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60"
                        : "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSlOfficeOpen
                          ? "bg-emerald-500 animate-pulse"
                          : "bg-amber-500"
                      }`}
                    />
                    {isSlOfficeOpen
                      ? language === "si"
                        ? "කාර්යාල විවෘතයි"
                        : language === "ta"
                          ? "திறந்துள்ளது"
                          : "Offices Open"
                      : language === "si"
                        ? "කාර්යාල වසා ඇත"
                        : language === "ta"
                          ? "மூடப்பட்டுள்ளது"
                          : "Offices Closed"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 sm:text-xs">{t.tagline}</p>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <div
              className="flex items-center rounded-2xl border border-slate-200/90 bg-slate-100/90 p-1 shadow-2xs dark:border-slate-700 dark:bg-slate-800/90"
              role="group"
              aria-label="Language switcher"
            >
              {(
                [
                  { code: "en", label: "English" },
                  { code: "si", label: "සිංහල" },
                  { code: "ta", label: "தமிழ்" },
                ] as const
              ).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all duration-200 ${
                    language === lang.code
                      ? "bg-gradient-to-r from-[#8D153A] to-[#6B0F2B] text-white shadow-sm scale-[1.02]"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => void handleShareApp()}
              title="Share GovGuide"
              aria-label="Share App"
              className="flex items-center justify-center rounded-2xl border border-slate-200/90 bg-white p-2.5 text-slate-700 shadow-2xs transition hover:border-[#8D153A] hover:text-[#8D153A] active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-400"
            >
              <Share2 className="h-4 w-4" />
            </button>

            {user &&
              (user.email?.toLowerCase() === "dinidut20@gmail.com" ||
                (process.env.NEXT_PUBLIC_ADMIN_EMAIL &&
                  user.email?.toLowerCase() ===
                    process.env.NEXT_PUBLIC_ADMIN_EMAIL.toLowerCase())) && (
                <a
                  href="/admin"
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Admin Panel</span>
                </a>
              )}

            {user ? (
              <div className="relative flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition hover:border-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || "User"}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-civic-maroon text-[11px] font-bold text-white">
                      {(user.displayName || user.email || "U")[0].toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[85px] truncate">
                    {user.displayName || user.email?.split("@")[0]}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (auth) void signOut(auth);
                    setProfileMenuOpen(false);
                  }}
                  title="Sign Out"
                  className="inline-flex items-center gap-1 rounded-2xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 active:scale-95 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>
                    {language === "si"
                      ? "ඉවත්වන්න"
                      : language === "ta"
                        ? "வெளியேறு"
                        : "Sign Out"}
                  </span>
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView("services");
                        setDirectoryTab("saved");
                        setProfileMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Star className="h-3.5 w-3.5 text-amber-500" />
                      Saved Services ({savedIds.length})
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                aria-label="Sign In"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-civic-maroon px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-civic-maroonDark"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* All-Views Navigation Strip (Visible on Desktop AND Mobile Homepage) */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2 border-t border-slate-100/90 dark:border-slate-800">
          {navItems.map((nav) => {
            const NavIcon = nav.icon;
            const active = activeView === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveView(nav.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold transition ${
                  active
                    ? "bg-rose-50 text-[#8D153A] shadow-2xs ring-1 ring-rose-200/80 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200"
                }`}
              >
                <NavIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>{nav.label}</span>
              </button>
            );
          })}
        </div>
      </header>
      <HotlineBanner
        language={language}
        officeTips={initialData.office_tips}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-7">
        {activeView === "home" && (
          <LandingShowcase
            lang={language}
            services={services}
            user={user}
            isSignedIn={Boolean(user)}
            onExploreServices={() => {
              setActiveView("services");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onOpenAI={() => {
              setActiveView("assistant");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onSelectService={(serviceId) => {
              const found = services.find((s) => s.id === serviceId);
              setActiveView("services");
              if (found) {
                setSelectedService(found);
              }
            }}
            onNavigateTab={(tab) => {
              setActiveView(tab);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}

        {activeView === "ds-offices" && (
          <DsOfficesSection language={language} />
        )}

        {activeView === "news" && (
          <GovNewsSection
            language={language}
            onSelectServiceSlug={(slug) => {
              const found = services.find((s) => s.id === slug);
              setActiveView("services");
              if (found) {
                setSelectedService(found);
              }
            }}
          />
        )}

        {activeView === "services" && (
          <div className="space-y-5">
            {expiringAlerts.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950 shadow-2xs">
                <div className="font-semibold">
                  ⚠️{" "}
                  {expiringAlerts[0].daysLeft < 0
                    ? `Your ${expiringAlerts[0].type} (${expiringAlerts[0].label}) expired ${Math.abs(expiringAlerts[0].daysLeft)} days ago!`
                    : `Your ${expiringAlerts[0].type} (${expiringAlerts[0].label}) expires in ${expiringAlerts[0].daysLeft} days!`}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView("tools")}
                  className="rounded-xl bg-amber-500 px-3 py-1 text-[11px] font-extrabold text-slate-950 hover:bg-amber-400"
                >
                  View Tracker →
                </button>
              </div>
            )}

            <section className="animate-fade-up relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-xl space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-civic-maroon/10 px-3 py-1 text-[11px] font-bold tracking-wide text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{t.heroGreeting}</span>
                    </span>
                  </div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
                    {t.heroTitle}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                    {t.heroSubtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                      <ListChecks className="h-3.5 w-3.5 text-civic-maroon dark:text-amber-400" />
                      <strong>{services.length}</strong> {t.totalServicesLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveView("portals")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <strong>{uniquePortalCount}</strong>{" "}
                      {language === "si"
                        ? ".gov.lk වෙබ් අඩවි →"
                        : language === "ta"
                          ? ".gov.lk தளங்கள் →"
                          : ".gov.lk Portals →"}
                    </button>
                    <a
                      href="tel:1919"
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-700 transition hover:border-civic-maroon/40 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-amber-400/40"
                    >
                      <PhoneCall className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                      {t.statsHotline}
                    </a>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:items-end shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveView("assistant")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-civic-maroon px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all duration-200 hover:bg-civic-maroonDark active:scale-95 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 sm:text-sm"
                  >
                    <MessageSquareText className="h-4 w-4" />
                    <span>{t.heroAiCta}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const input = document.querySelector<HTMLInputElement>(
                        'input[type="search"], input[type="text"]'
                      );
                      input?.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });
                      input?.focus();
                    }}
                    className="group inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                  >
                    <Sparkles className="h-4 w-4 text-civic-maroon dark:text-amber-400" />
                    <span>
                      {language === "si"
                        ? "නව සේවාවක් එක් කරන්න"
                        : language === "ta"
                          ? "புதிய சேவையைச் சேர்க்கவும்"
                          : "Add New Service"}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>

              <div className="relative mt-5 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      {t.quickAccessLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Previous Quick Access Services"
                      disabled={quickAccessPage === 0}
                      onClick={() =>
                        setQuickAccessPage((p) => Math.max(0, p - 1))
                      }
                      className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-slate-300 hover:text-slate-900 active:scale-95 disabled:opacity-35 disabled:pointer-events-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white"
                    >
                      <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next Quick Access Services"
                      disabled={
                        quickAccessPage >=
                        Math.max(
                          1,
                          Math.ceil(quickAccessServices.length / 3)
                        ) -
                          1
                      }
                      onClick={() => {
                        const totalPages = Math.max(
                          1,
                          Math.ceil(quickAccessServices.length / 3)
                        );
                        setQuickAccessPage((p) =>
                          Math.min(totalPages - 1, p + 1)
                        );
                      }}
                      className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-slate-300 hover:text-slate-900 active:scale-95 disabled:opacity-35 disabled:pointer-events-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div
                  id="quick-access-scroll"
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                >
                  {quickAccessServices
                    .slice(quickAccessPage * 3, quickAccessPage * 3 + 3)
                    .map((svc) => {
                      const Icon = getCategoryTheme(svc.category).icon;
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => handleOpenService(svc)}
                          className="group flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-[11px] font-semibold text-slate-800 transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 active:scale-95 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-civic-maroon/10 text-civic-maroon transition group-hover:bg-civic-maroon group-hover:text-white dark:bg-amber-400/15 dark:text-amber-400 dark:group-hover:bg-amber-400 dark:group-hover:text-slate-950">
                              <Icon className="h-3 w-3" />
                            </span>
                            <span className="truncate">
                              {svc.title[language]}
                            </span>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-civic-maroon dark:group-hover:text-amber-400" />
                        </button>
                      );
                    })}
                </div>
              </div>
            </section>

            <div
              className="space-y-3 animate-fade-up rounded-3xl border border-slate-200/90 bg-white/95 p-3.5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 sm:p-4"
              style={{ animationDelay: "60ms" }}
            >
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isListening
                        ? language === "si"
                          ? "කතා කරන්න... (Listening...)"
                          : "Listening..."
                        : t.searchPlaceholder
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 py-3 pl-10 pr-16 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#8D153A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8D153A]/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-400 dark:focus:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={handleVoiceSearch}
                    title="Voice Search (Sinhala / Tamil / English)"
                    aria-label="Voice Search"
                    className={`absolute ${
                      searchQuery ? "right-9" : "right-2.5"
                    } top-1/2 -translate-y-1/2 rounded-full p-1.5 transition ${
                      isListening
                        ? "bg-rose-600 text-white animate-pulse"
                        : "text-slate-500 hover:bg-slate-200 hover:text-[#8D153A] dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-amber-300"
                    }`}
                  >
                    <Mic className="h-4 w-4" />
                  </button>

                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                      aria-label={t.clearSearch}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsFilterModalOpen(true)}
                  className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 sm:px-4 text-xs font-extrabold shadow-2xs transition active:scale-95 ${
                    activeFilterCount > 0 || sortBy !== "default"
                      ? "border-[#8D153A] bg-gradient-to-r from-[#8D153A] to-[#6B0F2B] text-white"
                      : "border-slate-200 bg-white text-slate-800 hover:border-[#8D153A]/40 hover:bg-rose-50/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-amber-400/50 dark:hover:bg-slate-700"
                  }`}
                >
                  <Filter className="h-4 w-4 shrink-0" />
                  <span>
                    {language === "si"
                      ? "පෙරහන්"
                      : language === "ta"
                        ? "வடிகட்டி"
                        : "Filters"}
                  </span>
                  {activeFilterCount > 0 && (
                    <span className="flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-white text-[10px] sm:text-[11px] font-extrabold text-[#8D153A]">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>

              <div className="relative flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Scroll categories left"
                  onClick={() => {
                    const el = document.getElementById("category-pills-strip");
                    el?.scrollBy({ left: -180, behavior: "smooth" });
                  }}
                  className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition hover:border-[#8D153A] hover:text-[#8D153A] active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                >
                  <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 rotate-180" />
                </button>

                <div
                  id="category-pills-strip"
                  className="flex flex-1 gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5 scroll-smooth"
                >
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setSelectedDepartment("all");
                      }}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-200 active:scale-95 ${
                        selectedCategory === cat.id
                          ? "bg-gradient-to-r from-[#8D153A] to-[#6B0F2B] text-white shadow-sm"
                          : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                          selectedCategory === cat.id
                            ? "bg-white/20 text-white"
                            : "bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {cat.count}
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  aria-label="Scroll categories right"
                  onClick={() => {
                    const el = document.getElementById("category-pills-strip");
                    el?.scrollBy({ left: 180, behavior: "smooth" });
                  }}
                  className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition hover:border-[#8D153A] hover:text-[#8D153A] active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                >
                  <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </div>

              {(activeFilterCount > 0 || sortBy !== "default") && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                      {filteredServices.length} / {services.length}
                    </span>

                    {selectedDepartment !== "all" && (
                      <button
                        type="button"
                        onClick={() => setSelectedDepartment("all")}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-200"
                      >
                        <Building2 className="h-3 w-3 shrink-0" />
                        <span className="max-w-[160px] truncate">
                          {departmentOptions.find(
                            (d) => d.key === selectedDepartment
                          )?.label || selectedDepartment}
                        </span>
                        <X className="h-3 w-3 shrink-0" />
                      </button>
                    )}

                    {serviceMode !== "all" && (
                      <button
                        type="button"
                        onClick={() => setServiceMode("all")}
                        className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-[#8D153A] hover:bg-rose-200"
                      >
                        <span>
                          {serviceMode === "online"
                            ? language === "si"
                              ? "මාර්ගගත සේවා"
                              : language === "ta"
                                ? "ஆன்லைன் சேவை"
                                : "Online Portal"
                            : language === "si"
                              ? "ආකෘති පත්‍ර ඇත"
                              : language === "ta"
                                ? "படிவங்கள் உள்ளன"
                                : "Forms Available"}
                        </span>
                        <X className="h-3 w-3" />
                      </button>
                    )}

                    {speedFilter !== "all" && (
                      <button
                        type="button"
                        onClick={() => setSpeedFilter("all")}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-200"
                      >
                        <span>
                          {speedFilter === "oneday"
                            ? language === "si"
                              ? "එක්දින සේවාව"
                              : language === "ta"
                                ? "ஒரு நாள் சேவை"
                                : "One-Day Service"
                            : language === "si"
                              ? "සති 1-2 ඇතුළත"
                              : language === "ta"
                                ? "1-2 வாரங்களுக்குள்"
                                : "Within 1-2 Weeks"}
                        </span>
                        <X className="h-3 w-3" />
                      </button>
                    )}

                    {freeOnly && (
                      <button
                        type="button"
                        onClick={() => setFreeOnly(false)}
                        className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-1 text-[11px] font-bold text-teal-900 hover:bg-teal-200"
                      >
                        <span>
                          {language === "si"
                            ? "නොමිලේ සේවා"
                            : language === "ta"
                              ? "இலவச சேவைகள்"
                              : "Free Services"}
                        </span>
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-[#8D153A] transition hover:bg-rose-100"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>
                      {language === "si"
                        ? "ඉවත් කරන්න"
                        : language === "ta"
                          ? "மீட்டமை"
                          : "Reset"}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {existingMatchNotice && (
              <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-2.5 text-xs font-semibold text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
                <span>✓ {existingMatchNotice}</span>
                <button
                  type="button"
                  onClick={() => setExistingMatchNotice(null)}
                  className="rounded-lg p-1 hover:bg-emerald-200/50 dark:hover:bg-emerald-900"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {searchQuery.trim().replace(/[^a-zA-Z0-9\u0D80-\u0DFF\u0B80-\u0BFF]/g, "").length >= 3 && !hasExactTitleMatch && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 shadow-xs dark:border-amber-500/30 dark:bg-slate-900">
                <p className="text-xs font-medium text-amber-900 dark:text-amber-200">
                  {language === "si"
                    ? `ලැයිස්තුවේ නැද්ද? "${searchQuery.trim()}" සඳහා නිල .gov.lk මාර්ගෝපදේශය සොයන්න`
                    : language === "ta"
                      ? `பட்டியலில் இல்லையா? "${searchQuery.trim()}" க்கான அதிகாரப்பூர்வ வழிகாட்டியைத் தேடுங்கள்`
                      : `Not in our list yet? Find the official .gov.lk guide for "${searchQuery.trim()}"`}
                </p>
                <button
                  type="button"
                  disabled={fetchingAiService}
                  onClick={() => void handleFetchAndAddService(searchQuery)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8D153A] to-[#EB7400] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-95 disabled:opacity-60"
                >
                  {fetchingAiService
                    ? discoverStatus || "Searching..."
                    : language === "si"
                      ? "AI මගින් සොයන්න"
                      : language === "ta"
                        ? "AI மூலம் தேடுங்கள்"
                        : "Explore with AI"}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white/90 p-2 shadow-xs backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/90">
              <div className="flex w-full items-center gap-1.5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setDirectoryTab("main")}
                  className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold transition ${
                    directoryTab === "main"
                      ? "bg-[#8D153A] text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {language === "si"
                    ? `ප්‍රධාන සේවා (${services.length})`
                    : language === "ta"
                      ? `முதன்மை சேவைகள் (${services.length})`
                      : `Main Services (${services.length})`}
                </button>

                <button
                  type="button"
                  onClick={() => setDirectoryTab("saved")}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                    directoryTab === "saved"
                      ? "bg-amber-500 text-slate-950 shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span>
                    {language === "si"
                      ? `සුරැකි (${savedServicesList.length})`
                      : language === "ta"
                        ? `சேமித்தவை (${savedServicesList.length})`
                        : `Saved (${savedServicesList.length})`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDirectoryTab("explored")}
                  className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold transition ${
                    directoryTab === "explored"
                      ? "bg-[#00534E] text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {language === "si"
                    ? `නව සේවාවන් (${pendingServices.length})`
                    : language === "ta"
                      ? `புதிய சேவைகள் (${pendingServices.length})`
                      : `Explored by Users (${pendingServices.length})`}
                </button>
              </div>
            </div>

            {directoryTab === "saved" ? (
              savedServicesList.length === 0 ? (
                <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-10 text-center shadow-xs space-y-2 dark:border-slate-800 dark:bg-slate-900/90">
                  <Star className="mx-auto h-8 w-8 text-amber-400" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    No saved services yet
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tap the Star (⭐) icon on any service card to bookmark it here for quick access.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {savedServicesList.map((service) => {
                    const theme = getCategoryTheme(service.category);
                    const Icon = theme.icon;
                    return (
                      <article
                        key={service.id}
                        onClick={() => handleOpenService(service)}
                        className="cursor-pointer rounded-3xl border border-amber-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md space-y-3 dark:border-amber-500/40 dark:bg-slate-900"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${theme.iconBg}`}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <span className="truncate text-xs font-bold text-[#00534E] dark:text-teal-300">
                              {service.department[language] || service.department.en}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => toggleSaveService(e, service.id)}
                            className="rounded-xl bg-amber-50 p-2 text-amber-500 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-950"
                            title="Remove from Saved"
                          >
                            <Star className="h-4 w-4 fill-amber-400" />
                          </button>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                          {service.title[language] || service.title.en}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2 dark:text-slate-400">
                          {service.summary[language] || service.summary.en}
                        </p>
                      </article>
                    );
                  })}
                </div>
              )
            ) : directoryTab === "explored" ? (
              pendingServices.length === 0 ? (
                <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-10 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    No user-explored services pending verification yet. Search
                    for any missing service above to discover and add it here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {pendingServices.map((svc) => (
                    <div
                      key={svc.id}
                      onClick={() => handleOpenService(svc)}
                      className="cursor-pointer flex flex-col justify-between rounded-3xl border border-emerald-200/80 bg-white/95 p-5 shadow-xs transition hover:shadow-md dark:border-emerald-800/60 dark:bg-slate-900"
                    >
                      <div className="space-y-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                          Community Explored • Pending Verification
                        </span>
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                          {svc.title[language] || svc.title.en}
                        </h3>
                        {svc.raw_user_query && (
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Searched via: &ldquo;{svc.raw_user_query}&rdquo;
                          </p>
                        )}
                        <p className="text-xs font-semibold text-[#00534E] dark:text-teal-300">
                          {svc.department[language] || svc.department.en}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : filteredServices.length === 0 ? (
              <div className="animate-fade-up rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-md p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  {t.noResults}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {searchQuery.trim().replace(/[^a-zA-Z0-9\u0D80-\u0DFF\u0B80-\u0BFF]/g, "").length >= 3 && (
                    <button
                      type="button"
                      disabled={fetchingAiService}
                      onClick={() => void handleFetchAndAddService(searchQuery)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8D153A] to-[#EB7400] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-95 disabled:opacity-60"
                    >
                      {fetchingAiService ? (
                        <span>
                          {discoverStatus ||
                            "Finding official .gov.lk procedure & forms..."}
                        </span>
                      ) : (
                        <span>
                          {language === "si"
                            ? `"${searchQuery.trim()}" සේවාව සොයන්න`
                            : language === "ta"
                              ? `"${searchQuery.trim()}" சேவையைக் கண்டறியவும்`
                              : `Discover "${searchQuery.trim()}" Guide`}
                        </span>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 active:scale-95"
                  >
                    {t.clearSearch}
                  </button>
                </div>
                {discoverError && (
                  <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    {discoverError}
                  </p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredServices.map((service, idx) => {
                  const theme = getCategoryTheme(service.category);
                  const Icon = theme.icon;
                  const isSaved = savedIds.includes(service.id);
                  const allDocIds = [
                    ...service.required_documents.originals.map((d) => d.id),
                    ...service.required_documents.certified_photocopies.map(
                      (d) => d.id
                    ),
                  ];
                  const readyCount = allDocIds.filter(
                    (id) => checkedDocs[id]
                  ).length;
                  const pct =
                    allDocIds.length > 0
                      ? Math.round((readyCount / allDocIds.length) * 100)
                      : 0;
                  const isReady =
                    allDocIds.length > 0 && readyCount === allDocIds.length;
                  const primaryFee =
                    service.official_fees_lkr?.[language]?.[0] ?? "";
                  const portalHref =
                    service.official_portal_url ||
                    service.online_service?.online_url;

                  return (
                    <article
                      key={service.id}
                      style={{ animationDelay: `${(idx + 1) * 40}ms` }}
                      onClick={() => handleOpenService(service)}
                      className="animate-fade-up group relative cursor-pointer overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] active:scale-[0.99] flex flex-col justify-between dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40"
                    >
                      <div
                        className={`h-1.5 w-full bg-gradient-to-r ${theme.topBar}`}
                      />

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${theme.iconBg}`}
                              >
                                <Icon className="h-5 w-5" />
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold min-w-0 ${theme.pillBg}`}
                              >
                                <ShieldCheck className="h-3 w-3 shrink-0" />
                                <span className="truncate">
                                  {service.department[language] ||
                                    service.department.en}
                                </span>
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => toggleSaveService(e, service.id)}
                              aria-label={isSaved ? "Remove bookmark" : "Save service"}
                              className={`shrink-0 rounded-xl p-2 transition active:scale-90 ${
                                isSaved
                                  ? "bg-amber-50 text-amber-500 dark:bg-amber-950/60"
                                  : "text-slate-300 hover:bg-slate-100 hover:text-amber-500 dark:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-amber-400"
                              }`}
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  isSaved ? "fill-amber-400" : ""
                                }`}
                              />
                            </button>
                          </div>

                          <h3 className="mt-3.5 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#8D153A] dark:text-slate-100 dark:group-hover:text-amber-300">
                            {service.title[language] || service.title.en}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2 dark:text-slate-400">
                            {service.summary[language] || service.summary.en}
                          </p>
                        </div>

                        <div className="mt-4 space-y-3">
                          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              <ListChecks className="h-3 w-3 text-[#8D153A] dark:text-rose-400" />
                              {allDocIds.length} {t.docsCountLabel}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              <FileCheck2 className="h-3 w-3 text-[#00534E] dark:text-teal-400" />
                              {service.step_by_step_process?.length ?? 0}{" "}
                              {t.stepsCountLabel}
                            </span>
                            {portalHref && (
                              <a
                                href={portalHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                              >
                                <Globe className="h-3 w-3" />
                                <span>
                                  {language === "si"
                                    ? "නිල වෙබ් අඩවිය ↗"
                                    : language === "ta"
                                      ? "அதிகாரப்பூர்வ தளம் ↗"
                                      : "Official Portal ↗"}
                                </span>
                              </a>
                            )}
                          </div>

                          <div className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-[#00534E] dark:text-teal-400 shrink-0" />
                              <span className="truncate font-medium">
                                {service.estimated_processing_time?.[language] ??
                                  ""}
                              </span>
                            </div>
                            {primaryFee && (
                              <div className="flex items-center gap-1.5">
                                <Coins className="h-3.5 w-3.5 text-[#EB7400] dark:text-amber-400 shrink-0" />
                                <span className="truncate font-medium">
                                  {primaryFee}
                                </span>
                              </div>
                            )}
                          </div>

                          <div
                            className={`rounded-2xl p-3 transition-colors ${
                              isReady
                                ? "bg-emerald-50 border border-emerald-200 dark:border-emerald-800/60 dark:bg-emerald-950/40"
                                : "bg-slate-50/90 border border-slate-100 dark:border-slate-800 dark:bg-slate-800/60"
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] font-semibold">
                              <span
                                className={
                                  isReady
                                    ? "text-emerald-900 dark:text-emerald-300"
                                    : "text-slate-700 dark:text-slate-300"
                                }
                              >
                                {readyCount}/{allDocIds.length} {t.docsReady}
                              </span>
                              <span
                                className={
                                  isReady
                                    ? "text-emerald-700 font-bold dark:text-emerald-300"
                                    : "text-[#00534E] dark:text-teal-300"
                                }
                              >
                                {isReady ? t.allReadyBadge : `${pct}%`}
                              </span>
                            </div>
                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#00534E] via-emerald-500 to-teal-400 transition-all duration-500 ease-out"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-0.5 text-xs font-bold text-[#8D153A] dark:text-amber-400">
                            <span>{t.viewChecklist}</span>
                            <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeView === "assistant" && (
          <AiAssistantView
            language={language}
            checkedDocs={checkedDocs}
            onToggleDoc={handleToggleDoc}
            queuedPrompt={queuedPrompt}
            onConsumeQueuedPrompt={() => setQueuedPrompt(null)}
            onServiceCached={handleServiceCached}
          />
        )}

        {activeView === "portals" && (
          <PortalsView
            language={language}
            sources={dynamicVerifiedSources}
            disclaimer={initialData.metadata.disclaimer[language]}
          />
        )}

        {activeView === "tools" && <CitizenToolsView language={language} />}

        {activeView === "hotlines" && (
          <HotlinesView
            language={language}
            services={[...services, ...pendingServices]}
          />
        )}
      </main>

      {isFilterModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-[2px] sm:items-center sm:p-4 animate-fade-in"
          onClick={() => setIsFilterModalOpen(false)}
        >
          <div
            className="flex max-h-[90dvh] w-full max-w-xl flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl overflow-hidden animate-sheet-up dark:border dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-[#8D153A] to-[#6B0F2B] px-5 py-4 text-white dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Filter className="h-5 w-5 text-[#FFBE29]" />
                <div>
                  <h3 className="text-sm font-extrabold sm:text-base">
                    {language === "si"
                      ? "සේවා පෙරහන් සහ පෙළගැස්වීම"
                      : language === "ta"
                        ? "சேவை வடிகட்டி & வரிசைப்படுத்தல்"
                        : "Filter & Sort Services"}
                  </h3>
                  <p className="text-[11px] text-rose-100">
                    {language === "si"
                      ? `සේවා ${services.length} න් ${filteredServices.length} ක් ගැලපේ`
                      : language === "ta"
                        ? `${services.length} சேவைகளில் ${filteredServices.length} பொருந்துகிறது`
                        : `${filteredServices.length} of ${services.length} services match`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="rounded-xl bg-white/15 p-2 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <BookOpenCheck className="h-3.5 w-3.5 text-[#8D153A] dark:text-amber-400" />
                  <span>
                    {language === "si"
                      ? "ප්‍රවර්ගය (Category)"
                      : language === "ta"
                        ? "பிரிவு (Category)"
                        : "Category"}
                  </span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setSelectedDepartment("all");
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                        selectedCategory === cat.id
                          ? "bg-[#8D153A] text-white shadow-xs"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className="opacity-75 text-[10px]">({cat.count})</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <ArrowUpDown className="h-3.5 w-3.5 text-[#8D153A] dark:text-amber-400" />
                  <span>
                    {language === "si"
                      ? "පෙළගැස්වීම (Sort Order)"
                      : language === "ta"
                        ? "வரிசைப்படுத்தல் (Sort Order)"
                        : "Sort Order"}
                  </span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: "default",
                        label:
                          language === "si"
                            ? "නිර්දේශිත"
                            : language === "ta"
                              ? "பரிந்துரைக்கப்பட்டவை"
                              : "Recommended",
                      },
                      {
                        id: "az",
                        label:
                          language === "si"
                            ? "නම අනුව (A → Z)"
                            : language === "ta"
                              ? "பெயர் (A → Z)"
                              : "Name (A → Z)",
                      },
                      {
                        id: "docs",
                        label:
                          language === "si"
                            ? "අඩුම ලියකියවිලි"
                            : language === "ta"
                              ? "குறைந்த ஆவணங்கள்"
                              : "Fewest Documents",
                      },
                      {
                        id: "readiness",
                        label:
                          language === "si"
                            ? "සූදානම් ප්‍රතිශතය %"
                            : language === "ta"
                              ? "ஆவண தயார்நிலை %"
                              : "Checklist Progress %",
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortBy(opt.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition ${
                        sortBy === opt.id
                          ? "border-[#8D153A] bg-rose-50 text-[#8D153A] dark:border-amber-400 dark:bg-amber-400/15 dark:text-amber-300"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <Zap className="h-3.5 w-3.5 text-amber-500" />
                  <span>
                    {language === "si"
                      ? "සේවා වර්ගය සහ වේගය"
                      : language === "ta"
                        ? "சேவை வகை & வேகம்"
                        : "Service Type & Processing Speed"}
                  </span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setServiceMode((m) => (m === "online" ? "all" : "online"))
                    }
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      serviceMode === "online"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    }`}
                  >
                    <Wifi className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      {language === "si"
                        ? "මාර්ගගත (Online) සේවා"
                        : language === "ta"
                          ? "ஆன்லைன் சேவை"
                          : "Online Portal Available"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setServiceMode((m) => (m === "forms" ? "all" : "forms"))
                    }
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      serviceMode === "forms"
                        ? "border-indigo-600 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    }`}
                  >
                    <Download className="h-4 w-4 shrink-0 text-indigo-600" />
                    <span>
                      {language === "si"
                        ? "බාගත හැකි ආකෘති පත්‍ර"
                        : language === "ta"
                          ? "பதிவிறக்க படிவங்கள்"
                          : "Downloadable Forms"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setSpeedFilter((s) => (s === "oneday" ? "all" : "oneday"))
                    }
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      speedFilter === "oneday"
                        ? "border-amber-500 bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    }`}
                  >
                    <Zap className="h-4 w-4 shrink-0 text-amber-500" />
                    <span>
                      {language === "si"
                        ? "එක්දින සේවාව"
                        : language === "ta"
                          ? "ஒரு நாள் சேவை"
                          : "One-Day / Same-Day"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFreeOnly((v) => !v)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      freeOnly
                        ? "border-teal-600 bg-teal-50 text-teal-900 dark:bg-teal-950/60 dark:text-teal-300"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    }`}
                  >
                    <Coins className="h-4 w-4 shrink-0 text-teal-600" />
                    <span>
                      {language === "si"
                        ? "නොමිලේ සේවා"
                        : language === "ta"
                          ? "இலவச சேவைகள்"
                          : "Free / No Gov Fee"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <Building2 className="h-3.5 w-3.5 text-[#00534E] dark:text-teal-400" />
                  <span>
                    {language === "si"
                      ? `අමාත්‍යාංශය / දෙපාර්තමේන්තුව (${departmentOptions.length})`
                      : language === "ta"
                        ? `அமைச்சு / திணைக்களம் (${departmentOptions.length})`
                        : `Ministry / Department (${departmentOptions.length})`}
                  </span>
                </label>

                <input
                  type="text"
                  value={deptSearchTerm}
                  onChange={(e) => setDeptSearchTerm(e.target.value)}
                  placeholder={
                    language === "si"
                      ? "අමාත්‍යාංශය හෝ දෙපාර්තමේන්තුව සොයන්න..."
                      : language === "ta"
                        ? "அமைச்சு அல்லது திணைக்களத்தைத் தேடுங்கள்..."
                        : "Search ministry or department..."
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#00534E] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
                />

                <div className="max-h-48 overflow-y-auto rounded-2xl border border-slate-200 divide-y divide-slate-100 dark:border-slate-700 dark:divide-slate-800">
                  <button
                    type="button"
                    onClick={() => setSelectedDepartment("all")}
                    className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-bold ${
                      selectedDepartment === "all"
                        ? "bg-emerald-50 text-[#00534E] dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span>
                      {language === "si"
                        ? "සියලුම දෙපාර්තමේන්තු සහ අමාත්‍යාංශ"
                        : language === "ta"
                          ? "அனைத்து திணைக்களங்கள் & அமைச்சுகள்"
                          : "All Departments & Ministries"}
                    </span>
                    {selectedDepartment === "all" && (
                      <Check className="h-4 w-4" />
                    )}
                  </button>

                  {filteredDepartmentOptions.map((dept) => (
                    <button
                      key={dept.key}
                      type="button"
                      onClick={() => setSelectedDepartment(dept.key)}
                      className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs ${
                        selectedDepartment === dept.key
                          ? "bg-emerald-50 font-bold text-[#00534E] dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="leading-snug">{dept.label}</span>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {dept.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {language === "si"
                    ? "සියල්ල ඉවත් කරන්න"
                    : language === "ta"
                      ? "மீட்டமை"
                      : "Reset All"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="flex-1 rounded-xl bg-gradient-to-r from-[#8D153A] to-[#6B0F2B] px-5 py-2.5 text-xs font-extrabold text-white shadow-md hover:opacity-95"
              >
                {language === "si"
                  ? `සේවා ${filteredServices.length} ක් පෙන්වන්න`
                  : language === "ta"
                    ? `${filteredServices.length} சேவைகளைக் காட்டு`
                    : `Show ${filteredServices.length} Services`}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedService && (
        <ServiceDetailDrawer
          service={selectedService}
          language={language}
          checkedDocs={checkedDocs}
          onToggleDoc={handleToggleDoc}
          onResetServiceDocs={handleResetServiceDocs}
          onServiceUpdated={(updated) => {
              const normalizedUpdated = normalizeServiceTranslations(updated);
              setServices((prev) =>
                prev.map((s) =>
                  s.id === normalizedUpdated.id ? normalizedUpdated : s
                )
              );
              setSelectedService(normalizedUpdated);
            }}
          onClose={() => setSelectedService(null)}
          onAskAi={handleAskAiFromService}
        />
      )}
      <AuthModal
        open={authModalOpen}
        lang={language}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
      />
      <AppUpdateBanner language={language} />
    </div>
  );
}
