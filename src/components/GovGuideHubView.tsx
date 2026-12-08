"use client";

import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Loader2,
  MapPin,
  Megaphone,
  PhoneCall,
  RefreshCw,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { Language } from "@/lib/types";

interface GovGuideHubViewProps {
  language: Language;
}

interface GlossaryItem {
  term: { en: string; si: string; ta: string };
  meaning: { en: string; si: string; ta: string };
  isAiAdded?: boolean;
}

interface FaqItem {
  q: { en: string; si: string; ta: string };
  a: { en: string; si: string; ta: string };
  isAiAdded?: boolean;
}

interface OfficeItem {
  district: string;
  office: string;
  phone: string;
  address: string;
  isAiAdded?: boolean;
}

interface QuizQuestion {
  question: { en: string; si: string; ta: string };
  options: { en: string[]; si: string[]; ta: string[] };
  correctIndex: number;
  explanation: { en: string; si: string; ta: string };
}

const DEFAULT_GLOSSARY: GlossaryItem[] = [
  {
    term: {
      en: "Grama Niladhari (GN) Certificate",
      si: "ග්‍රාම නිලධාරී පදිංචි සහ චරිත සහතිකය",
      ta: "கிராம அலுவலர் சான்றிதழ் (GN)",
    },
    meaning: {
      en: "An official residence and character verification letter issued by your local Grama Niladhari officer and countersigned by the Divisional Secretary (DS).",
      si: "ඔබ පදිංචි වසමේ ග්‍රාම නිලධාරීතුමා විසින් නිකුත් කර ප්‍රාදේශීය ලේකම්වරයා විසින් අනුඅත්සන් කරන නිල පදිංචි හා චරිත සහතිකයයි.",
      ta: "உங்கள் பகுதி கிராம அலுவலரால் வழங்கப்பட்டு பிரதேச செயலாளரால் மேலொப்பமிடப்படும் வதிவிட மற்றும் நன்னடத்தைச் சான்றிதழ்.",
    },
  },
  {
    term: {
      en: "Affidavit (Diyurum Prakashaya)",
      si: "දිවුරුම් ප්‍රකාශය (Affidavit)",
      ta: "சத்தியக்கடதாசி (Affidavit)",
    },
    meaning: {
      en: "A written statement of facts sworn before a Justice of the Peace (JP) or Commissioner for Oaths, often required when correcting name differences or lost documents.",
      si: "සාමදාන විනිශ්චයකාරවරයෙකු (JP) හෝ දිවුරුම් කොමසාරිස්වරයෙකු ඉදිරියේ අත්සන් කරන නීතිමය ප්‍රකාශයකි. නම් වෙනස්කම් හෝ නැතිවූ ලේඛන සඳහා මෙය භාවිතා වේ.",
      ta: "சமாதான நீதவான் (JP) முன்னிலையில் கையொப்பமிடப்படும் சட்டபூர்வ உறுதிமொழிப் பத்திரம்.",
    },
  },
  {
    term: {
      en: "Certified True Copy",
      si: "සහතික කළ සත්‍ය පිටපත (Certified Copy)",
      ta: "உறுதிப்படுத்தப்பட்ட உண்மைப் பிரதி",
    },
    meaning: {
      en: "A photocopy of an original document stamped and signed by a Justice of the Peace (JP), Attorney-at-Law, or Staff-Grade Government Officer confirming it matches the original.",
      si: "මුල් ලේඛනය පරීක්ෂා කර එය සත්‍ය පිටපතක් බවට සාමදාන විනිශ්චයකාරවරයෙකු (JP), නීතිඥවරයෙකු හෝ මාණ්ඩලික රාජ්‍ය නිලධාරියෙකු විසින් නිල මුද්‍රාව තබා අත්සන් කළ ඡායා පිටපතකි.",
      ta: "மூல ஆவணத்துடன் ஒப்பிட்டு சமாதான நீதவான் அல்லது அரச அதிகாரியால் முத்திரையிடப்பட்டு கையொப்பமிடப்பட்ட நகல்.",
    },
  },
  {
    term: {
      en: "Land Title Extract (Paththiru)",
      si: "පත්තිරු / හිමිකම් සාරාංශය (Extract)",
      ta: "காணி உரிமைச் சுருக்கம் (Paththiru)",
    },
    meaning: {
      en: "An official ownership history summary of a land parcel obtained from the Land Registry (Idam Karyalaya), usually required for loans and deed transfers.",
      si: "ඉඩම් ලියාපදිංචි කිරීමේ කාර්යාලයෙන් ලබාගන්නා ඉඩමක හිමිකාරිත්ව ඉතිහාසය දැක්වෙන නිල සාරාංශයයි. බැංකු ණය සහ ඔප්පු පැවරීම් සඳහා මෙය අත්‍යවශ්‍ය වේ.",
      ta: "காணிப் பதிவகத்திலிருந்து பெறப்படும் காணியின் உரிமை வரலாற்றுச் சுருக்கம்.",
    },
  },
  {
    term: {
      en: "TIN (Taxpayer Identification Number)",
      si: "බදු ගෙවන්නන් හඳුනාගැනීමේ අංකය (TIN)",
      ta: "வரி செலுத்துவோர் அடையாள இலக்கம் (TIN)",
    },
    meaning: {
      en: "A unique 9-digit number issued by the Inland Revenue Department (IRD) required for tax filing, opening business bank accounts, and vehicle/property registrations.",
      si: "දේශීය ආදායම් දෙපාර්තමේන්තුව විසින් නිකුත් කරන ඉලක්කම් 9ක අංකයකි. ව්‍යාපාර ගිණුම් ආරම්භ කිරීමට, වාහන සහ ඉඩම් ලියාපදිංචියට මෙය අවශ්‍ය වේ.",
      ta: "உள்நாட்டு இறைவரித் திணைக்களத்தால் வழங்கப்படும் 9 இலக்க வரி அடையாள எண்.",
    },
  },
  {
    term: {
      en: "Divisional Secretariat (DS Office)",
      si: "ප්‍රාදේශීය ලේකම් කාර්යාලය (DS Office)",
      ta: "பிரதேச செயலகம் (DS Office)",
    },
    meaning: {
      en: "The main local government administrative office handling NIC applications, birth/marriage/death certificates, business registrations, and vehicle revenue licenses.",
      si: "ජාතික හැඳුනුම්පත්, උප්පැන්න/විවාහ/මරණ සහතික, ව්‍යාපාර ලියාපදිංචිය සහ ආදායම් බලපත්‍ර නිකුත් කරන ප්‍රධාන ප්‍රාදේශීය රාජ්‍ය කාර්යාලයයි.",
      ta: "தேசிய அடையாள அட்டை, பிறப்பு/திருமணச் சான்றிதழ்கள் மற்றும் வருமான அனுமதிப்பத்திரங்களை வழங்கும் பிரதேச அலுவலகம்.",
    },
  },
];

