import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for GovGuide SL — how we handle user data, cookies, local storage, and third-party services.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-10 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#8D153A] dark:text-amber-400">
              Legal &amp; Compliance
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Privacy Policy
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
            1. Overview &amp; Independent Status
          </h2>
          <p>
            GovGuide SL (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) operates{" "}
            <strong>https://govguide-sl.vercel.app</strong>. We are an
            independent civic information platform created to help citizens of
            Sri Lanka understand public service requirements. We are not
            affiliated with, endorsed by, or an official agency of the
            Government of Sri Lanka.
          </p>

          <h2 className="pt-2 text-base font-bold text-slate-900 dark:text-white">
            2. Information We Collect
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Local Browser Storage:</strong> Your checklist progress,
              saved bookmarks, preferred language (English, Sinhala, or Tamil),
              and theme settings are stored locally on your device.
            </li>
            <li>
              <strong>Optional Account Data:</strong> If you choose to sign in
              to sync your progress across devices, we store your email address
              and basic profile identifier securely via authentication services.
            </li>
            <li>
              <strong>AI Assistant Queries:</strong> Questions typed into the AI
              Guide are processed solely to generate helpful responses. Please
              do not enter sensitive personal details such as your NIC number,
              passport number, or passwords into the AI chat.
            </li>
          </ul>

          <h2 className="pt-2 text-base font-bold text-slate-900 dark:text-white">
            3. Cookies &amp; Google AdSense Advertising
          </h2>
          <p>
            We may use cookies and third-party advertising partners, including{" "}
            <strong>Google AdSense</strong>, to display relevant advertisements
            and measure site traffic. Google uses advertising cookies (such as
            the DoubleClick cookie) to serve ads based on your prior visits to
            this website or other websites on the internet.
          </p>
          <p>
            You may opt out of personalized advertising at any time by visiting{" "}
            <a
              href="https://google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#8D153A] underline dark:text-amber-400"
            >
              Google Ads Settings
            </a>
            .
          </p>

          <h2 className="pt-2 text-base font-bold text-slate-900 dark:text-white">
            4. External Official Links (.gov.lk)
          </h2>
          <p>
            Our guides link directly to official Sri Lankan government portals
            (such as <code>gov.lk</code> and <code>gic.gov.lk</code>). Once you
            leave GovGuide SL, your interactions are governed by the privacy
            policies of those respective official websites.
          </p>

          <h2 className="pt-2 text-base font-bold text-slate-900 dark:text-white">
            5. Contact Us
          </h2>
          <p>
            If you have questions about this Privacy Policy or wish to request
            data deletion, please contact us at{" "}
            <a
              href="mailto:contact.govguide@gmail.com"
              className="font-semibold text-[#8D153A] underline dark:text-amber-400"
            >
              contact.govguide@gmail.com
            </a>{" "}
            or visit our{" "}
            <Link
              href="/about"
              className="font-semibold text-[#8D153A] underline dark:text-amber-400"
            >
              About &amp; Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
