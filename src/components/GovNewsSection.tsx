"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Newspaper,
  ShieldCheck,
  X,
} from "lucide-react";
import type { Language } from "@/lib/types";

export type NewsCategory =
  | "exams"
  | "jobs_gazette"
  | "identity"
  | "transport"
  | "welfare_finance"
  | "notices";

interface GovNewsSectionProps {
  language: Language;
}

interface LocalizedEntry {
  title: string;
  summary: string;
  articleBody: string[];
}

interface OfficialBulletin {
  id: string;
  category: NewsCategory;
  source: string;
  url: string;
  en: LocalizedEntry;
  si: LocalizedEntry;
  ta: LocalizedEntry;
}

const OFFICIAL_BULLETINS: OfficialBulletin[] = [
  {
    id: "gov-news-lk",
    category: "notices",
    source: "news.lk",
    url: "https://news.lk",
    en: {
      title: "Department of Government Information — Official State News Portal",
      summary:
        "Official daily government news releases, Cabinet decisions, presidential media statements, and ministry notices in English, Sinhala, and Tamil.",
      articleBody: [
        "The Department of Government Information publishes verified daily news bulletins, weekly Cabinet decisions, and official state announcements via news.lk.",
        "Tap the button below to browse the latest official releases directly on the Government Information portal.",
      ],
    },
    si: {
      title: "රජයේ ප්‍රවෘත්ති දෙපාර්තමේන්තුව — නිල රාජ්‍ය පුවත් ද්වාරය",
      summary:
        "අමාත්‍ය මණ්ඩල තීරණ, ජනාධිපති මාධ්‍ය නිවේදන, සහ අමාත්‍යාංශ නිල නිවේදන සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂා ත්‍රිත්වයෙන්ම ලබා ගන්න.",
      articleBody: [
        "රජයේ ප්‍රවෘත්ති දෙපාර්තමේන්තුව විසින් සතිපතා කැබිනට් තීරණ සහ දෛනික නිල රාජ්‍ය ප්‍රවෘත්ති news.lk වෙබ් අඩවිය හරහා ප්‍රකාශයට පත් කරනු ලැබේ.",
        "පහත බොත්තම ඔබා නිල පුවත් වෙබ් අඩවියට පිවිස නවතම නිවේදන කියවන්න.",
      ],
    },
    ta: {
      title: "அரசாங்க தகவல் திணைக்களம் — உத்தியோகபூர்வ அரச செய்தித் தளம்",
      summary:
        "அமைச்சரவை முடிவுகள், ஜனாதிபதி ஊடக அறிக்கைகள் மற்றும் அமைச்சு அறிவிப்புகளை தமிழ், சிங்களம் மற்றும் ஆங்கிலத்தில் பார்வையிடவும்.",
      articleBody: [
        "அரசாங்க தகவல் திணைக்களம் வாராந்த அமைச்சரவை முடிவுகள் மற்றும் தினசரி அரசாங்க செய்திகளை news.lk தளத்தில் வெளியிடுகிறது.",
        "கீழே உள்ள பொத்தானை அழுத்தி உத்தியோகபூர்வ செய்தித் தளத்திற்குச் செல்லவும்.",
      ],
    },
  },
  {
    id: "gov-doenets",
    category: "exams",
    source: "doenets.lk",
    url: "https://doenets.lk",
    en: {
      title: "Department of Examinations — Exam Results, Timetables & e-Certificates",
      summary:
        "Check G.C.E. A/L, O/L, and Grade 5 Scholarship results online, download admission cards, and apply for certified e-Certificates.",
      articleBody: [
        "The Department of Examinations of Sri Lanka provides online verification for G.C.E. Advanced Level (A/L), Ordinary Level (O/L), and Grade 5 Scholarship results.",
        "Candidates can also download examination calendars and request certified online e-Certificates via doenets.lk or call hotline 1911.",
      ],
    },
    si: {
      title: "ශ්‍රී ලංකා විභාග දෙපාර්තමේන්තුව — විභාග ප්‍රතිඵල සහ කාලසටහන්",
      summary:
        "අ.පො.ස. උසස් පෙළ (A/L), සාමාන්‍ය පෙළ (O/L) සහ 5 ශ්‍රේණිය ශිෂ්‍යත්ව විභාග ප්‍රතිඵල පරීක්ෂා කිරීම සහ මාර්ගගත සහතිකපත් අයදුම් කිරීම.",
      articleBody: [
        "ශ්‍රී ලංකා විභාග දෙපාර්තමේන්තුව මගින් පවත්වනු ලබන සියලුම ජාතික විභාගවල ප්‍රතිඵල සහ විභාග කාලසටහන් doenets.lk වෙබ් අඩවියෙන් ලබා ගත හැක.",
        "මාර්ගගත විභාග සහතිකපත් (e-Certificates) අයදුම් කිරීමටත් හැකියාව ඇත. ක්ෂණික ඇමතුම් අංකය: 1911.",
      ],
    },
    ta: {
      title: "இலங்கை பரீட்சைத் திணைக்களம் — பரீட்சை பெறுபேறுகள் & அட்டவணைகள்",
      summary:
        "க.பொ.த உயர்தர (A/L), சாதாரண தர (O/L) மற்றும் தரம் 5 புலமைப்பரிசில் பரீட்சை பெறுபேறுகள் மற்றும் இணையவழி சான்றிதழ்களைப் பெறுங்கள்.",
      articleBody: [
        "இலங்கை பரீட்சைத் திணைக்களத்தினால் நடத்தப்படும் தேசிய பரீட்சைகளின் பெறுபேறுகள் மற்றும் அட்டவணைகளை doenets.lk தளத்தில் பார்வையிடலாம்.",
        "இணையவழி சான்றிதழ்களுக்கு (e-Certificates) விண்ணப்பிக்கவும் முடியும். அவசர இலக்கம்: 1911.",
      ],
    },
  },
  {
    id: "gov-gazette",
    category: "jobs_gazette",
    source: "documents.gov.lk",
    url: "https://documents.gov.lk",
    en: {
      title: "Sri Lanka Weekly Government Gazette — Public Service Vacancies & Notices",
      summary:
        "Download the official Friday Government Gazette containing public sector job vacancies, open competitive exam notices, and specimen forms.",
      articleBody: [
        "The Department of Government Printing publishes the official Gazette of the Democratic Socialist Republic of Sri Lanka every Friday.",
        "Check Part I (Section IIA) for government job vacancies, open competitive examination notices, and official application closing dates.",
      ],
    },
    si: {
      title: "ශ්‍රී ලංකා රජයේ ගැසට් පත්‍රය — සතිපතා රාජ්‍ය සේවා පුරප්පාඩු සහ නිවේදන",
      summary:
        "සෑම සිකුරාදා දිනකම නිකුත් වන නිල රජයේ ගැසට් පත්‍රය, රාජ්‍ය සේවා රැකියා පුරප්පාඩු සහ තරග විභාග අයදුම්පත් බාගත කර ගන්න.",
      articleBody: [
        "රජයේ මුද්‍රණ දෙපාර්තමේන්තුව මගින් සෑම සිකුරාදා දිනකම සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් නිල ගැසට් පත්‍රය නිකුත් කරනු ලැබේ.",
        "රජයේ රැකියා පුරප්පාඩු සහ විභාග නිවේදන සඳහා ගැසට් පත්‍රයේ I වැනි කොටසේ (IIA) ඡේදය පරීක්ෂා කරන්න.",
      ],
    },
    ta: {
      title: "இலங்கை அரசாங்க வர்த்தமானி — வாராந்த அரச தொழில் வெற்றிடங்கள்",
      summary:
        "வெள்ளிக்கிழமைதோறும் வெளியிடப்படும் அரசாங்க வர்த்தமானி, அரச தொழில் வெற்றிடங்கள் மற்றும் போட்டிப் பரீட்சை அறிவிப்புகளைப் பதிவிறக்கவும்.",
      articleBody: [
        "அரசாங்க அச்சுத் திணைக்களம் ஒவ்வொரு வெள்ளிக்கிழமையும் தமிழ், சிங்களம் மற்றும் ஆங்கில மொழிகளில் அரசாங்க வர்த்தமானியை வெளியிடுகிறது.",
        "அரச வேலைவாய்ப்பு மற்றும் பரீட்சை அறிவிப்புகளுக்கு வர்த்தமானியின் பகுதி I (பிரிவு IIA) ஐப் பார்க்கவும்.",
      ],
    },
  },
  {
    id: "gov-passport",
    category: "identity",
    source: "immigration.gov.lk",
    url: "https://immigration.gov.lk",
    en: {
      title: "Online Passport Appointment Reservation — Department of Immigration & Emigration",
      summary:
        "Reserve your mandatory date and time slot online before visiting Battaramulla or regional offices for Normal or One-Day Passport service.",
      articleBody: [
        "All applicants applying for a new Sri Lankan passport or renewal must reserve an online appointment slot prior to visiting the Department of Immigration and Emigration.",
        "Obtain an ICAO-certified studio photo receipt before attending your appointment. Hotline: 1962.",
      ],
    },
    si: {
      title: "විදේශ ගමන් බලපත්‍ර (Passport) මාර්ගගත දින වෙන් කර ගැනීම",
      summary:
        "සාමාන්‍ය සහ එක්දින පාස්පෝට් සේවාවන් සඳහා බත්තරමුල්ල හෝ ප්‍රාදේශීය කාර්යාල වෙත පැමිණීමට පෙර මාර්ගගතව දිනයක් වෙන් කර ගන්න.",
      articleBody: [
        "නව විදේශ ගමන් බලපත්‍රයක් ලබා ගැනීමට හෝ අලුත් කිරීමට පැමිණෙන සියලුම අයදුම්කරුවන් කලින් මාර්ගගතව දිනයක් වෙන් කර ගැනීම අනිවාර්ය වේ.",
        "පැමිණීමට පෙර අනුමත ඡායාරූප ශාලාවකින් ICAO ඡායාරූප රිසිට්පත ලබා ගන්න. ක්ෂණික ඇමතුම්: 1962.",
      ],
    },
    ta: {
      title: "கடவுச்சீட்டு (Passport) இணையவழி நேர ஒதுக்கீட்டு முறைமை",
      summary:
        "சாதாரண மற்றும் ஒருநாள் கடவுச்சீட்டு சேவைகளுக்கு பத்தரமுல்லை அல்லது பிராந்திய அலுவலகங்களுக்குச் செல்வதற்கு முன் நேரத்தை ஒதுக்குங்கள்.",
      articleBody: [
        "புதிய கடவுச்சீட்டு பெற அல்லது புதுப்பிக்க விண்ணப்பிப்பவர்கள் முன்கூட்டியே இணையவழியில் நேரத்தை ஒதுக்குவது கட்டாயமாகும்.",
        "அங்கீகரிக்கப்பட்ட புகைப்பட நிலையத்திலிருந்து ICAO புகைப்பட ரசீதைப் பெற்றுக்கொள்ளவும். அவசர இலக்கம்: 1962.",
      ],
    },
  },
  {
    id: "gov-ntmi-dmt",
    category: "transport",
    source: "ntmi.lk",
    url: "https://ntmi.lk",
    en: {
      title: "Driving License Medical Appointment (NTMI) & Motor Traffic Services",
      summary:
        "Book your mandatory National Transport Medical Institute (NTMI) medical fitness certificate online prior to driving license issuance or renewal.",
      articleBody: [
        "Applicants for a new driving license or renewal must obtain a medical fitness certificate from the National Transport Medical Institute (NTMI).",
        "Booking an appointment online via ntmi.lk avoids queues at Nugegoda, Werahera, and district branches. Hotline: 225.",
      ],
    },
    si: {
      title: "රියදුරු බලපත්‍ර වෛද්‍ය සහතික (NTMI) මාර්ගගත දින වෙන් කිරීම",
      summary:
        "නව රියදුරු බලපත්‍රයක් ලබා ගැනීමට හෝ අලුත් කිරීමට අවශ්‍ය ජාතික ප්‍රවාහන වෛද්‍ය ආයතනයේ (NTMI) වෛද්‍ය පරීක්ෂණය සඳහා දිනයක් වෙන් කර ගන්න.",
      articleBody: [
        "රියදුරු බලපත්‍ර අයදුම් කිරීමට සහ අලුත් කිරීමට ජාතික ප්‍රවාහන වෛද්‍ය ආයතනයේ (NTMI) වෛද්‍ය යෝග්‍යතා සහතිකය අනිවාර්ය වේ.",
        "ntmi.lk හරහා කලින් දිනයක් වෙන් කර ගැනීමෙන් පෝලිම් වලින් තොරව සේවාව ලබා ගත හැක. ක්ෂණික ඇමතුම්: 225.",
      ],
    },
    ta: {
      title: "சாரதி அனுமதிப்பத்திர மருத்துவச் சான்றிதழ் (NTMI) நேர ஒதுக்கீடு",
      summary:
        "புதிய சாரதி அனுமதிப்பத்திரம் பெற அல்லது புதுப்பிக்க தேசிய போக்குவரத்து மருத்துவ நிறுவனத்தின் (NTMI) மருத்துவப் பரிசோதனைக்கு நேரத்தை ஒதுக்குங்கள்.",
      articleBody: [
        "சாரதி அனுமதிப்பத்திரத்திற்கு விண்ணப்பிக்கவும் புதுப்பிக்கவும் NTMI மருத்துவத் தகுதிச் சான்றிதழ் கட்டாயமாகும்.",
        "ntmi.lk மூலம் முன்கூட்டியே நேரத்தை ஒதுக்கி வரிசைகளைத் தவிர்க்கலாம். அவசர இலக்கம்: 225.",
      ],
    },
  },
  {
    id: "gov-aswesuma",
    category: "welfare_finance",
    source: "wbb.gov.lk",
    url: "https://wbb.gov.lk",
    en: {
      title: "Aswesuma Welfare Benefit Status & Beneficiary Portal",
      summary:
        "Verify Aswesuma welfare allowance eligibility, household payment status, and appeal updates online through the Welfare Benefits Board.",
      articleBody: [
        "Citizens can check their Aswesuma household selection status and monthly allowance category directly on the Welfare Benefits Board portal.",
        "Enter your Household Reference Number or NIC on wbb.gov.lk or call hotline 1924 for assistance.",
      ],
    },
    si: {
      title: "අස්වැසුම සුබසාධන ප්‍රතිලාභ තත්ත්වය පරීක්ෂා කිරීමේ ද්වාරය",
      summary:
        "අස්වැසුම සුබසාධන දීමනා සුදුසුකම්, ගෙවීම් තත්ත්වය සහ අභියාචනා යාවත්කාලීන කිරීම් සුබසාධක ප්‍රතිලාභ මණ්ඩල වෙබ් අඩවියෙන් පරීක්ෂා කරන්න.",
      articleBody: [
        "සුබසාධක ප්‍රතිලාභ මණ්ඩලයේ (wbb.gov.lk) නිල වෙබ් අඩවියට පිවිස ඔබගේ ගෘහ ඒකක අංකය හෝ හැඳුනුම්පත් අංකය ඇතුළත් කර අස්වැසුම තත්ත්වය පරීක්ෂා කළ හැක.",
        "වැඩි විස්තර සඳහා 1924 ක්ෂණික ඇමතුම් අංකය අමතන්න.",
      ],
    },
    ta: {
      title: "அஸ்வெசும நலன்புரி கொடுப்பனவு நிலை & பயனாளர் தளம்",
      summary:
        "அஸ்வெசும நலன்புரி கொடுப்பனவு தகுதி, கொடுப்பனவு நிலை மற்றும் மேல்முறையீட்டு விவரங்களை நலன்புரி நன்மைகள் சபை தளத்தில் சரிபார்க்கவும்.",
      articleBody: [
        "நலன்புரி நன்மைகள் சபையின் (wbb.gov.lk) இணையதளத்தில் உங்கள் குடும்பக் குறிப்பு இலக்கம் அல்லது அடையாள அட்டை இலக்கத்தை உள்ளிட்டு அஸ்வெசும நிலையை அறியலாம்.",
        "மேலதிக விவரங்களுக்கு 1924 என்ற அவசர இலக்கத்தை அழைக்கவும்.",
      ],
    },
  },
];

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    aiBadge: string;
    verifiedGov: string;
    readMore: string;
    visitArticleCta: string;
    loadMore: string;
    showingCount: string;
    close: string;
    emptyCategory: string;
    categories: Record<"all" | NewsCategory, string>;
  }