const DEFAULT_FAQS: FaqItem[] = [
  {
    q: {
      en: "What should I do if I lost my National Identity Card (NIC)?",
      si: "ජාතික හැඳුනුම්පත (NIC) නැති වුණොත් මොකද කරන්නේ?",
      ta: "தேசிய அடையாள அட்டை (NIC) தொலைந்து போனால் என்ன செய்வது?",
    },
    a: {
      en: "First, file a complaint at your nearest Police Station and obtain a certified copy of the Police Report. Then visit your Grama Niladhari with your Birth Certificate and 3 studio ICAO photos to complete Form DRP/1/7/8 and submit it to your Divisional Secretariat.",
      si: "පළමුව ළඟම ඇති පොලිස් ස්ථානයට පැමිණිල්ලක් ඉදිරිපත් කර පොලිස් වාර්තාවේ සහතික කළ පිටපතක් ලබාගන්න. ඉන්පසු උප්පැන්න සහතිකය සහ ICAO ඡායාරූප 3ක් සමඟ ග්‍රාම නිලධාරීතුමා හමුවී අයදුම්පත පුරවා ප්‍රාදේශීය ලේකම් කාර්යාලයට භාර දෙන්න.",
      ta: "முதலில் அருகிலுள்ள பொலிஸ் நிலையத்தில் முறைப்பாடு செய்து பொலிஸ் அறிக்கையின் பிரதியைப் பெறுங்கள். பின்னர் பிறப்புச் சான்றிதழ் மற்றும் ICAO புகைப்படங்களுடன் கிராம அலுவலரைச் சந்தித்து விண்ணப்பிக்கவும்.",
    },
  },
  {
    q: {
      en: "What time should I arrive for One-Day Passport or NIC services?",
      si: "එක්දින සේවාවෙන් (One-Day) Passport හෝ NIC ගන්න උදේ කීයටද යන්න ඕනේ?",
      ta: "ஒரு நாள் சேவையில் கடவுச்சீட்டு அல்லது NIC பெற காலை எத்தனை மணிக்குச் செல்ல வேண்டும்?",
    },
    a: {
      en: "Government counters open at 8:30 AM, but for One-Day services at Battaramulla, arrive between 6:30 AM and 7:30 AM—or book an online appointment slot in advance via the official portal to skip the main queue.",
      si: "කාර්යාල කවුළු පෙ.ව. 8:30ට විවෘත වුවද, බත්තරමුල්ල ප්‍රධාන කාර්යාලයේ එක්දින සේවාව සඳහා පෙ.ව. 6:30 – 7:30 අතර පැමිණීම වඩාත් සුදුසුය. නිල වෙබ් අඩවියෙන් කලින් දිනයක් වෙන් කරගත්තොත් පෝලිමේ නොසිට ඉක්මනින් කටයුතු කරගත හැක.",
      ta: "அலுவலகங்கள் காலை 8:30 மணிக்குத் திறக்கும். ஆனால் ஒரு நாள் சேவைக்கு காலை 6:30 – 7:30 மணிக்குள் செல்வது சிறந்தது.",
    },
  },
  {
    q: {
      en: "How can I get an old Birth Certificate copy quickly?",
      si: "පරණ උප්පැන්න සහතිකයක අලුත් පිටපතක් ඉක්මනින් ගන්නේ කොහොමද?",
      ta: "பழைய பிறப்புச் சான்றிதழின் புதிய பிரதியை விரைவாகப் பெறுவது எப்படி?",
    },
    a: {
      en: "You can visit ANY Divisional Secretariat (DS Office) in Sri Lanka—you no longer need to travel to your birth district. Provide your Birth Certificate number, date of birth, and pay LKR 100 per copy.",
      si: "දැන් ඔබ උපන් දිස්ත්‍රික්කයටම යාමට අවශ්‍ය නැත. ශ්‍රී ලංකාවේ ඕනෑම ප්‍රාදේශීය ලේකම් කාර්යාලයකට ගොස් උප්පැන්න අංකය සහ උපන් දිනය ලබා දී රු. 100ක ගාස්තුවක් ගෙවා එවෙලේම පිටපතක් ලබාගත හැක.",
      ta: "இலங்கையின் எந்தவொரு பிரதேச செயலகத்திற்கும் சென்று பிறப்பு இலக்கம் மற்றும் பிறந்த திகதியை வழங்கி ரூ. 100 கட்டணத்தில் உடனடியாகப் பிரதியைப் பெற்றுக்கொள்ளலாம்.",
    },
  },
];

