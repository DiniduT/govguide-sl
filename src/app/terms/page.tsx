import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service & Disclaimer",
  description:
    "Terms of Service and official disclaimer for GovGuide SL Sri Lankan Citizen Guide.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-10 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#8D153A] dark:text-amber-400">
              Legal &amp; Disclaimer
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Terms of Service
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            ← Back to Home
          </Link>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Last Updated: December 2026
        </p>

        <section className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using GovGuide SL (
            <strong>https://govguide-sl.vercel.app</strong>), you agree to be
            bound by these Terms of Service. If you do not agree, please
            discontinue use of the platform.
          </p>

          <h2 className="pt-2 text-base font-bold text-slate-900 dark:text-white">
            2. Non-Government Informational Purpose Only
          </h2>
          <p>
            GovGuide SL is an independent informational tool designed to
            simplify public service procedures in Sri Lanka. While we strive to
            keep document checklists, stamp duties, processing times, and
            department contacts accurate based on official{" "}
            <code>.gov.lk</code> sources, government regulations and fees can
            change without prior notice.
          </p>
          <p>
            Always confirm final requirements with the relevant Sri Lankan
            government department or by calling the{" "}
            <strong>Government Information Center (1919)</strong> before
            traveling or making official payments.
          </p>

          <h2 className="pt-2 text-base font-bold text-slate-900 dark:text-white">
            3. AI Assistant Limitations
          </h2>
          <p>
            Our AI Guide provides automated guidance for convenience only and
            does not constitute legal, financial, or official government advice.
          </p>

          <h2 className="pt-2 text-base font-bold text-slate-900 dark:text-white">
            4. Limitation of Liability
          </h2>
          <p>
            GovGuide SL and its creators shall not be held liable for any
            delays, rejected applications, financial loss, or inconvenience
            arising from reliance on information published on this website.
          </p>
        </section>
      </div>
    </main>
  );
}