> = {
  en: {
    title: "Official Sri Lanka Government News & Notices",
    subtitle:
      "Browse verified Sri Lankan state announcements, exam notices, gazettes, and public service updates by category.",
    aiBadge: "Official State Directory — .gov.lk & news.lk",
    verifiedGov: "Verified Government Source",
    readMore: "View details",
    visitArticleCta: "Open Official Portal",
    loadMore: "Show More",
    showingCount: "Showing",
    close: "Close",
    emptyCategory: "No notices in this category right now. Select All.",
    categories: {
      all: "All",
      exams: "Exams & Education",
      jobs_gazette: "Jobs & Gazette",
      identity: "NIC & Passport",
      transport: "Transport",
      welfare_finance: "Welfare & Economy",
      notices: "State Notices",
    },
  },
  si: {
    title: "නිල රාජ්‍ය පුවත් සහ නිවේදන",
    subtitle:
      "රජයේ නිල නිවේදන, විභාග තොරතුරු, ගැසට් පත්‍ර සහ රාජ්‍ය සේවා යාවත්කාලීන කිරීම් අංශ අනුව පහසුවෙන් බලන්න.",
    aiBadge: "නිල රාජ්‍ය ද්වාර — .gov.lk & news.lk",
    verifiedGov: "නිල රාජ්‍ය මූලාශ්‍රය",
    readMore: "විස්තර බලන්න",
    visitArticleCta: "නිල වෙබ් අඩවියට පිවිසෙන්න",
    loadMore: "තවත් පෙන්වන්න",
    showingCount: "පෙන්වන ගණන",
    close: "වසන්න",
    emptyCategory: "මෙම අංශය සඳහා නිවේදන දැනට නොමැත. 'සියල්ල' බලන්න.",
    categories: {
      all: "සියල්ල",
      exams: "විභාග හා අධ්‍යාපන",
      jobs_gazette: "රැකියා හා ගැසට්",
      identity: "හැඳුනුම්පත් හා පාස්පෝට්",
      transport: "ප්‍රවාහන",
      welfare_finance: "සුබසාධන හා ආර්ථික",
      notices: "රාජ්‍ය නිවේදන",
    },
  },
  ta: {
    title: "அதிகாரப்பூர்வ அரசாங்க செய்திகள் & அறிவிப்புகள்",
    subtitle:
      "அரசாங்க அறிவிப்புகள், பரீட்சை தகவல்கள், வர்த்தமானிகள் மற்றும் பொதுச் சேவை புதுப்பிப்புகளைப் பிரிவு வாரியாகப் பாருங்கள்.",
    aiBadge: "அதிகாரப்பூர்வ அரசு தளம் — .gov.lk & news.lk",
    verifiedGov: "உத்தியோகபூர்வ அரசு மூலம்",
    readMore: "விவரங்களைப் பார்க்க",
    visitArticleCta: "அதிகாரப்பூர்வ தளத்திற்குச் செல்ல",
    loadMore: "மேலும் காட்டு",
    showingCount: "காட்டப்படுபவை",
    close: "மூடு",
    emptyCategory: "இந்தப் பிரிவில் தற்போது அறிவிப்புகள் இல்லை.",
    categories: {
      all: "அனைத்தும்",
      exams: "பரீட்சை & கல்வி",
      jobs_gazette: "வேலைவாய்ப்பு & வர்த்தமானி",
      identity: "அடையாள அட்டை & கடவுச்சீட்டு",
      transport: "போக்குவரத்து",
      welfare_finance: "நலன்புரி & பொருளாதாரம்",
      notices: "அரச அறிவிப்புகள்",
    },
  },
};

