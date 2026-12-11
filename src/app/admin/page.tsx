"use client";

import { useCallback, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import {
  CalendarDays,
  CheckCircle2,
  ListChecks,
  Loader2,
  LogOut,
  Megaphone,
  MessageSquareHeart,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import { auth, db, googleProvider } from "@/lib/firebase";

const ADMIN_EMAIL = (
  process.env.NEXT_PUBLIC_ADMIN_EMAIL || "contact.govguide@gmail.com"
).toLowerCase();

interface AdminService {
  id: string;
  active: boolean;
  title: { en: string; si: string; ta: string };
  department: { en: string; si: string; ta: string };
  summary: { en: string; si: string; ta: string };
  official_portal_url: string;
  fee_en: string;
  fee_si: string;
  fee_ta: string;
}

interface HolidayItem {
  id: string;
  date: string;
  name: string;
  type: string;
}

interface RatingItem {
  uid: string;
  displayName: string;
  rating: number;
  comment: string;
  resolved?: boolean;
}

export default function AdminDashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [tab, setTab] = useState<"services" | "announcements" | "ratings">(
    "services"
  );
  const [toast, setToast] = useState<string | null>(null);

  // Services state
  const [services, setServices] = useState<AdminService[]>([]);
  const [translating, setTranslating] = useState(false);
  const [svcForm, setSvcForm] = useState({
    id: "",
    titleEn: "",
    titleSi: "",
    titleTa: "",
    deptEn: "",
    deptSi: "",
    deptTa: "",
    summaryEn: "",
    summarySi: "",
    summaryTa: "",
    feeEn: "",
    feeSi: "",
    feeTa: "",
    portalUrl: "https://gic.gov.lk",
    active: true,
  });

  // Announcements & Holidays state
  const [announcement, setAnnouncement] = useState({
    active: false,
    en: "",
    si: "",
    ta: "",
  });
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [holidayForm, setHolidayForm] = useState({
    date: "",
    name: "",
    type: "Public & Bank Holiday",
  });

  // Ratings state
  const [ratings, setRatings] = useState<RatingItem[]>([]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const isAdmin = Boolean(
    user?.email && user.email.toLowerCase() === ADMIN_EMAIL
  );

  const loadAllData = useCallback(async () => {
    if (!db || !isAdmin) return;
    try {
      const [svcSnap, annSnap, holSnap, ratSnap] = await Promise.all([
        getDocs(collection(db, "services")),
        getDoc(doc(db, "announcements", "banner")),
        getDocs(collection(db, "holidays")),
        getDocs(query(collection(db, "ratings"), orderBy("createdAt", "desc"))),
      ]);

      setServices(
        svcSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdminService, "id">),
        }))
      );

      if (annSnap.exists()) {
        const a = annSnap.data() as {
          active?: boolean;
          en?: string;
          si?: string;
          ta?: string;
        };
        setAnnouncement({
          active: Boolean(a.active),
          en: a.en || "",
          si: a.si || "",
          ta: a.ta || "",
        });
      }

      setHolidays(
        holSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<HolidayItem, "id">),
        }))
      );

      setRatings(
        ratSnap.docs.map((d) => ({
          uid: d.id,
          ...(d.data() as Omit<RatingItem, "uid">),
        }))
      );
    } catch {
      notify("Failed to load Firestore data.");
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) void loadAllData();
  }, [isAdmin, loadAllData]);

  async function handleGoogleSignIn() {
    if (!auth || !googleProvider) return;
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      notify("Google Sign-In failed.");
    }
  }

  async function handleAutoTranslate() {
    if (!svcForm.titleEn.trim()) {
      notify("Enter English Title first.");
      return;
    }
    setTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: svcForm.titleEn,
          department: svcForm.deptEn,
          summary: svcForm.summaryEn,
          fee: svcForm.feeEn,
        }),
      });
      if (!res.ok) throw new Error("Translate failed");
      const data = (await res.json()) as {
        si?: { title?: string; department?: string; summary?: string; fee?: string };
        ta?: { title?: string; department?: string; summary?: string; fee?: string };
      };
      setSvcForm((prev) => ({
        ...prev,
        titleSi: data.si?.title || prev.titleSi,
        deptSi: data.si?.department || prev.deptSi,
        summarySi: data.si?.summary || prev.summarySi,
        feeSi: data.si?.fee || prev.feeSi,
        titleTa: data.ta?.title || prev.titleTa,
        deptTa: data.ta?.department || prev.deptTa,
        summaryTa: data.ta?.summary || prev.summaryTa,
        feeTa: data.ta?.fee || prev.feeTa,
      }));
      notify("Auto-translated to Sinhala & Tamil!");
    } catch {
      notify("Auto-translate failed.");
    } finally {
      setTranslating(false);
    }
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    if (!db || !svcForm.titleEn.trim()) return;
    const id =
      svcForm.id.trim() ||
      svcForm.titleEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const payload: Omit<AdminService, "id"> = {
      active: svcForm.active,
      title: {
        en: svcForm.titleEn.trim(),
        si: svcForm.titleSi.trim() || svcForm.titleEn.trim(),
        ta: svcForm.titleTa.trim() || svcForm.titleEn.trim(),
      },
      department: {
        en: svcForm.deptEn.trim() || "Government Department",
        si: svcForm.deptSi.trim() || svcForm.deptEn.trim(),
        ta: svcForm.deptTa.trim() || svcForm.deptEn.trim(),
      },
      summary: {
        en: svcForm.summaryEn.trim(),
        si: svcForm.summarySi.trim() || svcForm.summaryEn.trim(),
        ta: svcForm.summaryTa.trim() || svcForm.summaryEn.trim(),
      },
      official_portal_url: svcForm.portalUrl.trim() || "https://gic.gov.lk",
      fee_en: svcForm.feeEn.trim(),
      fee_si: svcForm.feeSi.trim(),
      fee_ta: svcForm.feeTa.trim(),
    };
    await setDoc(doc(db, "services", id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    notify("Service saved to Firestore!");
    setSvcForm({
      id: "",
      titleEn: "",
      titleSi: "",
      titleTa: "",
      deptEn: "",
      deptSi: "",
      deptTa: "",
      summaryEn: "",
      summarySi: "",
      summaryTa: "",
      feeEn: "",
      feeSi: "",
      feeTa: "",
      portalUrl: "https://gic.gov.lk",
      active: true,
    });
    void loadAllData();
  }

  async function toggleServiceActive(svc: AdminService) {
    if (!db) return;
    await setDoc(
      doc(db, "services", svc.id),
      { active: !svc.active, updatedAt: serverTimestamp() },
      { merge: true }
    );
    void loadAllData();
  }

  async function saveAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!db) return;
    await setDoc(doc(db, "announcements", "banner"), {
      ...announcement,
      updatedAt: serverTimestamp(),
    });
    notify("Announcement updated!");
  }

  async function addHoliday(e: React.FormEvent) {
    e.preventDefault();
    if (!db || !holidayForm.date || !holidayForm.name.trim()) return;
    await setDoc(doc(db, "holidays", holidayForm.date), {
      date: holidayForm.date,
      name: holidayForm.name.trim(),
      type: holidayForm.type,
    });
    setHolidayForm({ date: "", name: "", type: "Public & Bank Holiday" });
    notify("Holiday added!");
    void loadAllData();
  }

  async function deleteHoliday(id: string) {
    if (!db) return;
    await deleteDoc(doc(db, "holidays", id));
    void loadAllData();
  }

  async function toggleResolveRating(r: RatingItem) {
    if (!db) return;
    await setDoc(
      doc(db, "ratings", r.uid),
      { resolved: !r.resolved },
      { merge: true }
    );
    void loadAllData();
  }

  async function deleteRating(uid: string) {
    if (!db) return;
    await deleteDoc(doc(db, "ratings", uid));
    notify("Rating deleted.");
    void loadAllData();
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] dark:bg-[#090D16]">
        <Loader2 className="h-6 w-6 animate-spin text-[#8D153A]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4 dark:bg-[#090D16]">
        <div className="w-full max-w-sm rounded-3xl border border-stone-200/80 bg-white p-6 text-center shadow-lg dark:border-slate-800 dark:bg-[#131A2A]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8D153A]/10 text-[#8D153A] dark:bg-amber-400/15 dark:text-amber-300">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-zinc-900 dark:text-zinc-100">
            GovGuide Admin Panel
          </h1>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Sign in with the authorized administrator Google account.
          </p>
          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            className="mt-5 w-full rounded-xl bg-[#8D153A] py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#6B0F2B] dark:bg-amber-500 dark:text-slate-950"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4 dark:bg-[#090D16]">
        <div className="w-full max-w-sm rounded-3xl border border-rose-200 bg-white p-6 text-center shadow-lg dark:border-rose-900/50 dark:bg-[#131A2A]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Access Denied
          </h1>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Signed in as <strong>{user.email}</strong>. This account is not
            authorized to access the GovGuide Admin Panel.
          </p>
          <button
            type="button"
            onClick={() => auth && void signOut(auth)}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white dark:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-4 pb-16 dark:bg-[#090D16] sm:p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#131A2A]">
          <div>
            <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              GovGuide Admin Panel
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={() => auth && void signOut(auth)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-zinc-700 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-zinc-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </header>

        {toast && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
            {toast}
          </div>
        )}

        {/* Admin Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("services")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "services"
                ? "bg-[#8D153A] text-white dark:bg-amber-500 dark:text-slate-950"
                : "border border-stone-200 bg-white text-zinc-700 dark:border-slate-800 dark:bg-[#131A2A] dark:text-zinc-300"
            }`}
          >
            <ListChecks className="h-4 w-4" />
            Manage Services ({services.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("announcements")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "announcements"
                ? "bg-[#8D153A] text-white dark:bg-amber-500 dark:text-slate-950"
                : "border border-stone-200 bg-white text-zinc-700 dark:border-slate-800 dark:bg-[#131A2A] dark:text-zinc-300"
            }`}
          >
            <Megaphone className="h-4 w-4" />
            Announcements &amp; Holidays
          </button>
          <button
            type="button"
            onClick={() => setTab("ratings")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "ratings"
                ? "bg-[#8D153A] text-white dark:bg-amber-500 dark:text-slate-950"
                : "border border-stone-200 bg-white text-zinc-700 dark:border-slate-800 dark:bg-[#131A2A] dark:text-zinc-300"
            }`}
          >
            <MessageSquareHeart className="h-4 w-4" />
            User Feedback &amp; Ratings ({ratings.length})
          </button>
        </div>

        {/* TAB 1: Manage Services */}
        {tab === "services" && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveService}
              className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131A2A]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Add / Edit Service in Firestore
                </h2>
                <button
                  type="button"
                  disabled={translating}
                  onClick={() => void handleAutoTranslate()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
                >
                  {translating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Auto-Translate with AI
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Title (English) *"
                  required
                  value={svcForm.titleEn}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, titleEn: e.target.value })
                  }
                  className="h-10 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
                />
                <input
                  type="text"
                  placeholder="Department (English)"
                  value={svcForm.deptEn}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, deptEn: e.target.value })
                  }
                  className="h-10 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
                />
                <input
                  type="text"
                  placeholder="Title (Sinhala)"
                  value={svcForm.titleSi}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, titleSi: e.target.value })
                  }
                  className="h-10 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
                />
                <input
                  type="text"
                  placeholder="Title (Tamil)"
                  value={svcForm.titleTa}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, titleTa: e.target.value })
                  }
                  className="h-10 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
                />
                <input
                  type="text"
                  placeholder="Official .gov.lk URL"
                  value={svcForm.portalUrl}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, portalUrl: e.target.value })
                  }
                  className="h-10 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
                />
                <input
                  type="text"
                  placeholder="Official Fee (English)"
                  value={svcForm.feeEn}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, feeEn: e.target.value })
                  }
                  className="h-10 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8D153A] px-4 py-2 text-xs font-bold text-white hover:bg-[#6B0F2B]"
              >
                <Plus className="h-4 w-4" />
                Save Service
              </button>
            </form>

            <div className="space-y-2">
              {services.map((svc) => (
                <div
                  key={svc.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200/80 bg-white p-4 dark:border-slate-800 dark:bg-[#131A2A]"
                >
                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {svc.title?.en}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {svc.official_portal_url}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void toggleServiceActive(svc)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                      svc.active
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {svc.active ? "Active" : "Inactive"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: Announcements & Holidays */}
        {tab === "announcements" && (
          <div className="grid gap-6 md:grid-cols-2">
            <form
              onSubmit={saveAnnouncement}
              className="space-y-3 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131A2A]"
            >
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Top Site Announcement Banner
              </h2>
              <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={announcement.active}
                  onChange={(e) =>
                    setAnnouncement({ ...announcement, active: e.target.checked })
                  }
                />
                Banner Active
              </label>
              <input
                type="text"
                placeholder="Announcement (English)"
                value={announcement.en}
                onChange={(e) =>
                  setAnnouncement({ ...announcement, en: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
              />
              <input
                type="text"
                placeholder="Announcement (Sinhala)"
                value={announcement.si}
                onChange={(e) =>
                  setAnnouncement({ ...announcement, si: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
              />
              <input
                type="text"
                placeholder="Announcement (Tamil)"
                value={announcement.ta}
                onChange={(e) =>
                  setAnnouncement({ ...announcement, ta: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#8D153A] px-4 py-2 text-xs font-bold text-white"
              >
                Save Announcement
              </button>
            </form>

            <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131A2A]">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                <CalendarDays className="h-4 w-4 text-[#8D153A] dark:text-amber-400" />
                Public Holidays
              </h2>
              <form onSubmit={addHoliday} className="flex gap-2">
                <input
                  type="date"
                  required
                  value={holidayForm.date}
                  onChange={(e) =>
                    setHolidayForm({ ...holidayForm, date: e.target.value })
                  }
                  className="h-10 rounded-xl border border-stone-200 bg-stone-50 px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
                />
                <input
                  type="text"
                  required
                  placeholder="Holiday name"
                  value={holidayForm.name}
                  onChange={(e) =>
                    setHolidayForm({ ...holidayForm, name: e.target.value })
                  }
                  className="h-10 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-zinc-100"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#8D153A] px-3 text-xs font-bold text-white"
                >
                  Add
                </button>
              </form>

              <div className="space-y-2">
                {holidays.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-xl border border-stone-100 bg-stone-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <span>
                      <strong>{h.date}</strong> — {h.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => void deleteHoliday(h.id)}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: User Feedback & Ratings */}
        {tab === "ratings" && (
          <div className="space-y-3">
            {ratings.length === 0 ? (
              <div className="rounded-2xl border border-stone-200/80 bg-white p-8 text-center text-xs text-zinc-500 dark:border-slate-800 dark:bg-[#131A2A]">
                No user ratings submitted yet.
              </div>
            ) : (
              ratings.map((r) => (
                <div
                  key={r.uid}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 dark:border-slate-800 dark:bg-[#131A2A]"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {r.displayName}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-500">
                        {r.rating} <Star className="h-3 w-3 fill-amber-400" />
                      </span>
                      {r.resolved && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Resolved
                        </span>
                      )}
                    </div>
                    {r.comment && (
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                        {r.comment}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleResolveRating(r)}
                      className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-zinc-700 dark:border-slate-700 dark:text-zinc-200"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      {r.resolved ? "Unresolve" : "Resolve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteRating(r.uid)}
                      className="rounded-xl border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
