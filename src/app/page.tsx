import { loadKnowledgeBase } from "@/lib/services";
import { GovGuideApp } from "@/components/GovGuideApp";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const knowledgeBase = loadKnowledgeBase();
  return <GovGuideApp initialData={knowledgeBase} />;
}
