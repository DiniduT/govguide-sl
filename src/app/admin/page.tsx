"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Lock,
  LogOut,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import type { ServiceRecord } from "@/lib/types";

type PendingItem = ServiceRecord & { raw_user_query?: string };

export default function AdminDashboardPage() {
  const [passwordInput, setPasswordInput] = useState("");
  const [adminPassword, setAdminPassword] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<"pending" | "main">("pending");
  const [pendingServices, setPendingServices] = useState<PendingItem[]>([]);
  const [mainServices, setMainServices] = useState<ServiceRecord[]>([]);
  const [mainSearch, setMainSearch] = useState("");

  // Pending edit state
  const [editingPendingId, setEditingPendingId] = useState<string | null>(null);
  const [editingPendingTitle, setEditingPendingTitle] = useState("");

  // Main service edit state
  const [editingMainId, setEditingMainId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    titleEn: "",
    titleSi: "",
    titleTa: "",
    departmentEn: "",
    summaryEn: "",
    portalUrl: "",
    processingTimeEn: "",
  });

  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  function showToast(msg: string) {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 3500);
  }

  async function verifyAndLoad(pass: string) {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/pending-services", {
        headers: { "x-admin-password": pass },
      });
      const data = await res.json();
      if (data.authorized) {
        setAdminPassword(pass);
        setPendingServices(data.services || []);
        setMainServices(data.mainServices || []);
        try {
          window.sessionStorage.setItem("govguide_admin_pass", pass);
        } catch {}
      } else {
        setAuthError("Invalid Admin Password. Access denied.");
        setAdminPassword(null);
        try {
          window.sessionStorage.removeItem("govguide_admin_pass");
        } catch {}
      }
    } catch {
      setAuthError("Could not verify credentials.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem("govguide_admin_pass");
      if (saved) {
        void verifyAndLoad(saved);
      }
    } catch {}
  }, []);

  async function handleApprove(id: string) {
    if (!adminPassword) return;
    const editedTitle =
      editingPendingId === id && editingPendingTitle.trim()
        ? editingPendingTitle.trim()
        : undefined;

    const res = await fetch("/api/pending-services", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPassword,
      },
      body: JSON.stringify({ action: "approve", id, editedTitle }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setPendingServices((prev) => prev.filter((s) => s.id !== id));
      if (Array.isArray(data.mainServices)) {
        setMainServices(data.mainServices);
      } else if (data.approvedService) {
        setMainServices((prev) => [data.approvedService, ...prev]);
      }
      setEditingPendingId(null);
      setEditingPendingTitle("");
      showToast("Approved and added to Main Services!");
    }
  }

  async function handleRemovePending(id: string) {
    if (!adminPassword) return;
    const res = await fetch("/api/pending-services", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPassword,
      },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setPendingServices((prev) => prev.filter((s) => s.id !== id));
      showToast("Removed from Pending Queue.");
    }
  }

  function startEditMain(svc: ServiceRecord) {
    setEditingMainId(svc.id);
    setEditForm({
      titleEn: svc.title.en || "",
      titleSi: svc.title.si || "",
      titleTa: svc.title.ta || "",
      departmentEn: svc.department.en || "",
      summaryEn: svc.summary.en || "",
      portalUrl: svc.official_portal_url || "",
      processingTimeEn: svc.estimated_processing_time?.en || "",
    });
  }

  async function handleSaveMainEdit(id: string) {
    if (!adminPassword) return;
    const res = await fetch("/api/pending-services", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPassword,
      },
      body: JSON.stringify({
        action: "update_main",
        id,
        updates: editForm,
      }),
    });
    const data = await res.json();
    if (res.ok && data.success && data.updatedService) {
      setMainServices((prev) =>
        prev.map((s) => (s.id === id ? data.updatedService : s))
      );
      setEditingMainId(null);
      showToast("Main Service updated successfully!");
    }
  }

  async function handleDeleteMain(id: string, title: string) {
    if (!adminPassword) return;
    if (!window.confirm(`Are you sure you want to delete "${title}" from Main Services?`)) {
      return;
    }
    const res = await fetch("/api/pending-services", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPassword,
      },
      body: JSON.stringify({ action: "delete_main", id }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setMainServices((prev) => prev.filter((s) => s.id !== id));
      showToast("Service deleted from Main Services.");
    }
  }

  const filteredMain = useMemo(() => {
    const q = mainSearch.trim().toLowerCase();
    if (!q) return mainServices;
    return mainServices.filter(
      (s) =>
        s.title.en.toLowerCase().includes(q) ||
        s.title.si.toLowerCase().includes(q) ||
        s.title.ta.toLowerCase().includes(q) ||
        s.department.en.toLowerCase().includes(q)
    );
  }, [mainServices, mainSearch]);

  if (!adminPassword) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void verifyAndLoad(passwordInput);
          }}
          className="w-full max-w-md space-y-5 rounded-3xl border border-slate-200 bg-white p-8 shadow-xl"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8D153A] text-white">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                GovGuide SL — Admin Portal
              </h1>
              <p className="text-xs text-slate-500">
                Restricted backend management console
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Admin Password
            </label>
            <input
              type="password"
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter ADMIN_PASSWORD from .env.local"
              className="mt-1.5 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-[#8D153A] focus:bg-white focus:outline-none"
            />
          </div>

          {authError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-[#8D153A] to-[#6B0F2B] py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Unlock Admin Dashboard"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8D153A] text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                GovGuide SL — Backend Admin Console
              </h1>
              <p className="text-xs text-slate-500">
                Main Services: <strong>{mainServices.length}</strong> • Pending Review:{" "}
                <strong>{pendingServices.length}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              View Public Site
            </a>
            <button
              type="button"
              onClick={() => {
                setAdminPassword(null);
                try {
                  window.sessionStorage.removeItem("govguide_admin_pass");
                } catch {}
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("pending")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === "pending"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Pending Review ({pendingServices.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("main")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === "main"
                ? "bg-[#00534E] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Edit Main Services ({mainServices.length})
          </button>
        </div>

        {statusBanner && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
            {statusBanner}
          </div>
        )}

        {/* TAB 1: PENDING SERVICES */}
        {activeTab === "pending" && (
          <div className="space-y-4">
            {pendingServices.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                No pending services waiting for approval.
              </div>
            ) : (
              pendingServices.map((svc) => (
                <div
                  key={svc.id}
                  className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                >
                  <div className="space-y-1">
                    {editingPendingId === svc.id ? (
                      <input
                        type="text"
                        value={editingPendingTitle}
                        onChange={(e) => setEditingPendingTitle(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900"
                      />
                    ) : (
                      <h3 className="text-base font-extrabold text-slate-900">
                        {svc.title.en}
                      </h3>
                    )}
                    <p className="text-xs text-slate-600">
                      {svc.title.si} • {svc.title.ta}
                    </p>
                    {svc.raw_user_query && (
                      <p className="text-[11px] text-slate-400">
                        User Query: &ldquo;{svc.raw_user_query}&rdquo;
                      </p>
                    )}
                    <p className="text-xs font-semibold text-[#00534E]">
                      {svc.department.en}
                    </p>
                    {svc.official_portal_url && (
                      <a
                        href={svc.official_portal_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        <span>{svc.official_portal_url}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (editingPendingId === svc.id) {
                          setEditingPendingId(null);
                        } else {
                          setEditingPendingId(svc.id);
                          setEditingPendingTitle(svc.title.en);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>
                        {editingPendingId === svc.id ? "Done Editing" : "Edit Name"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleApprove(svc.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Approve &amp; Add to Main Services</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleRemovePending(svc.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: EDIT MAIN SERVICES */}
        {activeTab === "main" && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={mainSearch}
                onChange={(e) => setMainSearch(e.target.value)}
                placeholder="Search Main Services to edit (by name or department)..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 shadow-2xs focus:border-[#00534E] focus:outline-none"
              />
            </div>

            {filteredMain.map((svc) => {
              const isEditing = editingMainId === svc.id;
              return (
                <div
                  key={svc.id}
                  className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-500">
                            Title (English)
                          </label>
                          <input
                            type="text"
                            value={editForm.titleEn}
                            onChange={(e) =>
                              setEditForm({ ...editForm, titleEn: e.target.value })
                            }
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-500">
                            Title (සිංහල)
                          </label>
                          <input
                            type="text"
                            value={editForm.titleSi}
                            onChange={(e) =>
                              setEditForm({ ...editForm, titleSi: e.target.value })
                            }
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-500">
                            Title (தமிழ்)
                          </label>
                          <input
                            type="text"
                            value={editForm.titleTa}
                            onChange={(e) =>
                              setEditForm({ ...editForm, titleTa: e.target.value })
                            }
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="text-[11px] font-bold text-slate-500">
                            Department / Ministry (English)
                          </label>
                          <input
                            type="text"
                            value={editForm.departmentEn}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                departmentEn: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-500">
                            Official Portal URL
                          </label>
                          <input
                            type="text"
                            value={editForm.portalUrl}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                portalUrl: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-500">
                          Summary (English)
                        </label>
                        <textarea
                          rows={2}
                          value={editForm.summaryEn}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              summaryEn: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-500">
                          Estimated Processing Time (English)
                        </label>
                        <input
                          type="text"
                          value={editForm.processingTimeEn}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              processingTimeEn: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => void handleSaveMainEdit(svc.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Save Changes</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingMainId(null)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Cancel</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <h3 className="text-sm font-extrabold text-slate-900">
                          {svc.title.en}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {svc.title.si} • {svc.title.ta}
                        </p>
                        <p className="text-xs font-semibold text-[#00534E]">
                          {svc.department.en} • {svc.official_portal_url}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditMain(svc)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleDeleteMain(svc.id, svc.title.en)
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