export function GovNewsSection({ language }: GovNewsSectionProps) {
  const [category, setCategory] = useState<"all" | NewsCategory>("all");
  const [visibleCount, setVisibleCount] = useState(6);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const t = COPY[language] || COPY.en;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selectedNewsId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedNewsId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedNewsId]);

  useEffect(() => {
    setVisibleCount(6);
  }, [category]);

  const activeList = useMemo(
    () =>
      OFFICIAL_BULLETINS.map((item) => {
        const localized = item[language] || item.en;
        return {
          id: item.id,
          category: item.category,
          source: item.source,
          url: item.url,
          title: localized.title,
          summary: localized.summary,
          articleBody: localized.articleBody,
        };
      }),
    [language]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<"all" | NewsCategory, number> = {
      all: activeList.length,
      exams: 0,
      jobs_gazette: 0,
      identity: 0,
      transport: 0,
      welfare_finance: 0,
      notices: 0,
    };
    for (const item of activeList) {
      counts[item.category] += 1;
    }
    return counts;
  }, [activeList]);

  const filtered =
    category === "all"
      ? activeList
      : activeList.filter((i) => i.category === category);

  const displayedItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const selectedNews =
    activeList.find((i) => i.id === selectedNewsId) || null;

  const categoryKeys: Array<"all" | NewsCategory> = [
    "all",
    "exams",
    "jobs_gazette",
    "identity",
    "transport",
    "welfare_finance",
    "notices",
  ];

  const readerOverlay =
    selectedNews && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6 bg-stone-900/20 backdrop-blur-[2px]"
            onClick={() => setSelectedNewsId(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="flex max-h-[86dvh] sm:max-h-[85vh] w-full sm:max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-stone-200/90 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] dark:border-slate-700/80 dark:bg-[#131A2A]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-center pt-3 pb-1 sm:hidden">
                <span className="h-1.5 w-11 rounded-full bg-stone-300 dark:bg-slate-600" />
              </div>

              <div className="border-b border-stone-100 px-5 pt-3 pb-4 sm:px-7 sm:pt-6 sm:pb-5 dark:border-slate-800">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-[#8D153A] dark:bg-amber-400/15 dark:text-amber-300">
                    {t.categories[selectedNews.category] ||
                      selectedNews.category}
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelectedNewsId(null)}
                    aria-label={t.close}
                    className="rounded-full bg-stone-100 p-2 text-slate-600 transition hover:bg-stone-200 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="mt-3 text-base sm:text-xl font-extrabold leading-snug text-slate-900 dark:text-white">
                  {selectedNews.title}
                </h3>

                <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    {t.verifiedGov} — <strong>{selectedNews.source}</strong>
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5 space-y-5">
                <div className="space-y-3.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[15px]">
                  {selectedNews.articleBody.map((paragraph, index) => (
                    <p key={index} className="leading-7">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-stone-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {selectedNews.source} — Official Link
                  </p>
                  <a
                    href={selectedNews.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-bold text-[#8D153A] underline hover:text-[#B91C1C] dark:text-amber-300 sm:text-sm"
                  >
                    <span>{selectedNews.url}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-stone-100 bg-stone-50/70 px-5 py-3.5 sm:px-7 sm:py-4 dark:border-slate-800 dark:bg-slate-900/80">
                <button
                  type="button"
                  onClick={() => setSelectedNewsId(null)}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {t.close}
                </button>

                <a
                  href={selectedNews.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8D153A] to-[#B91C1C] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-95"
                >
                  {t.visitArticleCta}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-civic-maroon/10 px-3 py-1 text-xs font-bold text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
            <Newspaper className="h-3.5 w-3.5" />
            {t.aiBadge}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <ShieldCheck className="h-3 w-3" />
            {t.verifiedGov}
          </span>
        </div>
        <h2 className="mt-2 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
          {t.title}
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
          {t.subtitle}
        </p>
      </div>

      <div className="relative flex items-center gap-1.5 rounded-2xl border border-stone-200/80 bg-white p-2 shadow-xs dark:border-slate-800 dark:bg-[#0F172A]">
        <button
          type="button"
          aria-label="Scroll categories left"
          onClick={() => {
            const el = document.getElementById("gov-news-cat-bar");
            el?.scrollBy({ left: -220, behavior: "smooth" });
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-slate-600 transition hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          ‹
        </button>

        <div
          id="gov-news-cat-bar"
          className="flex flex-1 flex-nowrap items-center gap-2 overflow-x-auto scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {categoryKeys.map((cat) => {
            const active = category === cat;
            const count = categoryCounts[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#8D153A] to-[#B91C1C] text-white shadow-sm dark:from-amber-500 dark:to-amber-600 dark:text-slate-950"
                    : "bg-stone-100 text-slate-700 hover:bg-stone-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                <span>{t.categories[cat]}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active
                      ? "bg-white/25 text-white dark:bg-slate-950/20 dark:text-slate-950"
                      : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label="Scroll categories right"
          onClick={() => {
            const el = document.getElementById("gov-news-cat-bar");
            el?.scrollBy({ left: 220, behavior: "smooth" });
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-slate-600 transition hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          ›
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {t.emptyCategory}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {displayedItems.map((item) => {
              const isSelected = selectedNewsId === item.id;
              return (
                <article
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedNewsId(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedNewsId(item.id);
                    }
                  }}
                  className={`group cursor-pointer flex flex-col justify-between rounded-2xl border bg-white p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 dark:bg-[#131A2A] ${
                    isSelected
                      ? "border-[#8D153A] ring-2 ring-[#8D153A]/20 shadow-md dark:border-amber-400 dark:ring-amber-400/20"
                      : "border-stone-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] hover:border-[#8D153A]/40 dark:border-slate-800/90 dark:shadow-none dark:hover:border-amber-400/40"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-civic-maroon dark:bg-slate-800 dark:text-amber-300">
                        {t.categories[item.category] || item.category}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 transition group-hover:text-[#8D153A] dark:text-white dark:group-hover:text-amber-300">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {item.source}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8D153A] transition-transform group-hover:translate-x-0.5 dark:text-amber-300">
                      {t.readMore}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-center gap-2.5 pt-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.showingCount} {displayedItems.length} / {filtered.length}
            </p>
            {hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8D153A] to-[#B91C1C] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-95 dark:from-amber-500 dark:to-amber-600 dark:text-slate-950"
              >
                <ChevronDown className="h-4 w-4" />
                {t.loadMore} ({filtered.length - displayedItems.length}+)
              </button>
            )}
          </div>
        </>
      )}

      {readerOverlay}
    </section>
  );
}
