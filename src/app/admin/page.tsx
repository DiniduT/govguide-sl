"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  serverTimestamp,
  orderBy,
  query,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { ServiceRecord } from "@/lib/types";

const ADMIN_EMAILS = [
  (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").toLowerCase(),
  "dinidut20@gmail.com",
].filter(Boolean);

interface FeedbackItem {
  id: string;
  rating?: number;
  comment?: string;
  email?: string;
}

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "explored" | "services" | "announcement" | "feedback"
  >("explored");

  const [exploredServices, setExploredServices] = useState<
    Array<ServiceRecord & { raw_user_query?: string }>
  >([]);
  const [approvedServices, setApprovedServices] = useState<ServiceRecord[]>([]);
  const [titleEn, setTitleEn] = useState("");
  const [titleSi, setTitleSi] = useState("");
  const [titleTa, setTitleTa] = useState("");
  const [category, setCategory] = useState("identity-civil");
  const [fee, setFee] = useState("");
  const [officialUrl, setOfficialUrl] = useState("https://www.gov.lk");
  const [saving, setSaving] = useState(false);

  const [bannerActive, setBannerActive] = useState(false);
  const [bannerTextEn, setBannerTextEn] = useState("");
  const [bannerTextSi, setBannerTextSi] = useState("");

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const isAdmin =
    !!user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  const loadAdminData = useCallback(async () => {
    if (!db) return;
    try {
      const expSnap = await getDocs(collection(db, "discovered_services"));
      setExploredServices(
        expSnap.docs.map((d) => ({
          ...(d.data() as ServiceRecord & { raw_user_query?: string }),
          id: d.id,
        }))
      );

      const srvSnap = await getDocs(collection(db, "services"));
      setApprovedServices(
        srvSnap.docs.map((d) => ({
          ...(d.data() as ServiceRecord),
          id: d.id,
        }))
      );

      const fbQuery = query(
        collection(db, "feedback"),
        orderBy("createdAt", "desc")
      );
      const fbSnap = await getDocs(fbQuery).catch(() =>
        getDocs(collection(db!, "feedback"))
      );
      setFeedbacks(
        fbSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<FeedbackItem, "id">),
        }))
      );
    } catch (err) {
      console.error("Failed to load admin data:", err);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    void loadAdminData();
  }, [isAdmin, loadAdminData]);

  async function handleGoogleLogin() {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }

  async function handleApproveExplored(
    svc: ServiceRecord & { raw_user_query?: string }
  ) {
    if (!db) return;
    setSaving(true);
    try {
      const { raw_user_query: _unused, ...cleanService } = svc;
      await setDoc(doc(db, "services", svc.id), {
        ...cleanService,
        verifiedByAdmin: true,
        approvedAt: serverTimestamp(),
      });
      await deleteDoc(doc(db, "discovered_services", svc.id));
      await loadAdminData();
      alert(`Approved "${svc.title?.en || svc.id}" into Main Services!`);
    } catch (err) {
      alert("Error approving service. Check Firestore Rules.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleRejectExplored(id: string) {
    if (!db || !confirm("Reject and delete this explored service?")) return;
    await deleteDoc(doc(db, "discovered_services", id));
    await loadAdminData();
  }

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    if (!titleEn.trim() || !db) return;
    setSaving(true);
    try {
      const slug = titleEn
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
      const newRecord = {
        id: `${slug}-${Date.now()}`,
        category,
        last_verified_date: new Date().toISOString().split("T")[0],
        title: {
          en: titleEn.trim(),
          si: titleSi.trim() || titleEn.trim(),
          ta: titleTa.trim() || titleEn.trim(),
        },
        department: {
          en: "Government of Sri Lanka",
          si: "ශ්‍රී ලංකා රජය",
          ta: "இலங்கை அரசாங்கம்",
        },
        summary: {
          en: titleEn.trim(),
          si: titleSi.trim() || titleEn.trim(),
          ta: titleTa.trim() || titleEn.trim(),
        },
        official_portal_url: officialUrl.trim() || "https://www.gov.lk",
        estimated_processing_time: {
          en: "Refer Official Portal",
          si: "නිල වෙබ් අඩවිය බලන්න",
          ta: "அதிகாரப்பூர்வ தளத்தைப் பார்க்கவும்",
        },
        official_fees_lkr: {
          en: [fee.trim() || "Refer Official Portal"],
          si: [fee.trim() || "නිල වෙබ් අඩවිය බලන්න"],
          ta: [fee.trim() || "அதிகாரப்பூர்வ தளத்தைப் பார்க்கவும்"],
        },
        required_documents: {
          originals: [],
          certified_photocopies: [],
          photo_specifications: { en: "", si: "", ta: "" },
        },
        step_by_step_process: [],
      } as ServiceRecord;

      await setDoc(doc(db, "services", newRecord.id), newRecord);
      setTitleEn("");
      setTitleSi("");
      setTitleTa("");
      setFee("");
      await loadAdminData();
      alert("Service published to Main Services!");
    } catch (err) {
      alert("Error saving service. Check Firestore Rules.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteApproved(id: string) {
    if (!db || !confirm("Delete this service?")) return;
    await deleteDoc(doc(db, "services", id));
    await loadAdminData();
  }

  async function handleSaveAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    try {
      await setDoc(doc(db, "announcements", "global"), {
        active: bannerActive,
        textEn: bannerTextEn.trim(),
        textSi: bannerTextSi.trim(),
        updatedAt: serverTimestamp(),
      });
      alert("Announcement updated!");
    } catch (err) {
      alert("Error updating announcement.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm font-semibold text-slate-600">
        Checking Admin Access...
      </div>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-bold uppercase tracking-wider text-[#8D153A]">
            GovGuide Administration
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            Admin Sign In
          </h1>
          <button
            onClick={() => void handleGoogleLogin()}
            className="mt-6 w-full rounded-xl bg-[#8D153A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#73102f]"
          >
            Sign in with Google
          </button>
          <Link
            href="/"
            className="mt-4 inline-block text-xs font-semibold text-slate-500 hover:underline"
          >
            ← Back to GovGuide Home
          </Link>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
        <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm dark:border-red-900/40 dark:bg-slate-900">
          <h1 className="text-xl font-extrabold text-red-600">Access Denied</h1>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            Signed in as: <strong>{user.email}</strong>
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => auth && void signOut(auth)}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white"
            >
              Sign Out
            </button>
            <Link
              href="/"
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700"
            >
              Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
            ADMIN ACCESS ACTIVE
          </span>
          <h1 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            GovGuide Admin Dashboard
          </h1>
          <p className="text-xs text-slate-500">Signed in as {user.email}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            View Live Site
          </Link>
          <button
            onClick={() => auth && void signOut(auth)}
            className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["explored", `Explored Services (${exploredServices.length})`],
            ["services", `Approved Services (${approvedServices.length})`],
            ["announcement", "Site Announcement"],
            ["feedback", `User Feedback (${feedbacks.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === key
                ? "bg-[#8D153A] text-white"
                : "bg-white text-slate-700 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Explored Services Approval */}
      {activeTab === "explored" && (
        <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Pending User-Explored Services ({exploredServices.length})
            </h2>
            <p className="text-xs text-slate-500">
              Review AI-discovered services searched by users. Approving moves
              the service into the live Main Services directory.
            </p>
          </div>

          {exploredServices.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500 dark:bg-slate-800/50">
              No pending explored services waiting for approval.
            </p>
          ) : (
            <div className="space-y-3">
              {exploredServices.map((svc) => (
                <div
                  key={svc.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200/80 bg-amber-50/30 p-4 sm:flex-row sm:items-center dark:border-amber-500/30 dark:bg-slate-800/60"
                >
                  <div className="space-y-1">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {svc.title?.en || svc.id}
                    </h3>
                    {svc.title?.si && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {svc.title.si}
                      </p>
                    )}
                    <p className="text-[11px] font-semibold text-[#00534E] dark:text-teal-300">
                      {svc.department?.en} •{" "}
                      {svc.official_fees_lkr?.en?.[0] || "Fee N/A"}
                    </p>
                    {svc.raw_user_query && (
                      <p className="text-[11px] text-slate-500">
                        User Query: &ldquo;{svc.raw_user_query}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleApproveExplored(svc)}
                      className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-2xs hover:bg-emerald-700 disabled:opacity-50"
                    >
                      ✓ Approve &amp; Publish
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleRejectExplored(svc.id)}
                      className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Approved Services */}
      {activeTab === "services" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <form
            onSubmit={handleAddService}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Add New Service Directly
            </h2>
            <input
              required
              placeholder="Service Title (English)"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="සේවාවේ නම (සිංහල)"
              value={titleSi}
              onChange={(e) => setTitleSi(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="சேவையின் பெயர் (தமிழ்)"
              value={titleTa}
              onChange={(e) => setTitleTa(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="identity-civil">Identity &amp; Civil</option>
              <option value="vehicles">Vehicles &amp; Driving</option>
              <option value="business-tax">Business &amp; Tax</option>
              <option value="land-utilities">Land &amp; Utilities</option>
              <option value="welfare-education">Welfare &amp; Education</option>
              <option value="health-environment">Health &amp; Environment</option>
              <option value="employment-legal">Employment &amp; Legal</option>
            </select>
            <input
              placeholder="Fee (e.g., Rs. 10,000 Normal)"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="Official .gov.lk URL"
              value={officialUrl}
              onChange={(e) => setOfficialUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#8D153A] py-2.5 text-xs font-bold text-white hover:bg-[#73102f] disabled:opacity-50"
            >
              {saving ? "Saving..." : "+ Publish Service"}
            </button>
          </form>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Approved Firestore Services ({approvedServices.length})
            </h2>
            {approvedServices.length === 0 ? (
              <p className="text-xs text-slate-500">
                No approved Firestore services yet.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {approvedServices.map((srv) => (
                  <li
                    key={srv.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs dark:border-slate-800"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {srv.title?.en}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {srv.category} • {srv.official_fees_lkr?.en?.[0]}
                      </p>
                    </div>
                    <button
                      onClick={() => void handleDeleteApproved(srv.id)}
                      className="rounded-lg bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Site Announcement */}
      {activeTab === "announcement" && (
        <form
          onSubmit={handleSaveAnnouncement}
          className="mt-6 max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Top Site Announcement Banner
          </h2>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={bannerActive}
              onChange={(e) => setBannerActive(e.target.checked)}
            />
            Show Announcement Banner on Live Site
          </label>
          <input
            placeholder="Announcement Message (English)"
            value={bannerTextEn}
            onChange={(e) => setBannerTextEn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            placeholder="නිවේදනය (සිංහල)"
            value={bannerTextSi}
            onChange={(e) => setBannerTextSi(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#8D153A] px-5 py-2.5 text-xs font-bold text-white"
          >
            {saving ? "Saving..." : "Save Announcement"}
          </button>
        </form>
      )}

      {/* Tab 4: User Feedback */}
      {activeTab === "feedback" && (
        <div className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            User Ratings &amp; Feedback
          </h2>
          {feedbacks.length === 0 ? (
            <p className="text-xs text-slate-500">No feedback submitted yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {feedbacks.map((fb) => (
                <li
                  key={fb.id}
                  className="rounded-xl border border-slate-100 p-3.5 text-xs dark:border-slate-800"
                >
                  <p className="font-bold">
                    Rating: {fb.rating ?? "N/A"} / 5{" "}
                    <span className="font-normal text-slate-500">
                      ({fb.email || "Anonymous"})
                    </span>
                  </p>
                  <p className="mt-1 text-slate-700 dark:text-slate-300">
                    {fb.comment || "No comment"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </main>
  );
}
