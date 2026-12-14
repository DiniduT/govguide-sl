export type Lang = "en" | "si" | "ta";

export interface LocalizedText {
  en: string;
  si: string;
  ta: string;
}

// 1. Official Sri Lankan Government Departments & Ministries Glossary
const OFFICIAL_DEPARTMENTS: Record<string, { si: string; ta: string }> = {
  "department for registration of persons": {
    si: "පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව",
    ta: "ஆட்பதிவுத் திணைக்களம்",
  },
  "department of immigration and emigration": {
    si: "ආගමන හා විගමන දෙපාර්තමේන්තුව",
    ta: "குடிவரவு மற்றும் குடியகல்வுத் திணைக்களம்",
  },
  "department of motor traffic": {
    si: "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව",
    ta: "மோட்டார் போக்குவரத்துத் திணைக்களம்",
  },
  "registrar general's department": {
    si: "රෙජිස්ට්‍රාර් ජනරාල් දෙපාර්තමේන්තුව",
    ta: "பதிவாளர் நாயகம் திணைக்களம்",
  },
  "department of registrar of companies": {
    si: "සමාගම් රෙජිස්ට්‍රාර් දෙපාර්තමේන්තුව",
    ta: "கம்பனிகள் பதிவாளர் திணைக்களம்",
  },
  "inland revenue department": {
    si: "දේශීය ආදායම් දෙපාර්තමේන්තුව",
    ta: "உள்நாட்டு இறைவரித் திணைக்களம்",
  },
  "department of pensions": {
    si: "විශ්‍රාම වැටුප් දෙපාර්තමේන්තුව",
    ta: "ஓய்வூதியத் திணைக்களம்",
  },
  "department of labour": {
    si: "කම්කරු දෙපාර්තමේන්තුව",
    ta: "தொழில் திணைக்களம்",
  },
  "department of examinations": {
    si: "විභාග දෙපාර්තමේන්තුව",
    ta: "பரீட்சைத் திணைக்களம்",
  },
  "sri lanka police": {
    si: "ශ්‍රී ලංකා පොලිසිය",
    ta: "இலங்கை பொலிஸ்",
  },
  "divisional secretariat": {
    si: "ප්‍රාදේශීය ලේකම් කාර්යාලය",
    ta: "பிரதேச செயலகம்",
  },
};

// 2. Dynamic AI Category Translations (Sinhala & Tamil)
const DYNAMIC_CATEGORY_MAP: Record<string, { si: string; ta: string }> = {
  "consumer & protection": {
    si: "පාරිභෝගික ආරක්ෂාව",
    ta: "நுகர்வோர் பாதுகாப்பு",
  },
  transport: {
    si: "ප්‍රවාහන සේවා",
    ta: "போக்குவரத்து",
  },
  "transport & rail": {
    si: "ප්‍රවාහන සහ දුම්රිය සේවා",
    ta: "போக்குவரத்து மற்றும் புகையிரதம்",
  },
  "finance & loan": {
    si: "මූල්‍ය සහ ණය සේවා",
    ta: "நிதி மற்றும் கடன்",
  },
  "finance & banking": {
    si: "මූල්‍ය සහ බැංකු සේවා",
    ta: "நிதி மற்றும் வங்கி",
  },
  agriculture: {
    si: "කෘෂිකර්ම සේවා",
    ta: "விவசாயம்",
  },
  "housing & construction": {
    si: "නිවාස සහ ඉදිකිරීම්",
    ta: "வீடமைப்பு மற்றும் கட்டுமானம்",
  },
  "immigration & citizenship": {
    si: "ආගමන සහ පුරවැසිභාවය",
    ta: "குடிவரவு மற்றும் குடியுரிமை",
  },
  "identity & civil": {
    si: "හැඳුනුම්පත් සහ සිවිල්",
    ta: "அடையாளம் மற்றும் சிவில்",
  },
  "business & tax": {
    si: "ව්‍යාපාර සහ බදු",
    ta: "வணிகம் மற்றும் வரி",
  },
  "land & utilities": {
    si: "ඉඩම් සහ පහසුකම්",
    ta: "காணி மற்றும் வசதிகள்",
  },
  "welfare & education": {
    si: "සුබසාධන සහ අධ්‍යාපන",
    ta: "நலன்புரி மற்றும் கல்வி",
  },
  "health & environment": {
    si: "සෞඛ්‍ය සහ පරිසර",
    ta: "சுகாதாரம் மற்றும் சுற்றுச்சூழல்",
  },
  "employment & legal": {
    si: "රැකියා සහ නීති",
    ta: "வேலைவாய்ப்பு மற்றும் சட்டம்",
  },
};

