import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadKnowledgeBase } from "@/lib/services";

export function generateStaticParams() {
  const kb = loadKnowledgeBase();
  return kb.services.map((service) => ({
    slug: service.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const kb = loadKnowledgeBase();
  const service = kb.services.find((s) => s.id === slug);

  if (!service) {
    return {
      title: "Service Not Found — GovGuide",
    };
  }

  return {
    title: `${service.title.en} — GovGuide Sri Lanka`,
    description: service.summary.en,
    alternates: {
      canonical: `https://govguide.app/services/${service.id}`,
    },
    openGraph: {
      title: `${service.title.en} — GovGuide`,
      description: service.summary.en,
      url: `https://govguide.app/services/${service.id}`,
      type: "article",
    },
  };
}

export default async function ServiceDetailSeoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const kb = loadKnowledgeBase();
  const service = kb.services.find((s) => s.id === slug);

  if (!service) {
    notFound();
  }

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: service.title.en,
    description: service.summary.en,
    step: (service.step_by_step_process || []).map((st) => ({
      "@type": "HowToStep",
      position: st.step,
      name: st.office.en,
      text: st.instruction.en,
    })),
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />

      <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131A2A]">
        <p className="text-xs font-bold uppercase tracking-wider text-[#8D153A] dark:text-amber-400">
          {service.department.en}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 sm:text-3xl">
          {service.title.en}
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          {service.title.si} • {service.title.ta}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          {service.summary.en}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/?search=${encodeURIComponent(service.title.en)}`}
            className="inline-flex items-center rounded-xl bg-[#8D153A] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#6B0F2B] dark:bg-amber-500 dark:text-slate-950"
          >
            Open Interactive Checklist →
          </Link>
          {service.official_portal_url && (
            <a
              href={service.official_portal_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs font-bold text-zinc-800 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-zinc-100"
            >
              Official .gov.lk Portal ↗
            </a>
          )}
        </div>
      </div>

      <section className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131A2A]">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
          Required Documents
        </h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
          {(service.required_documents?.originals || []).map((doc) => (
            <li key={doc.id}>{doc.label.en}</li>
          ))}
          {(service.required_documents?.certified_photocopies || []).map((doc) => (
            <li key={doc.id}>{doc.label.en} (Photocopy)</li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131A2A]">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
          Step-by-Step Procedure
        </h2>
        <ol className="mt-3 space-y-3">
          {(service.step_by_step_process || []).map((st) => (
            <li
              key={st.step}
              className="rounded-2xl border border-stone-100 bg-stone-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <p className="text-xs font-bold text-[#8D153A] dark:text-amber-400">
                Step {st.step}: {st.office.en}
              </p>
              <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
                {st.instruction.en}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131A2A]">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
          Official Fees (LKR) &amp; Processing Time
        </h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
          {(service.official_fees_lkr?.en || []).map((fee, idx) => (
            <li key={idx}>{fee}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
          Estimated Processing Time: {service.estimated_processing_time.en}
        </p>
      </section>
    </main>
  );
}