const DEFAULT_OFFICES: OfficeItem[] = [
  { district: "Kurunegala", office: "Kuliyapitiya West Divisional Secretariat", phone: "037-2281235", address: "Kuliyapitiya" },
  { district: "Kurunegala", office: "Kuliyapitiya East Divisional Secretariat", phone: "037-2281410", address: "Assedduma, Kuliyapitiya" },
  { district: "Kurunegala", office: "Kurunegala District Secretariat (Kachcheri)", phone: "037-2222235", address: "Kurunegala" },
  { district: "Colombo", office: "Colombo District Secretariat (Kachcheri)", phone: "011-2369135", address: "Dam Street, Colombo 12" },
  { district: "Colombo", office: "Kaduwela Divisional Secretariat", phone: "011-2571235", address: "Battaramulla" },
  { district: "Gampaha", office: "Gampaha District Secretariat (Kachcheri)", phone: "033-2222235", address: "Gampaha" },
  { district: "Kandy", office: "Kandy District Secretariat (Kachcheri)", phone: "081-2222235", address: "Kandy" },
  { district: "Galle", office: "Galle District Secretariat (Kachcheri)", phone: "091-2234235", address: "Galle Fort" },
  { district: "Jaffna", office: "Jaffna District Secretariat (Kachcheri)", phone: "021-2222235", address: "Kandy Road, Jaffna" },
  { district: "Badulla", office: "Badulla District Secretariat", phone: "055-2222235", address: "Badulla" },
];

