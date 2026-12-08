import fs from "node:fs";
import path from "node:path";
import type {
  ChatChecklistItem,
  ChatResponsePayload,
  Language,
  ServiceRecord,
  ServicesKnowledgeBase,
} from "./types";

const DATA_PATH = path.join(process.cwd(), "data", "services.json");

/**
 * Reads the local structured knowledge base from /data/services.json.
 * Reading dynamically allows new services added to services.json to take effect immediately.
 */
export interface GroundingChunkLike {
  web?: { uri?: string; title?: string };
}

/**
 * Prioritizes verified .gov.lk deep Downloads/Forms subpages from groundingChunks,
 * otherwise preserves valid candidateUrl without overwriting with a generic fallback.
 */
export function sanitizeDownloadUrl(
  candidateUrl: string,
  groundingChunks: GroundingChunkLike[] = []
): string {
  const isValidHttpUrl = (raw: string): boolean => {
    try {
      const parsed = new URL(raw);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  };

  const keywords = ["download", "form", "application", "pages_e", ".pdf"];
  for (const chunk of groundingChunks) {
    const uri = chunk.web?.uri;
    if (!uri) continue;
    try {
      const parsed = new URL(uri);
      const isRoot =
        (parsed.pathname === "" || parsed.pathname === "/") && !parsed.search;
      const lower = (parsed.pathname + parsed.search).toLowerCase();
      if (
        parsed.hostname.endsWith(".gov.lk") &&
        !isRoot &&
        isValidHttpUrl(uri) &&
        keywords.some((kw) => lower.includes(kw))
      ) {
        return uri;
      }
    } catch {
      // Ignore malformed chunk URI
    }
  }

  if (candidateUrl && isValidHttpUrl(candidateUrl)) {
    return candidateUrl;
  }

  return "";
}

export function loadKnowledgeBase(): ServicesKnowledgeBase {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as ServicesKnowledgeBase;
}

/**
 * Appends or updates a verified service record in /data/services.json
 * so newly discovered .gov.lk services are cached locally for instant future access.
 */
export function saveServiceToKnowledgeBase(newService: ServiceRecord): void {
  const kb = loadKnowledgeBase();
  const exists = kb.services.some((s) => s.id === newService.id);
  if (exists) {
    kb.services = kb.services.map((s) =>
      s.id === newService.id ? newService : s
    );
  } else {
    kb.services.push(newService);
  }
  kb.metadata.last_updated = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(DATA_PATH, JSON.stringify(kb, null, 2), "utf-8");
}

const OUT_OF_SCOPE_PHRASES = [
  "marriage certificate",
  "death certificate",
  "visa",
  "විවාහ සහතික",
  "මරණ සහතික",
  "திருமணச் சான்றிதழ்",
  "இறப்புச் சான்றிதழ்",
];

const SERVICE_KEYWORDS: Record<string, string[]> = {
  "nic-application": [
    "nic",
    "identity card",
    "national id",
    "drp",
    "grama niladhari",
    "lost nic",
    "හැඳුනුම්පත",
    "ජාතික හැඳුනුම්පත්",
    "ග්‍රාම නිලධාරී",
    "அடையாள அட்டை",
    "தேசிய அடையாள",
    "கிராம நிலதாரி",
  ],
  "passport-all-countries": [
    "passport",
    "immigration",
    "emigration",
    "k-35a",
    "k35a",
    "විදේශ ගමන් බලපත්‍ර",
    "ගමන් බලපත්‍ර",
    "ආගමන",
    "கடவுச்சீட்டு",
    "குடிவரவு",
  ],
  "birth-certificate-copy": [
    "birth certificate",
    "birth",
    "b-63",
    "b63",
    "ebmd",
    "e-bmd",
    "rgd",
    "registrar general",
    "උප්පැන්න",
    "රෙජිස්ට්‍රාර්",
    "பிறப்பு",
    "பிறப்புச் சான்றிதழ்",
    "பதிவாளர்",
  ],
  "driving-license-renewal": [
    "driving license",
    "driving licence",
    "driver license",
    "driving",
    "dmt",
    "ntmi",
    "werahera",
    "motor traffic",
    "රියදුරු",
    "වේරහැර",
    "මෝටර් රථ",
    "சாரதி",
    "சாரதி அனுமதிப்பத்திரம்",
  ],
  "police-clearance": [
    "police clearance",
    "police.lk",
    "පොලිස් නිෂ්කාශන",
    "பொலிஸ் நற்சான்றிதழ்",
  ],
  "gn-character-residence": [
    "character certificate",
    "residence certificate",
    "ds-04",
    "ds 04",
    "චරිත",
    "පදිංචි සහතික",
    "நன்னடத்தை",
    "வதிவிடச் சான்றிதழ்",
  ],
  "vehicle-revenue-license": [
    "revenue license",
    "revenue licence",
    "erl",
    "emission test",
    "ආදායම් බලපත්‍ර",
    "வருமான அனுமதிப்பத்திரம்",
  ],
  "vehicle-ownership-transfer": [
    "vehicle transfer",
    "ownership transfer",
    "mta 6",
    "mta 8",
    "වාහන හිමිකාරිත්වය",
    "වාහන පැවරීම",
    "வாகன உரிமையாளர் மாற்றம்",
  ],
  "business-registration-sole": [
    "business registration",
    "sole proprietorship",
    "br certificate",
    "ව්‍යාපාර ලියාපදිංචිය",
    "வணிகப் பதிவு",
  ],
  "tin-registration-ird": [
    "tin",
    "taxpayer",
    "ird",
    "inland revenue",
    "දේශීය ආදායම්",
    "வரி செலுத்துவோர்",
  ],
  "land-deed-extract": [
    "land deed",
    "land registry",
    "extract",
    "paththiru",
    "ඉඩම් ඔප්පු",
    "පත්ඉරු",
    "காணி உறுதி",
  ],
  "epf-etf-refund": [
    "epf",
    "etf",
    "etfb",
    "form k",
    "මහ බැංකුව",
    "ஊழியர் நம்பிக்கை",
  ],
  "exam-certificate-doenets": [
    "doenets",
    "o/l",
    "a/l",
    "exam certificate",
    "විභාග දෙපාර්තමේන්තුව",
    "ප්‍රතිඵල",
    "பரீட்சைத் திணைக்களம்",
  ],
  "aswesuma-welfare": [
    "aswesuma",
    "wbb",
    "welfare benefit",
    "අස්වැසුම",
    "සුබසාධක",
    "அஸ்வெசும",
  ],
};

function findMatchingServices(
  query: string,
  services: ServiceRecord[]
): ServiceRecord[] {
  const q = query.toLowerCase();

  if (OUT_OF_SCOPE_PHRASES.some((phrase) => q.includes(phrase))) {
    return [];
  }

  const genericKeywords = new Set([
    "permit",
    "license",
    "licence",
    "certificate",
    "registration",
    "application",
    "renewal",
    "service",
    "services",
    "transport",
    "approval",
    "copy",
    "change",
    "card",
    "sri",
    "lanka",
  ]);

  const actionMismatchTerms = ["name change", "amendment", "correction", "alteration"];

  const scored = services
    .map((service) => {
      const titleLower =
        `${service.title.en} ${service.title.si} ${service.title.ta}`.toLowerCase();
      if (
        actionMismatchTerms.some(
          (term) => q.includes(term) && !titleLower.includes(term)
        )
      ) {
        return { service, score: 0 };
      }
      const keywords = SERVICE_KEYWORDS[service.id] ?? [];
      let score = 0;
      for (const kw of keywords) {
        if (genericKeywords.has(kw)) continue;
        if (q.includes(kw)) score += kw.includes(" ") ? 4 : 2;
      }
      // Support newly added custom services in services.json by matching title words (>4 chars)
      if (keywords.length === 0) {
        const titleLower =
          `${service.title.en} ${service.title.si} ${service.title.ta}`.toLowerCase();
        for (const token of q.split(/\s+/).filter((t) => t.length >= 5 && !genericKeywords.has(t))) {
          if (titleLower.includes(token)) score += 2;
        }
      }
      return { service, score };
    })
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return [];
  const topScore = scored[0].score;
  return scored
    .filter((item) => item.score >= topScore)
    .slice(0, 1)
    .map((item) => item.service);
}

function outOfScopeReply(language: Language): string {
  if (language === "si") {
    return "සමාවන්න, ඔබ විමසූ රජයේ සේවාව හෝ නීතිමය විස්තරය GovGuide SL හි දැනට තහවුරු කර ඇති දත්ත ගබඩාවේ අඩංගු නොවේ. නිවැරදි නවතම ක්‍රියාපටිපාටි සහ ගාස්තු සඳහා කරුණාකර 1919 රාජ්‍ය තොරතුරු කේන්ද්‍රය (GIC) අමතන්න හෝ gic.gov.lk වෙත පිවිසෙන්න.";
  }
  if (language === "ta") {
    return "மன்னிக்கவும், நீங்கள் கேட்ட அரசாங்க சேவை அல்லது விதிமுறை GovGuide SL இன் தற்போதைய சரிபார்க்கப்பட்ட தரவுத்தளத்தில் இல்லை. துல்லியமான நடைமுறைகள் மற்றும் கட்டணங்களை அறிய தயவுசெய்து 1919 அரசாங்க தகவல் நிலையத்தை (GIC) அழைக்கவும் அல்லது gic.gov.lk இணையதளத்தைப் பார்வையிடவும்.";
  }
  return "I cannot verify rules or fees for that request because it is outside GovGuide SL's current verified dataset. Please call the 1919 Government Information Centre (GIC) hotline or check gic.gov.lk for official guidance.";
}

/**
 * Deterministic RAG fallback using /data/services.json directly when GEMINI_API_KEY is not configured.
 */
export function buildLocalRagFallback(
  query: string,
  language: Language,
  kb: ServicesKnowledgeBase
): ChatResponsePayload {
  const matches = findMatchingServices(query, kb.services);

  if (matches.length === 0) {
    return {
      answer: outOfScopeReply(language),
      grounded: false,
      matchedServiceIds: [],
      checklistItems: [],
      steps: [],
      feesSummary: "",
      processingTime: "",
      citations: [
        {
          title: kb.verified_sources[0]?.name[language] ?? "Government Information Centre (GIC)",
          url: "https://gic.gov.lk",
        },
        {
          title: kb.verified_sources[1]?.name[language] ?? "GOV.LK e-Services",
          url: "https://www.gov.lk",
        },
      ],
      suggestHotline1919: true,
      mode: "local-rag-fallback",
    };
  }

  const primary = matches[0];
  const checklistItems: ChatChecklistItem[] = [
    ...primary.required_documents.originals.map((doc) => ({
      id: doc.id,
      label: doc.label[language],
      category: "original" as const,
      serviceId: primary.id,
    })),
    ...primary.required_documents.certified_photocopies.map((doc) => ({
      id: doc.id,
      label: doc.label[language],
      category: "certified_copy" as const,
      serviceId: primary.id,
    })),
  ];

  const photoSpec = primary.required_documents.photo_specifications[language];
  const steps = primary.step_by_step_process.map(
    (s) => `${s.step}. ${s.office[language]}: ${s.instruction[language]}`
  );
  const feesSummary = primary.official_fees_lkr[language].join(" • ");
  const processingTime = primary.estimated_processing_time[language];

  const introByLang: Record<Language, string> = {
    en: `Based on verified records for **${primary.title.en}** (${primary.department.en}): ${primary.summary.en}\n\nPhoto requirement: ${photoSpec}`,
    si: `තහවුරු කළ තොරතුරු අනුව **${primary.title.si}** (${primary.department.si}): ${primary.summary.si}\n\nඡායාරූප අවශ්‍යතාවය: ${photoSpec}`,
    ta: `சரிபார்க்கப்பட்ட தகவல்களின் அடிப்படையில் **${primary.title.ta}** (${primary.department.ta}): ${primary.summary.ta}\n\nபுகைப்பட விவரம்: ${photoSpec}`,
  };

  const citations = [
    {
      title: primary.department[language],
      url: primary.official_portal_url,
    },
    ...(primary.secondary_urls ?? []).slice(0, 2).map((url) => {
      const src = kb.verified_sources.find((v) => v.url === url);
      return {
        title: src ? src.name[language] : url,
        url,
      };
    }),
  ];

  return {
    answer: introByLang[language],
    grounded: true,
    matchedServiceIds: matches.map((m) => m.id),
    checklistItems,
    steps,
    feesSummary,
    processingTime,
    citations,
    suggestHotline1919: false,
    mode: "local-rag-fallback",
  };
}
