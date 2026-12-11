import type { Metadata } from "next";
import Link from "next/link";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://govguide.lk"
).replace(/\/+$/, "");
const DISPLAY_DOMAIN = SITE_URL.replace(/^https?:\/\//, "");

export const metadata: Metadata = {
  title: "About Us & Contact",
  description:
    "Learn about GovGuide, our mission to make Sri Lankan public services accessible in English, Sinhala, and Tamil, and how to contact us.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-10 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#8D153A] dark:text-amber-400">
              Our Mission
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              About GovGuide
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            ← Back to Home
          </Link>
        </div>

        <section className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <p>
            <strong>GovGuide</strong> ({DISPLAY_DOMAIN}) was created with a
            simple goal: to help every Sri Lankan citizen prepare for government
            services without confusion, repeated office visits, or missing
            documents.
          </p>
          <p>
            Whether you are applying for a National Identity Card (NIC),
            renewing a Passport or Driving License, requesting a certified Birth
            Certificate, or locating your nearest Divisional Secretariat office,
            GovGuide organizes official requirements into clear, interactive
            checklists in <strong>English, සිංහල, and தமிழ்</strong>.
          </p>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
            <strong>Important Notice:</strong> GovGuide is an independent
            community initiative and is not an official government entity. For
            official inquiries, please contact the Sri Lanka Government
            Information Center (GIC) by dialing <strong>1919</strong>.
          </div>

          <h2 className="pt-2 text-base font-bold text-slate-900 dark:text-white">
            Contact &amp; Feedback
          </h2>
          <p>
            Have a suggestion, found an outdated government fee, or want to
            request a new service guide? Reach out to our team:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Official Website:</strong>{" "}
              <a
                href={SITE_URL}
                className="font-semibold text-[#8D153A] underline dark:text-amber-400"
              >
                {DISPLAY_DOMAIN}
              </a>
            </li>
            <li>
              <strong>Email:</strong>{" "}
              <a
                href="mailto:contact.govguide@gmail.com"
                className="font-semibold text-[#8D153A] underline dark:text-amber-400"
              >
                contact.govguide@gmail.com
              </a>
            </li>
            <li>
              <strong>Location:</strong> Sri Lanka
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