const DEFAULT_QUIZ: QuizQuestion[] = [
  {
    question: {
      en: "What is the official 4-digit Government Information Centre (GIC) hotline in Sri Lanka?",
      si: "ශ්‍රී ලංකාවේ රාජ්‍ය තොරතුරු කේන්ද්‍රයේ (GIC) නිල ඉලක්කම් 4 කෙටි දුරකථන අංකය කුමක්ද?",
      ta: "இலங்கையின் அரச தகவல் நிலையத்தின் (GIC) அதிகாரப்பூர்வ 4 இலக்க எண் எது?",
    },
    options: {
      en: ["1919", "1990", "1912", "1962"],
      si: ["1919", "1990", "1912", "1962"],
      ta: ["1919", "1990", "1912", "1962"],
    },
    correctIndex: 0,
    explanation: {
      en: "1919 is the official Government Information Centre hotline operating daily from 8:00 AM to 8:00 PM.",
      si: "1919 යනු දිනපතා පෙ.ව. 8:00 සිට ප.ව. 8:00 දක්වා ක්‍රියාත්මක වන රාජ්‍ය තොරතුරු කේන්ද්‍රයේ නිල අංකයයි.",
      ta: "1919 என்பது தினமும் காலை 8:00 முதல் இரவு 8:00 வரை இயங்கும் அரச தகவல் நிலைய எண்ணாகும்.",
    },
  },
  {
    question: {
      en: "Within how many days must a vehicle buyer submit ownership transfer forms (MTA 6/8) to DMT to avoid a late penalty?",
      si: "ප්‍රමාද දඩයකින් තොරව වාහනයක හිමිකම පැවරීමට (MTA 6/8) මිලදී ගෙන දින කීයක් ඇතුළත භාර දිය යුතුද?",
      ta: "தாமதக் கட்டணத்தைத் தவிர்க்க வாகனம் வாங்கிய எத்தனை நாட்களுக்குள் உரிமை மாற்றப் படிவங்களைச் சமர்ப்பிக்க வேண்டும்?",
    },
    options: {
      en: ["7 Days", "14 Days", "30 Days", "60 Days"],
      si: ["දින 7ක්", "දින 14ක්", "දින 30ක්", "දින 60ක්"],
      ta: ["7 நாட்கள்", "14 நாட்கள்", "30 நாட்கள்", "60 நாட்கள்"],
    },
    correctIndex: 1,
    explanation: {
      en: "Under Department of Motor Traffic (DMT) rules, vehicle transfers must be submitted within 14 days of sale.",
      si: "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තු නීති අනුව විකුණා දින 14ක් ඇතුළත පැවරීම භාර දිය යුතුය.",
      ta: "மோட்டார் போக்குவரத்துத் திணைக்கள விதிகளின்படி 14 நாட்களுக்குள் சமர்ப்பிக்க வேண்டும்.",
    },
  },
];
const STORAGE_KEYS = {
  faqs: "govguide_ai_faqs_v1",
  glossary: "govguide_ai_glossary_v1",
  offices: "govguide_ai_offices_v1",
  quiz: "govguide_ai_quiz_v1",
};

