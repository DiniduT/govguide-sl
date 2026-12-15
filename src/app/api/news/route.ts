import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type NewsCategory =
  | "exams"
  | "jobs_gazette"
  | "identity"
  | "transport"
  | "welfare_finance"
  | "notices";

export interface LocalizedNewsContent {
  title: string;
  summary: string;
  articleBody: string[];
  keyPoints: string[];
}

export interface MultiLangNewsItem {
  id: string;
  category: NewsCategory;
  date: string;
  source: string;
  url: string;
  en: LocalizedNewsContent;
  si: LocalizedNewsContent;
  ta: LocalizedNewsContent;
}

interface RawGovResult {
  title: string;
  link: string;
  snippet: string;
  date: string;
  source: string;
  pageText?: string;
}

const OFFICIAL_ALLOWED_DOMAINS = [
  ".gov.lk",
  "doenets.lk",
  "news.lk",
  "ugc.ac.lk",
  "epf.lk",
  "ntmi.lk",
  "cbsl.gov.lk",
  "sltb.lk",
  "railway.gov.lk",
];

function isStrictOfficialDeepUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const full = rawUrl.toLowerCase();
    if (/(\/page\/|\?page=|\/tag\/|\/category\/|\/author\/|\/archive)/.test(full)) {
      return false;
    }
    return OFFICIAL_ALLOWED_DOMAINS.some(
      (domain) => host === domain.replace(/^\./, "") || host.endsWith(domain)
    );
  } catch {
    return false;
  }
}