// 3. Common Broken AI Sinhala Phrase Replacements across ALL text fields
const SINHALA_PHRASE_FIXES: Array<[RegExp, string]> = [
  [/ව්‍යක්ති\s*රෙජිස්ට්‍රිකරණ\s*දෙපාර්තමේන්තුව/g, "පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව"],
  [/ලේඛිත\s*ලේකම්\s*දෙපාර්තමේන්තුව/g, "රෙජිස්ට්‍රාර් ජනරාල් දෙපාර්තමේන්තුව"],
  [/ආගමන\s*සහ\s*පිටවීමේ\s*දෙපාර්තමේන්තුව/g, "ආගමන හා විගමන දෙපාර්තමේන්තුව"],
  [/මෝටර්\s*වාහන\s*දෙපාර්තමේන්තුව/g, "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව"],
  [/ග්‍රාම\s*නිලධාරි/g, "ග්‍රාම නිලධාරී"],
  [/ප්‍රාදේශිය\s*ලේකම්/g, "ප්‍රාදේශීය ලේකම්"],
  [/ජාතික\s*හැදුනුම්පත/g, "ජාතික හැඳුනුම්පත"],
  [/පොලිස්\s*නිෂ්කාශන\s*සහතිකය/g, "පොලිස් නිෂ්කාශන වාර්තාව"],
];

export function translateCategoryLabel(
  category: string,
  lang: Lang,
  knownMap?: Record<string, string>
): string {
  const clean = (category || "").trim();
  if (!clean) return clean;
  if (knownMap && knownMap[clean]) return knownMap[clean];
  if (lang === "en") return clean;

  const key = clean.toLowerCase();
  if (DYNAMIC_CATEGORY_MAP[key]) {
    return DYNAMIC_CATEGORY_MAP[key][lang];
  }
  return clean;
}

export function normalizeLocalizedText(text: LocalizedText | undefined): LocalizedText {
  if (!text) return { en: "", si: "", ta: "" };
  const en = (text.en || "").trim();
  const enLower = en.toLowerCase();

  let si = (text.si || "").trim();
  let ta = (text.ta || "").trim();

  if (OFFICIAL_DEPARTMENTS[enLower]) {
    si = OFFICIAL_DEPARTMENTS[enLower].si;
    ta = OFFICIAL_DEPARTMENTS[enLower].ta;
  } else {
    if (/[\u0B80-\u0BFF]/.test(si)) si = en;
    if (/[\u0D80-\u0DFF]/.test(ta)) ta = en;

    for (const [pattern, replacement] of SINHALA_PHRASE_FIXES) {
      si = si.replace(pattern, replacement);
    }
  }

  return {
    en,
    si: si || en,
    ta: ta || en,
  };
}

export function normalizeServiceTranslations<T extends Record<string, any>>(service: T): T {
  const clone: Record<string, any> = { ...service };

  const localizedFields = [
    "title",
    "department",
    "summary",
    "description",
    "fees",
    "fee",
    "processingTime",
    "timeline",
    "officeHours",
    "notes",
  ];

  for (const field of localizedFields) {
    if (clone[field] && typeof clone[field] === "object" && "en" in clone[field]) {
      clone[field] = normalizeLocalizedText(clone[field]);
    }
  }

  if (Array.isArray(clone.documents)) {
    clone.documents = clone.documents.map((doc: any) => {
      if (doc && typeof doc === "object" && "en" in doc) {
        return normalizeLocalizedText(doc);
      }
      return {
        ...doc,
        name: doc?.name ? normalizeLocalizedText(doc.name) : doc?.name,
        title: doc?.title ? normalizeLocalizedText(doc.title) : doc?.title,
        note: doc?.note ? normalizeLocalizedText(doc.note) : doc?.note,
        description: doc?.description ? normalizeLocalizedText(doc.description) : doc?.description,
      };
    });
  }

  if (Array.isArray(clone.steps)) {
    clone.steps = clone.steps.map((step: any) => {
      if (step && typeof step === "object" && "en" in step) {
        return normalizeLocalizedText(step);
      }
      return {
        ...step,
        title: step?.title ? normalizeLocalizedText(step.title) : step?.title,
        description: step?.description ? normalizeLocalizedText(step.description) : step?.description,
        details: step?.details ? normalizeLocalizedText(step.details) : step?.details,
      };
    });
  }

  return clone as T;
}
