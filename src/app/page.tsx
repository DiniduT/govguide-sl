import type { Metadata } from "next";
import { loadKnowledgeBase } from "@/lib/services";
import { GovGuideApp } from "@/components/GovGuideApp";

export const metadata: Metadata = {
  title:
    "GovGuide — Sri Lankan Government Service, Form & Document Checklist Guide",
  description:
    "GovGuide is Sri Lanka's free trilingual AI-powered public service guide in English, Sinhala, and Tamil. Find verified .gov.lk document checklists, fees, forms, and office locations for NIC, Passport, Driving License, Birth Certificate, Police Clearance, Divisional Secretariat, Postal Codes, Holidays, and 1919 GIC support.",
};

export default function HomePage() {
  const knowledgeBase = loadKnowledgeBase();
  return <GovGuideApp initialData={knowledgeBase} />;
}