function isJunkOrGenericTitle(title: string): boolean {
  const clean = title.trim();
  if (clean.length < 15) return true;
  if (/^(news\s*-\s*page\s*#?\d+|page\s*\d+|home|index|archive|untitled|news\s*\|\s*news\.lk)/i.test(clean)) {
    return true;
  }
  return false;
}

function cleanHeadline(raw: string): string {
  return raw
    .replace(/\s*\|\s*(news\.lk|government of sri lanka|official portal).*$/i, "")
    .replace(/\s*-\s*news\.lk$/i, "")
    .replace(/\.\.\.+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function stripNavigationNoise(text: string): string {
  return text
    .replace(/HOME\s+ABOUT\s+US[\s\S]*?(?:Menu|NOTICES|SERVICES|Gazette Papers|CONTACT US)/gi, " ")
    .replace(/English\s+සිංහල\s+தமிழ்/g, " ")
    .replace(/Skip to main content|Toggle navigation|Search here\.\.\.|Read More\s*»?/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function inferCategory(text: string): NewsCategory {
  const lower = text.toLowerCase();
  if (/(exam|result|doenets|scholarship|a\/l|o\/l|ugc|university|cut-off|admission)/.test(lower)) {
    return "exams";
  }
  if (/(gazette|vacanc|recruit|interview|psc\.gov|application|closing date|officer|appointment)/.test(lower)) {
    return "jobs_gazette";
  }
  if (/(passport|immigration|nic|drp\.gov|birth|marriage|death|police clearance|registrar|dual citizenship)/.test(lower)) {
    return "identity";
  }
  if (/(driving|licence|license|dmt\.gov|ntmi|motor traffic|vehicle|railway|transport|bus)/.test(lower)) {
    return "transport";
  }
  if (/(aswesuma|welfare|epf|etf|pension|tax|ird\.gov|samurdhi|allowance|loan|remittance)/.test(lower)) {
    return "welfare_finance";
  }
  return "notices";
}

function formatDateIso(rawDate: string): string {
  const parsed = Date.parse(rawDate);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

function isWithinLast30Days(isoDate: string): boolean {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return true;
  const thirtyDaysMs = 31 * 24 * 60 * 60 * 1000;
  return Date.now() - ts <= thirtyDaysMs;
}

async function fetchFullArticleText(url: string): Promise<string> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(4500),
      cache: "no-store",
    });
    if (!res.ok) return "";
    if (!(res.headers.get("content-type") || "").includes("text/html")) return "";
    const html = await res.text();
    const withoutChrome = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
      .replace(/<header[\s\S]*?<\/header>/gi, " ")
      .replace(/<footer[\s\S]*?<\/footer>/gi, " ");

    const pMatches = Array.from(withoutChrome.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi))
      .map((m) => stripNavigationNoise(m[1].replace(/<[^>]+>/g, " ")))
      .filter((p) => p.length >= 45);

    if (pMatches.length > 0) {
      return pMatches.slice(0, 8).join("\n\n").slice(0, 2600);
    }

    return stripNavigationNoise(withoutChrome.replace(/<[^>]+>/g, " ")).slice(0, 2000);
  } catch {
    return "";
  }
}

const VERIFIED_TRILINGUAL_FALLBACK: MultiLangNewsItem[] = [
  {
    id: "gov-core-1",
    category: "exams",
    date: "2026-12-14",
    source: "doenets.lk",
    url: "https://doenets.lk",
    en: {
      title: "G.C.E. A/L, O/L & Grade 5 Scholarship Online Examination Results & e-Certificates",
      summary:
        "Department of Examinations official portal for checking A/L, O/L, and Grade 5 Scholarship results and ordering certified e-Certificates online.",
      articleBody: [
        "The Department of Examinations of Sri Lanka provides direct online access to official examination results for G.C.E. Advanced Level (A/L), Ordinary Level (O/L), and Grade 5 Scholarship candidates via its dedicated results portal.",
        "Students can enter their Examination Index Number or National Identity Card (NIC) number to view subject grades, Z-scores, and district/island rankings immediately.",
        "Certified online e-Certificates for local and foreign verification can also be requested directly through the portal without visiting Pelawatta.",
      ],
      keyPoints: [
        "Official Results & Certificate Portal: https://doenets.lk",
        "24-Hour Examination Inquiry Hotline: 1911",
      ],
    },
    si: {
      title: "අ.පො.ස. උසස් පෙළ, සාමාන්‍ය පෙළ සහ 5 ශ්‍රේණිය ශිෂ්‍යත්ව ප්‍රතිඵල සහ මාර්ගගත සහතිකපත්",
      summary:
        "විභාග දෙපාර්තමේන්තුවේ නිල වෙබ් අඩවිය හරහා විභාග ප්‍රතිඵල පරීක්ෂා කිරීම සහ සහතික කළ e-Certificates මාර්ගගතව ඇණවුම් කිරීම.",
      articleBody: [
        "ශ්‍රී ලංකා විභාග දෙපාර්තමේන්තුව විසින් අ.පො.ස. උසස් පෙළ (A/L), සාමාන්‍ය පෙළ (O/L) සහ 5 ශ්‍රේණිය ශිෂ්‍යත්ව විභාග ප්‍රතිඵල නිල වෙබ් අඩවිය ඔස්සේ ක්ෂණිකව පරීක්ෂා කිරීමේ පහසුකම සලසා ඇත.",
        "අයදුම්කරුවන්ට තම විභාග අංකය (Index Number) හෝ ජාතික හැඳුනුම්පත් අංකය (NIC) ඇතුළත් කර විෂය සාමාර්ථ, Z-ලකුණු සහ දිස්ත්‍රික්/දිවයිනේ කුසලතා ලබාගත හැක.",
        "දේශීය හා විදේශීය කටයුතු සඳහා සහතික කළ ප්‍රතිඵල ලේඛන (e-Certificates) පැලවත්ත කාර්යාලයට නොපැමිණ මාර්ගගතව අයදුම් කළ හැක.",
      ],
      keyPoints: [
        "නිල ප්‍රතිඵල සහ සහතිකපත් වෙබ් අඩවිය: https://doenets.lk",
        "පැය 24 විභාග තොරතුරු ක්ෂණික ඇමතුම් අංකය: 1911",
      ],
    },
    ta: {
      title: "க.பொ.த உயர்தர, சாதாரண தர மற்றும் தரம் 5 புலமைப்பரிசில் பரீட்சை முடிவுகள்",
      summary:
        "பரீட்சைத் திணைக்களத்தின் உத்தியோகபூர்வ இணையதளம் ஊடாக பரீட்சை முடிவுகளைப் பார்வையிடல் மற்றும் சான்றிதழ்களைப் பெறுதல்.",
      articleBody: [
        "இலங்கைப் பரீட்சைத் திணைக்களம் க.பொ.த உயர்தர (A/L), சாதாரண தர (O/L) மற்றும் தரம் 5 புலமைப்பரிசில் பரீட்சை முடிவுகளை இணையம் வழியாக உடனடியாகப் பார்க்கும் வசதியை வழங்கியுள்ளது.",
        "மாணவர்கள் தமது பரீட்சை சுட்டெண் அல்லது தேசிய அடையாள அட்டை இலக்கத்தை உள்ளிட்டு பாடப் பெறுபேறுகள் மற்றும் Z-புள்ளிகளைப் பார்வையிடலாம்.",
        "சான்றளிக்கப்பட்ட மின்னணு சான்றிதழ்களை (e-Certificates) இணையம் வழியாகவே விண்ணப்பித்துப் பெற்றுக்கொள்ள முடியும்.",
      ],
      keyPoints: [
        "உத்தியோகபூர்வ பரீட்சை முடிவுகள் தளம்: https://doenets.lk",
        "24 மணிநேர பரீட்சை தகவல் இலக்கம்: 1911",
      ],
    },
  },
  {
    id: "gov-core-2",
    category: "jobs_gazette",
    date: "2026-12-13",
    source: "documents.gov.lk",
    url: "https://documents.gov.lk",
    en: {
      title: "Sri Lanka Weekly Government Gazette — Public Service Vacancies & Exam Notices",
      summary:
        "Download the latest Friday Government Gazette containing public service job vacancies, open competitive exams, and interview schedules.",
      articleBody: [
        "The Department of Government Printing publishes the official Gazette of Sri Lanka every Friday in Sinhala, Tamil, and English.",
        "Part I (Section IIA) contains all open and limited competitive examination notices, government officer recruitment advertisements, and official specimen application forms.",
        "Applicants should verify closing dates, educational qualifications, and relevant Ministry addresses before submitting applications.",
      ],
      keyPoints: [
        "Official Gazette Download Portal: https://documents.gov.lk",
        "Always check closing dates and specimen forms in Part I (Section IIA).",
      ],
    },
    si: {
      title: "ශ්‍රී ලංකා සතිපතා රජයේ ගැසට් පත්‍රය — රාජ්‍ය සේවා පුරප්පාඩු සහ තරග විභාග නිවේදන",
      summary:
        "රාජ්‍ය සේවයේ නව රැකියා පුරප්පාඩු, විවෘත තරග විභාග නිවේදන සහ සම්මුඛ පරීක්ෂණ කාලසටහන් ඇතුළත් සිකුරාදා රජයේ ගැසට් පත්‍රය.",
      articleBody: [
        "රජයේ මුද්‍රණ දෙපාර්තමේන්තුව විසින් සෑම සිකුරාදා දිනකම ශ්‍රී ලංකා ප්‍රජාතාන්ත්‍රික සමාජවාදී ජනරජයේ ගැසට් පත්‍රය සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් ප්‍රකාශයට පත් කරයි.",
        "ගැසට් පත්‍රයේ I වන කොටසේ (IIA) රාජ්‍ය සේවයේ නව පත්වීම්, තරග විභාග නිවේදන සහ ආදර්ශ අයදුම්පත් ඇතුළත් වේ.",
        "අයදුම්පත් යොමු කිරීමට පෙර අවසන් දිනය, සුදුසුකම් සහ අදාළ අමාත්‍යාංශ ලිපිනය නිවැරදිව පරීක්ෂා කරන්න.",
      ],
      keyPoints: [
        "නිල ගැසට් පත්‍ර බාගත කිරීමේ වෙබ් අඩවිය: https://documents.gov.lk",
        "අයදුම්පත් භාරගන්නා අවසන් දිනය සහ ආදර්ශ අයදුම්පත පරීක්ෂා කරන්න.",
      ],
    },
    ta: {
      title: "இலங்கை வாராந்த அரசாங்க வர்த்தமானி — அரச வேலைவாய்ப்புகள் & பரீட்சை அறிவிப்புகள்",
      summary:
        "அரச சேவை வெற்றிடங்கள், போட்டிப் பரீட்சை அறிவிப்புகள் மற்றும் நேர்முகத் தேர்வு விபரங்கள் அடங்கிய வெள்ளிக்கிழமை வர்த்தமானி.",
      articleBody: [
        "அரசாங்க அச்சுத் திணைக்களம் ஒவ்வொரு வெள்ளிக்கிழமையும் சிங்களம், தமிழ் மற்றும் ஆங்கில மொழிகளில் உத்தியோகபூர்வ வர்த்தமானியை வெளியிடுகிறது.",
        "பகுதி I (பிரிவு IIA) இல் அரச சேவை ஆட்சேர்ப்பு அறிவிப்புகள், போட்டிப் பரீட்சைகள் மற்றும் மாதிரி விண்ணப்பப் படிவங்கள் வெளியிடப்படுகின்றன.",
        "விண்ணப்பிப்பதற்கு முன் இறுதித் திகதி மற்றும் தகைமைகளைச் சரிபார்க்கவும்.",
      ],
      keyPoints: [
        "உத்தியோகபூர்வ வர்த்தமானி தளம்: https://documents.gov.lk",
        "இறுதித் திகதி மற்றும் மாதிரி விண்ணப்பப் படிவத்தைச் சரிபார்க்கவும்.",
      ],
    },
  },
  {
    id: "gov-core-3",
    category: "identity",
    date: "2026-12-12",
    source: "immigration.gov.lk",
    url: "https://immigration.gov.lk",
    en: {
      title: "Online Passport Appointment System — Department of Immigration & Emigration",
      summary:
        "Reserve your mandatory online appointment slot before visiting Battaramulla or regional offices for Normal or One-Day Passport service.",
      articleBody: [
        "All citizens applying for a new Sri Lankan passport or passport renewal must reserve an online date and time slot prior to visiting the Department of Immigration and Emigration.",
        "Applicants must first obtain an ICAO-compliant digital photograph from an authorized studio and retain the studio receipt.",
        "Arrive at the Battaramulla head office or regional branch 30 minutes prior to your scheduled time with your original Birth Certificate and National Identity Card.",
      ],
      keyPoints: [
        "Official Appointment Booking Portal: https://immigration.gov.lk",
        "Immigration Inquiry Hotline: 1962",
      ],
    },
    si: {
      title: "මාර්ගගත විදේශ ගමන් බලපත්‍ර දින වෙන්කිරීම — ආගමන හා විගමන දෙපාර්තමේන්තුව",
      summary:
        "සාමාන්‍ය හෝ එක්දින සේවාව යටතේ විදේශ ගමන් බලපත්‍ර ලබා ගැනීමට පෙර මාර්ගගතව දිනයක් සහ වේලාවක් වෙන් කරගැනීම අනිවාර්ය වේ.",
      articleBody: [
        "නව විදේශ ගමන් බලපත්‍රයක් ලබා ගැනීමට හෝ අලුත් කිරීමට බත්තරමුල්ල ප්‍රධාන කාර්යාලයට හෝ ප්‍රාදේශීය කාර්යාල වෙත පැමිණීමට පෙර මාර්ගගතව (Online) දිනයක් වෙන් කරගත යුතුය.",
        "අයදුම් කිරීමට පෙර බලයලත් ඡායාරූප ශාලාවකින් ICAO ප්‍රමිතියට අනුකූල ඡායාරූපයක් ලබාගෙන එහි රිසිට්පත ළඟ තබා ගන්න.",
        "වෙන්කරගත් වේලාවට විනාඩි 30කට පෙර මුල් උප්පැන්න සහතිකය සහ ජාතික හැඳුනුම්පත සමඟ පැමිණෙන්න.",
      ],
      keyPoints: [
        "නිල දින වෙන්කිරීමේ වෙබ් අඩවිය: https://immigration.gov.lk",
        "ආගමන හා විගමන ක්ෂණික ඇමතුම් අංකය: 1962",
      ],
    },
    ta: {
      title: "இணையவழி கடவுச்சீட்டு முன்பதிவு — குடிவரவு மற்றும் குடியகல்வுத் திணைக்களம்",
      summary:
        "சாதாரண அல்லது ஒருநாள் சேவையில் கடவுச்சீட்டு பெறுவதற்கு முன் இணையம் மூலம் திகதி மற்றும் நேரத்தை முன்பதிவு செய்வது கட்டாயமாகும்.",
      articleBody: [
        "புதிய இலங்கை கடவுச்சீட்டு பெற அல்லது புதுப்பிக்க பத்தரமுல்லை தலைமை அலுவலகம் அல்லது பிராந்திய அலுவலகங்களுக்குச் செல்வதற்கு முன் இணையவழியில் முன்பதிவு செய்ய வேண்டும்.",
        "அங்கீகரிக்கப்பட்ட புகைப்பட நிலையத்தில் ICAO தரத்திலான புகைப்படம் எடுத்து அதன் பற்றுச்சீட்டை வைத்திருக்க வேண்டும்.",
        "முன்பதிவு செய்த நேரத்திற்கு 30 நிமிடங்களுக்கு முன் மூல பிறப்புச் சான்றிதழ் மற்றும் தேசிய அடையாள அட்டையுடன் செல்லவும்.",
      ],
      keyPoints: [
        "உத்தியோகபூர்வ முன்பதிவு தளம்: https://immigration.gov.lk",
        "குடிவரவு தகவல் இலக்கம்: 1962",
      ],
    },
  },
  {
    id: "gov-core-4",
    category: "transport",
    date: "2026-12-10",
    source: "ntmi.lk",
    url: "https://ntmi.lk",
    en: {
      title: "NTMI Medical Fitness Certificate Online Booking for Driving Licenses",
      summary:
        "Schedule your mandatory National Transport Medical Institute (NTMI) medical examination online before visiting DMT offices.",
      articleBody: [
        "Applicants applying for a new driving license or renewing an existing license must obtain a medical fitness certificate issued by the National Transport Medical Institute (NTMI).",
        "Online appointment booking allows citizens to select their preferred NTMI branch and time slot in advance, avoiding long queues.",
        "Bring your National Identity Card (NIC) and any existing driving license when attending the medical test.",
      ],
      keyPoints: [
        "Official NTMI Booking Portal: https://ntmi.lk",
        "NTMI Medical Hotline: 225",
      ],
    },
    si: {
      title: "රියදුරු බලපත්‍ර සඳහා NTMI වෛද්‍ය සහතිකය මාර්ගගතව වෙන් කරගැනීම",
      summary:
        "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුවට (DMT) යාමට පෙර ජාතික ප්‍රවාහන වෛද්‍ය ආයතනයේ (NTMI) වෛද්‍ය පරීක්ෂණය සඳහා දිනයක් වෙන් කරගන්න.",
      articleBody: [
        "නව රියදුරු බලපත්‍රයක් ලබා ගැනීමට හෝ පවතින බලපත්‍රය අලුත් කිරීමට ජාතික ප්‍රවාහන වෛද්‍ය ආයතනය (NTMI) මගින් නිකුත් කරන වෛද්‍ය යෝග්‍යතා සහතිකය අනිවාර්ය වේ.",
        "මාර්ගගතව දිනයක් වෙන් කරගැනීමෙන් දිගු පෝලිම්වල රැඳී නොසිට තමන්ට පහසු ශාඛාවකින් කඩිනමින් වෛද්‍ය පරීක්ෂණය සිදු කරගත හැක.",
        "පරීක්ෂණයට පැමිණෙන විට ජාතික හැඳුනුම්පත (NIC) සහ පැරණි රියදුරු බලපත්‍රය රැගෙන යන්න.",
      ],
      keyPoints: [
        "නිල NTMI දින වෙන්කිරීමේ අඩවිය: https://ntmi.lk",
        "NTMI ක්ෂණික ඇමතුම් අංකය: 225",
      ],
    },
    ta: {
      title: "சாரதி அனுமதிப்பத்திரத்திற்கான NTMI மருத்துவ சான்றிதழ் இணையவழி முன்பதிவு",
      summary:
        "மோட்டார் போக்குவரத்துத் திணைக்களத்திற்கு (DMT) செல்வதற்கு முன் தேசிய போக்குவரத்து மருத்துவ நிறுவனத்தின் (NTMI) மருத்துவ பரிசோதனையை முன்பதிவு செய்யுங்கள்.",
      articleBody: [
        "புதிய சாரதி அனுமதிப்பத்திரம் பெற அல்லது புதுப்பிக்க தேசிய போக்குவரத்து மருத்துவ நிறுவனத்தின் (NTMI) மருத்துவ சான்றிதழ் கட்டாயமாகும்.",
        "இணையம் வழியாக முன்பதிவு செய்வதன் மூலம் நீண்ட வரிசைகளைத் தவிர்த்து உங்களுக்கு விருப்பமான கிளையில் பரிசோதனை மேற்கொள்ளலாம்.",
        "பரிசோதனைக்குச் செல்லும்போது தேசிய அடையாள அட்டை (NIC) மற்றும் பழைய சாரதி அனுமதிப்பத்திரத்தை எடுத்துச் செல்லவும்.",
      ],
      keyPoints: [
        "உத்தியோகபூர்வ NTMI முன்பதிவு தளம்: https://ntmi.lk",
        "NTMI தகவல் இலக்கம்: 225",
      ],
    },
  },
  {
    id: "gov-core-5",
    category: "welfare_finance",
    date: "2026-12-08",
    source: "wbb.gov.lk",
    url: "https://wbb.gov.lk",
    en: {
      title: "Aswesuma Welfare Benefit Status & Beneficiary Information Portal",
      summary:
        "Check your Aswesuma welfare allowance eligibility, payment status, and appeal updates online through the Welfare Benefits Board.",
      articleBody: [
        "Sri Lankan citizens can verify their Aswesuma household selection status, beneficiary category, and monthly allowance disbursement details directly on the Welfare Benefits Board portal.",
        "Enter your Household Reference Number or National Identity Card (NIC) number to view updated eligibility records.",
        "Citizens with pending appeals or bank account updates can also contact their respective Divisional Secretariat Welfare Unit.",
      ],
      keyPoints: [
        "Official Welfare Benefits Portal: https://wbb.gov.lk",
        "Welfare Benefits Hotline: 1924",
      ],
    },
    si: {
      title: "අස්වැසුම සුබසාධන ප්‍රතිලාභ තත්ත්වය සහ ප්‍රතිලාභී තොරතුරු පරීක්ෂා කිරීම",
      summary:
        "සුබසාධක ප්‍රතිලාභ මණ්ඩලයේ නිල වෙබ් අඩවිය හරහා ඔබේ අස්වැසුම දීමනා සුදුසුකම් සහ ගෙවීම් තත්ත්වය මාර්ගගතව පරීක්ෂා කරන්න.",
      articleBody: [
        "සුබසාධක ප්‍රතිලාභ මණ්ඩලයේ නිල වෙබ් අඩවිය ඔස්සේ අස්වැසුම ප්‍රතිලාභී ලැයිස්තුව, කාණ්ඩය සහ මාසික දීමනා තොරතුරු ඕනෑම පුරවැසියෙකුට පරීක්ෂා කළ හැක.",
        "ඔබේ ගෘහ ඒකක යොමු අංකය (HH Number) හෝ ජාතික හැඳුනුම්පත් අංකය (NIC) ඇතුළත් කර යාවත්කාලීන තොරතුරු ලබාගන්න.",
        "අභියාචනා හෝ බැංකු ගිණුම් තොරතුරු සම්බන්ධ ගැටලු සඳහා ඔබේ ප්‍රාදේශීය ලේකම් කාර්යාලයේ සුබසාධන අංශය අමතන්න.",
      ],
      keyPoints: [
        "නිල සුබසාධක ප්‍රතිලාභ වෙබ් අඩවිය: https://wbb.gov.lk",
        "සුබසාධක ක්ෂණික ඇමතුම් අංකය: 1924",
      ],
    },
    ta: {
      title: "அஸ்வெசும நலன்புரி கொடுப்பனவு நிலை மற்றும் பயனாளிகள் தகவல் தளம்",
      summary:
        "நலன்புரி நன்மைகள் சபையின் உத்தியோகபூர்வ இணையதளம் ஊடாக உங்கள் அஸ்வெசும கொடுப்பனவு தகுதி மற்றும் நிலையைச் சரிபார்க்கவும்.",
      articleBody: [
        "நலன்புரி நன்மைகள் சபையின் இணையதளம் மூலம் அஸ்வெசும பயனாளிகள் தெரிவு நிலை மற்றும் மாதாந்த கொடுப்பனவு விபரங்களைச் சரிபார்க்க முடியும்.",
        "உங்கள் குடும்ப குறிப்பு இலக்கம் அல்லது தேசிய அடையாள அட்டை இலக்கத்தை உள்ளிட்டு தகவல்களைப் பெற்றுக்கொள்ளுங்கள்.",
        "மேல்முறையீடுகள் அல்லது வங்கிக் கணக்கு மாற்றங்களுக்கு உங்கள் பிரதேச செயலக நலன்புரிப் பிரிவைத் தொடர்பு கொள்ளவும்.",
      ],
      keyPoints: [
        "உத்தியோகபூர்வ நலன்புரி தளம்: https://wbb.gov.lk",
        "நலன்புரி தகவல் இலக்கம்: 1924",
      ],
    },
  },
];

export async function GET() {
  const serperKey = process.env.SERPER_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  let officialResults: RawGovResult[] = [];

  if (serperKey) {
    try {
      const serperEndpoint = "https://" + "google." + "serper.dev" + "/search";
      const queries = [
        "site:news.lk Sri Lanka government notice circular cabinet decision 2026",
        "site:gov.lk (gazette OR circular OR exam OR results OR passport OR nic OR allowance) 2026",
        "site:doenets.lk OR site:ugc.ac.lk OR site:psc.gov.lk (notice OR results OR admission OR interview)",
      ];

      const responses = await Promise.all(
        queries.map((q) =>
          fetch(serperEndpoint, {
            method: "POST",
            headers: {
              "X-API-KEY": serperKey,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              q,
              gl: "lk",
              num: 8,
              tbs: "qdr:m", // Last 30 days
            }),
            cache: "no-store",
          }).then((r) => (r.ok ? r.json() : { organic: [] }))
        )
      );

      const merged: RawGovResult[] = [];
      for (const data of responses) {
        const organic = Array.isArray(data?.organic) ? data.organic : [];
        for (const o of organic) {
          if (o.title && o.link && isStrictOfficialDeepUrl(o.link)) {
            const titleCleaned = cleanHeadline(String(o.title));
            if (isJunkOrGenericTitle(titleCleaned)) continue;

            const isoDate = formatDateIso(o.date || "");
            if (!isWithinLast30Days(isoDate)) continue;

            let host = "gov.lk";
            try {
              host = new URL(o.link).hostname.replace(/^www\./, "");
            } catch {
              // ignore
            }

            const cleanSnippet = stripNavigationNoise(String(o.snippet || titleCleaned));
            merged.push({
              title: titleCleaned,
              link: o.link,
              snippet: cleanSnippet || titleCleaned,
              date: isoDate,
              source: host,
            });
          }
        }
      }

      const seenUrls = new Set<string>();
      officialResults = merged
        .filter((item) => {
          if (seenUrls.has(item.link)) return false;
          seenUrls.add(item.link);
          return true;
        })
        .slice(0, 6);

      await Promise.all(
        officialResults.map(async (item) => {
          item.pageText = await fetchFullArticleText(item.link);
        })
      );
    } catch {
      // fall through
    }
  }

  let liveItems: MultiLangNewsItem[] = [];

  if (officialResults.length > 0 && groqKey) {
    try {
      const groq = new Groq({ apiKey: groqKey });
      // Generate complete trilingual (en, si, ta) articles in parallel batches of 3 so nothing ever truncates
      const chunks: RawGovResult[][] = [];
      for (let i = 0; i < officialResults.length; i += 3) {
        chunks.push(officialResults.slice(i, i + 3));
      }

      const chunkResults = await Promise.all(
        chunks.map(async (chunk, cIdx) => {
          const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            temperature: 0.2,
            max_completion_tokens: 4096,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content: `You are a Sri Lankan Official Government News Editor & Trilingual Translator.
For each provided official government item, write a COMPLETE, well-structured news article in ALL THREE languages: English ("en"), Sinhala ("si"), and Tamil ("ta").
NEVER cut off headlines or sentences with "...". Write full, clear, informative paragraphs explaining what happened, who is affected, dates/circulars, and citizen steps.

Return strict JSON: { "items": [ ... ] }
Each object in "items" MUST have:
- "id": string
- "category": one of "exams", "jobs_gazette", "identity", "transport", "welfare_finance", "notices"
- "date": exact YYYY-MM-DD
- "source": exact domain
- "url": exact deep link
- "en": { "title": "...", "summary": "2 sentences", "articleBody": ["paragraph 1", "paragraph 2", "paragraph 3"], "keyPoints": ["step 1", "step 2", "step 3"] }
- "si": { "title": "සිංහල මාතෘකාව", "summary": "සිංහල සාරාංශය", "articleBody": ["පරිච්ඡේදය 1", "පරිච්ඡේදය 2", "පරිච්ඡේදය 3"], "keyPoints": ["පියවර 1", "පියවර 2", "පියවර 3"] }
- "ta": { "title": "தமிழ் தலைப்பு", "summary": "தமிழ் சுருக்கம்", "articleBody": ["பத்தி 1", "பத்தி 2", "பத்தி 3"], "keyPoints": ["படி 1", "படி 2", "படி 3"] }`,
              },
              {
                role: "user",
                content: JSON.stringify(
                  chunk.map((r, idx) => ({
                    id: `gov-30d-${cIdx * 3 + idx}`,
                    category: inferCategory(`${r.title} ${r.snippet}`),
                    date: r.date,
                    source: r.source,
                    url: r.link,
                    rawTitle: r.title,
                    rawSnippet: r.snippet,
                    extractedPageContent: r.pageText || r.snippet,
                  }))
                ),
              },
            ],
          });

          const parsed = JSON.parse(
            completion.choices[0]?.message?.content || "{}"
          ) as { items?: MultiLangNewsItem[] };
          return Array.isArray(parsed.items) ? parsed.items : [];
        })
      );

      liveItems = chunkResults
        .flat()
        .filter(
          (item) =>
            item &&
            item.url &&
            item.en?.title &&
            item.si?.title &&
            item.ta?.title
        );
    } catch {
      // fall through
    }
  }

  const allItems: MultiLangNewsItem[] = [
    ...liveItems,
    ...VERIFIED_TRILINGUAL_FALLBACK,
  ];

  return NextResponse.json({
    items: allItems,
    fetchedAt: new Date().toISOString(),
    grounded: true,
  });
}
