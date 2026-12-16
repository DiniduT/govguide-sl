import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadKnowledgeBase } from "@/lib/services";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const kb = loadKnowledgeBase();
  return kb.services.map((service) => ({
    slug: service.id,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const kb = loadKnowledgeBase();
  const service = kb.services.find((s) => s.id === slug);

  if (!service) {
    return { title: "Service Not Found | GovGuide LK" };
  }

  const title = `${service.title.en} (${service.title.si}) — Documents, Fees & Steps | GovGuide LK`;
  const description = `${service.summary.en} Department: ${service.department.en}. Processing time: ${service.estimated_processing_time.en}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://govguide.app{service.id}`,
    },
    openGraph: {
      title,
      description,
      url: `https://govguide.app{service.id}`,
      siteName: "GovGuide LK",
      type: "article",
    },
  };
}

export default async function ServiceSeoPage({ params }: PageProps) {
  const { slug } = await params;
  const kb = loadKnowledgeBase();
  const service = kb.services.find((s) => s.id === slug);

  if (!service) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: service.title.en,
    description: service.summary.en,
    totalTime: service.estimated_processing_time.en,
    supply: [
      ...service.required_documents.originals.map((d) => ({
        "@type": "HowToSupply",
        name: d.label.en,
      })),
      ...service.required_documents.certified_photocopies.map((d) => ({
        "@type": "HowToSupply",
        name: d.label.en,
      })),
    ],
    step: service.step_by_step_process.map((s) => ({
      "@type": "HowToStep",
      position: s.step,
      name: s.office.en,
      text: s.instruction.en,
    })),
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4 dark:border-slate-800">
        <Link
          href="/"
          className="text-sm font-extrabold text-[#8D153A] hover:underline dark:text-amber-400"
        >
          ← GovGuide LK Home
        </Link>
        <Link
          href={`/?search=${encodeURIComponent(service.title.en)}`}
          className="rounded-xl bg-[#8D153A] px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 dark:bg-amber-500 dark:text-slate-950"
        >
          Open Interactive Checklist →
        </Link>
      </nav>

      <header className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131A2A] space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#00534E] dark:text-teal-300">
          {service.department.en} • {service.department.si}
        </p>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          {service.title.en}
        </h1>
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
          {service.title.si} | {service.title.ta}
        </p>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {service.summary.en}
        </p>
      </header>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131A2A] space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Required Documents (අවශ්‍ය ලේඛන)
        </h2>

        {service.required_documents.originals.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8D153A] dark:text-amber-400">
              Original Documents
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
              {service.required_documents.originals.map((doc) => (
                <li key={doc.id}>
                  <strong>{doc.label.en}</strong> — {doc.label.si}
                </li>
              ))}
            </ul>
          </div>
        )}

        {service.required_documents.certified_photocopies.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#00534E] dark:text-teal-300">
              Certified Photocopies
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
              {service.required_documents.certified_photocopies.map((doc) => (
                <li key={doc.id}>
                  <strong>{doc.label.en}</strong> — {doc.label.si}
                </li>
              ))}
            </ul>
          </div>
        )}

        {service.required_documents.photo_specifications?.en && (
          <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
            <strong>Photo Specifications:</strong>{" "}
            {service.required_documents.photo_specifications.en}
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131A2A] space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Step-by-Step Procedure (පියවරෙන් පියවර ක්‍රියාපටිපාටිය)
        </h2>
        <ol className="space-y-3">
          {service.step_by_step_process.map((step) => (
            <li
              key={step.step}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <p className="text-xs font-extrabold text-[#8D153A] dark:text-amber-400">
                Step {step.step}: {step.office.en} ({step.office.si})
              </p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                {step.instruction.en}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {step.instruction.si}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131A2A]">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Official Fees (රජයේ ගාස්තු)
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700 dark:text-slate-300">
            {service.official_fees_lkr.en.map((fee, i) => (
              <li key={i}>{fee}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131A2A] space-y-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Processing Time & Official Portal
          </h3>
          <p className="text-xs text-slate-700 dark:text-slate-300">
            {service.estimated_processing_time.en}
          </p>
          {service.official_portal_url && (
            <a
              href={service.official_portal_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs font-bold text-emerald-700 underline dark:text-emerald-400"
            >
              Visit Official Portal ({service.official_portal_url}) ↗
            </a>
          )}
        </div>
      </section>
    </main>
  );
}