export function GovGuideHubView({ language }: GovGuideHubViewProps) {
  const [section, setSection] = useState<"faq" | "glossary" | "offices" | "quiz">(
    "faq"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [selectedDistrict, setSelectedDistrict] = useState("All");

  // Dynamic AI-Updated Lists
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [glossary, setGlossary] = useState<GlossaryItem[]>(DEFAULT_GLOSSARY);
  const [offices, setOffices] = useState<OfficeItem[]>(DEFAULT_OFFICES);
  const [quizList, setQuizList] = useState<QuizQuestion[]>(DEFAULT_QUIZ);

  // Quiz Answer Selection State
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>(
    {}
  );

  // AI Agent Status
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentNotice, setAgentNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const sFaq = window.localStorage.getItem(STORAGE_KEYS.faqs);
      if (sFaq) setFaqs([...JSON.parse(sFaq), ...DEFAULT_FAQS]);

      const sGloss = window.localStorage.getItem(STORAGE_KEYS.glossary);
      if (sGloss) setGlossary([...JSON.parse(sGloss), ...DEFAULT_GLOSSARY]);

      const sOff = window.localStorage.getItem(STORAGE_KEYS.offices);
      if (sOff) setOffices([...JSON.parse(sOff), ...DEFAULT_OFFICES]);

      const sQuiz = window.localStorage.getItem(STORAGE_KEYS.quiz);
      if (sQuiz) setQuizList([...JSON.parse(sQuiz), ...DEFAULT_QUIZ]);
    } catch {}
  }, []);

  async function handleRunAiAgent(rawQuery: string) {
    const q = rawQuery.trim();
    if (!q || q.length < 3 || agentLoading) return;
    setAgentLoading(true);
    setAgentNotice(null);

    try {
      const res = await fetch("/api/hub-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: section, query: q, language }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setAgentNotice(payload.error || "Unable to reach AI Agent right now.");
        setAgentLoading(false);
        return;
      }

      const d = payload.data;

      if (section === "faq" && d?.q && d?.a) {
        const newItem: FaqItem = { q: d.q, a: d.a, isAiAdded: true };
        setFaqs((prev) => [newItem, ...prev]);
        setOpenFaqIdx(0);
        setSearchTerm("");
        try {
          const prevSaved = JSON.parse(
            window.localStorage.getItem(STORAGE_KEYS.faqs) || "[]"
          );
          window.localStorage.setItem(
            STORAGE_KEYS.faqs,
            JSON.stringify([newItem, ...prevSaved])
          );
        } catch {}
        setAgentNotice(
          language === "si"
            ? "✓ නව කෙටි පිළිතුර FAQs ලැයිස්තුවට එක් කරන ලදී!"
            : "✓ Added latest short answer to FAQs!"
        );
      } else if (section === "glossary" && d?.term && d?.meaning) {
        const newTerm: GlossaryItem = {
          term: d.term,
          meaning: d.meaning,
          isAiAdded: true,
        };
        setGlossary((prev) => [newTerm, ...prev]);
        setSearchTerm("");
        try {
          const prevSaved = JSON.parse(
            window.localStorage.getItem(STORAGE_KEYS.glossary) || "[]"
          );
          window.localStorage.setItem(
            STORAGE_KEYS.glossary,
            JSON.stringify([newTerm, ...prevSaved])
          );
        } catch {}
        setAgentNotice(
          language === "si"
            ? "✓ නව රාජ්‍ය වචනය වචන මාලාවට එක් කරන ලදී!"
            : "✓ Added new official term to Glossary!"
        );
      } else if (section === "offices" && d?.office) {
        const newOffice: OfficeItem = {
          district: d.district || "Sri Lanka",
          office: d.office,
          phone: d.phone || "1919",
          address: d.address || d.district || "Sri Lanka",
          isAiAdded: true,
        };
        setOffices((prev) => [newOffice, ...prev]);
        setSelectedDistrict("All");
        setSearchTerm("");
        try {
          const prevSaved = JSON.parse(
            window.localStorage.getItem(STORAGE_KEYS.offices) || "[]"
          );
          window.localStorage.setItem(
            STORAGE_KEYS.offices,
            JSON.stringify([newOffice, ...prevSaved])
          );
        } catch {}
        setAgentNotice(
          language === "si"
            ? "✓ නව රාජ්‍ය කාර්යාලය නාමාවලියට එක් කරන ලදී!"
            : "✓ Added latest DS/Government Office to directory!"
        );
      } else if (section === "quiz") {
        if (d?.is_gov_related === false || !Array.isArray(d?.questions) || d.questions.length === 0) {
          setAgentNotice(
            language === "si"
              ? "⚠️ ශ්‍රී ලංකා රාජ්‍ය සේවා වලට අදාළ මාතෘකාවක් පමණක් ඇතුළත් කරන්න (උදා: Passport, NIC, Driving License)."
              : "⚠️ Only topics related to Sri Lankan Government Services can be added to the Quiz."
          );
        } else {
          const addedQs = d.questions as QuizQuestion[];
          setQuizList((prev) => [...addedQs, ...prev]);
          setSelectedAnswers({});
          setSearchTerm("");
          try {
            const prevSaved = JSON.parse(
              window.localStorage.getItem(STORAGE_KEYS.quiz) || "[]"
            );
            window.localStorage.setItem(
              STORAGE_KEYS.quiz,
              JSON.stringify([...addedQs, ...prevSaved])
            );
          } catch {}
          setAgentNotice(
            language === "si"
              ? "✓ නව රාජ්‍ය සේවා ප්‍රශ්න Quiz එකට එක් කරන ලදී!"
              : "✓ Added new Sri Lanka Gov Service Quiz questions!"
          );
        }
      }
    } catch {
      setAgentNotice("Network error while contacting AI Agent.");
    } finally {
      setAgentLoading(false);
    }
  }

  const districts = [
    "All",
    ...Array.from(new Set(offices.map((o) => o.district))),
  ];

  const filteredGlossary = glossary.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      item.term.en.toLowerCase().includes(q) ||
      item.term.si.toLowerCase().includes(q) ||
      item.term.ta.toLowerCase().includes(q) ||
      item.meaning.en.toLowerCase().includes(q) ||
      item.meaning.si.toLowerCase().includes(q)
    );
  });

  const filteredFaqs = faqs.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      item.q.en.toLowerCase().includes(q) ||
      item.q.si.toLowerCase().includes(q) ||
      item.q.ta.toLowerCase().includes(q) ||
      item.a.en.toLowerCase().includes(q) ||
      item.a.si.toLowerCase().includes(q)
    );
  });

  const filteredOffices = offices.filter((o) => {
    if (selectedDistrict !== "All" && o.district !== selectedDistrict) {
      return false;
    }
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      o.office.toLowerCase().includes(q) ||
      o.district.toLowerCase().includes(q) ||
      o.address.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 pb-6 animate-fade-up">
      {/* Attractive Gradient Header */}
      <div className="rounded-3xl bg-gradient-to-br from-[#8D153A] via-[#6E102D] to-[#00534E] p-5 text-white shadow-lg sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-[#FFBE29]">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold sm:text-xl">
              {language === "si"
                ? "පුරවැසි මගපෙන්වීම සහ කාර්යාල නාමාවලිය"
                : language === "ta"
                  ? "குடிமக்கள் வழிகாட்டி & அலுவலக விபரங்கள்"
                  : "Citizen Knowledge Hub & Office Directory"}
            </h2>
            <p className="text-xs text-rose-100">
              {language === "si"
                ? "AI මගින් යාවත්කාලීන වන FAQs • වචන මාලාව • ප්‍රාදේශීය ලේකම් කාර්යාල • රාජ්‍ය සේවා Quiz"
                : language === "ta"
                  ? "AI மூலம் புதுப்பிக்கப்படும் கேள்விகள் • சொற்களஞ்சியம் • அலுவலகங்கள் • வினாடி வினா"
                  : "AI-Updated FAQs • Gov Glossary • DS Offices • Gov Service Quiz"}
            </p>
          </div>
        </div>
      </div>

      {/* Live Citizen Notice Strip */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/70 p-3.5 text-xs text-amber-950 shadow-2xs">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-[#EB7400]" />
        <p className="leading-relaxed">
          <strong>
            {language === "si"
              ? "පුරවැසි දැනුම්දීම:"
              : language === "ta"
                ? "குடிமக்கள் அறிவிப்பு:"
                : "Citizen Advisory:"}
          </strong>{" "}
          {language === "si"
            ? "ඕනෑම රාජ්‍ය කාර්යාලයකට යාමට පෙර මුල් ලේඛන සමඟ සහතික කළ ඡායා පිටපත් 2 බැගින් සහ පෙ.ව. 8:30ට පෙර පැමිණීමෙන් පෝලිම් කාලය අවම කරගත හැක."
            : language === "ta"
              ? "அரச அலுவலகங்களுக்குச் செல்லும் முன் மூல ஆவணங்களுடன் 2 சான்றுப்படுத்தப்பட்ட நகல்களை எடுத்துச் செல்லவும்."
              : "Always carry original documents with 2 certified copies and arrive before 8:30 AM (or book an online appointment) to avoid long queues."}
        </p>
      </div>

      {/* Sub-Tabs & AI Agent Search Bar */}
      <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="grid grid-cols-4 gap-1 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setSection("faq");
              setAgentNotice(null);
            }}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] sm:text-xs font-extrabold transition ${
              section === "faq"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0" />
            <span>
              {language === "si" ? "FAQs" : language === "ta" ? "கேள்விகள்" : "FAQs"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection("glossary");
              setAgentNotice(null);
            }}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] sm:text-xs font-extrabold transition ${
              section === "glossary"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>
              {language === "si"
                ? "වචන"
                : language === "ta"
                  ? "சொற்கள்"
                  : "Glossary"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection("offices");
              setAgentNotice(null);
            }}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] sm:text-xs font-extrabold transition ${
              section === "offices"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span>
              {language === "si"
                ? "කාර්යාල"
                : language === "ta"
                  ? "அலுவலகம்"
                  : "DS Offices"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection("quiz");
              setAgentNotice(null);
            }}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] sm:text-xs font-extrabold transition ${
              section === "quiz"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Award className="h-3.5 w-3.5 shrink-0" />
            <span>
              {language === "si" ? "Quiz" : language === "ta" ? "வினா" : "Gov Quiz"}
            </span>
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleRunAiAgent(searchTerm);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                section === "faq"
                  ? language === "si"
                    ? "ප්‍රශ්නයක් අසා Enter ඔබන්න (AI මගින් FAQ වෙත එක් වේ)..."
                    : "Ask a question & press Enter to add short FAQ answer..."
                  : section === "glossary"
                    ? language === "si"
                      ? "රාජ්‍ය වචනයක් සොයන්න හෝ AI මගින් එක් කරන්න..."
                      : "Search or type a gov term & press Enter to add..."
                    : section === "offices"
                      ? language === "si"
                        ? "ප්‍රාදේශීය ලේකම් කාර්යාලයක් සොයන්න හෝ එක් කරන්න..."
                        : "Search or type a DS Office name & press Enter to add..."
                      : language === "si"
                        ? "රාජ්‍ය සේවා මාතෘකාවක් ගසා Quiz ප්‍රශ්න එක් කරන්න..."
                        : "Enter a Sri Lanka Gov Service topic to add Quiz..."
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#8D153A] focus:bg-white focus:outline-none"
            />
          </div>

          {searchTerm.trim().length >= 3 && (
            <button
              type="submit"
              disabled={agentLoading}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#8D153A] to-[#EB7400] px-3.5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95 active:scale-95 disabled:opacity-60"
            >
              {agentLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>
                {agentLoading
                  ? "Updating..."
                  : language === "si"
                    ? "AI එක් කරන්න"
                    : "AI Add"}
              </span>
            </button>
          )}
        </form>

        {agentNotice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900">
            {agentNotice}
          </div>
        )}
      </div>

      {/* SECTION 1: Citizen FAQs (Clean Short Answers like Screenshot) */}
      {section === "faq" && (
        <div className="space-y-2.5">
          {filteredFaqs.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-extrabold text-slate-900 sm:text-sm">
                      {item.q[language] || item.q.en}
                    </span>
                    {item.isAiAdded && (
                      <span className="shrink-0 rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900">
                        AI Updated
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#8D153A] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {item.a[language] || item.a.en}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* SECTION 2: Simple Gov Glossary (Official Terms Cards like Screenshot) */}
      {section === "glossary" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredGlossary.map((g, idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-slate-200 bg-white p-4 shadow-2xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block rounded-lg bg-teal-50 border border-teal-200 px-2 py-0.5 text-[10px] font-extrabold text-[#00534E]">
                  {language === "si"
                    ? "රාජ්‍ය පද මාලාව"
                    : language === "ta"
                      ? "அரச சொல்"
                      : "Official Term"}
                </span>
                {g.isAiAdded && (
                  <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900">
                    AI Added
                  </span>
                )}
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {g.term[language] || g.term.en}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                {g.meaning[language] || g.meaning.en}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 3: District & Divisional Secretariat Directory */}
      {section === "offices" && (
        <div className="space-y-3">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {districts.map((dist) => (
              <button
                key={dist}
                type="button"
                onClick={() => setSelectedDistrict(dist)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                  selectedDistrict === dist
                    ? "bg-[#00534E] text-white shadow-2xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {dist}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredOffices.map((off, idx) => {
              const mapsUrl = new URL("https://google.com");
              mapsUrl.pathname = "/maps/search/";
              mapsUrl.searchParams.set("api", "1");
              mapsUrl.searchParams.set(
                "query",
                `${off.office} ${off.address} Sri Lanka`
              );

              return (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-extrabold text-[#8D153A]">
                        {off.district} District
                      </span>
                      {off.isAiAdded && (
                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900">
                          AI Added
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-sm font-extrabold text-slate-900">
                      {off.office}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {off.address}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href={`tel:${off.phone}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>{off.phone}</span>
                    </a>
                    <a
                      href={mapsUrl.toString()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Map</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 4: Sri Lanka Government Services Quiz */}
      {section === "quiz" && (
        <div className="space-y-4">
          {quizList.map((qItem, qIdx) => {
            const chosen = selectedAnswers[qIdx];
            const opts = qItem.options[language] || qItem.options.en;
            return (
              <div
                key={qIdx}
                className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3"
              >
                <p className="text-xs font-extrabold text-slate-900 sm:text-sm">
                  {qIdx + 1}. {qItem.question[language] || qItem.question.en}
                </p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {opts.map((opt, oIdx) => {
                    const isSelected = chosen === oIdx;
                    const isCorrect = qItem.correctIndex === oIdx;
                    let btnClass =
                      "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100";
                    if (chosen !== undefined) {
                      if (isCorrect) {
                        btnClass =
                          "border-emerald-400 bg-emerald-50 text-emerald-950 font-bold";
                      } else if (isSelected) {
                        btnClass =
                          "border-rose-400 bg-rose-50 text-rose-950 font-bold";
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() =>
                          setSelectedAnswers((prev) => ({
                            ...prev,
                            [qIdx]: oIdx,
                          }))
                        }
                        className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left text-xs transition ${btnClass}`}
                      >
                        <span>{opt}</span>
                        {chosen !== undefined && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {chosen !== undefined && isSelected && !isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {chosen !== undefined && (
                  <p className="rounded-xl bg-amber-50/80 border border-amber-200 px-3 py-2 text-[11px] text-amber-950">
                    💡 {qItem.explanation[language] || qItem.explanation.en}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
