import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type NewsCategory =
  | "exams"
  | "jobs_gazette"
  | "identity"
  | "transport"
  | "welfare_finance"
  | "notices";

export interface DirectNewsItem {
  id: string;
  lang: "en" | "si" | "ta";
  category: NewsCategory;
  date: string;
  source: string;
  url: string;
  title: string;
  summary: string;
  articleBody: string[];
}

function decodeEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8212;|&mdash;/g, "—")
    .replace(/&#8216;|&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8230;/g, "...")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );
}

function stripTags(html: string): string {
  return decodeEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function inferCategory(text: string): NewsCategory {
  const lower = text.toLowerCase();
  if (
    /(exam|result|doenets|scholarship|a\/l|o\/l|ugc|university|education|school|student|විභාග|ප්‍රතිඵල|ශිෂ්‍යත්ව|විශ්වවිද්‍යාල|අධ්‍යාපන|පාසල්|பரீட்சை|கல்வி|பல்கலைக்கழக|மாணவர்)/.test(
      lower
    )
  ) {
    return "exams";
  }
  if (
    /(gazette|vacanc|recruit|interview|psc|appointment|public service|job|ගැසට්|පුරප්පාඩු|රැකියා|පත්වීම්|வர்த்தமானி|வேலைவாய்ப்பு|நியமனம்)/.test(
      lower
    )
  ) {
    return "jobs_gazette";
  }
  if (
    /(passport|immigration|nic|birth|marriage|death|identity|හැඳුනුම්පත්|විදේශ ගමන්|උප්පැන්න|கடவுச்சீட்டு|அடையாள அட்டை)/.test(
      lower
    )
  ) {
    return "identity";
  }
  if (
    /(driving|licence|license|dmt|motor|vehicle|railway|transport|bus|expressway|train|රියදුරු|ප්‍රවාහන|දුම්රිය|බස්|අධිවේගී|போக்குவரத்து|சாரதி|புகையிரத)/.test(
      lower
    )
  ) {
    return "transport";
  }
  if (
    /(aswesuma|welfare|epf|etf|pension|tax|samurdhi|allowance|bank|economy|finance|budget|rupee|අස්වැසුම|සුබසාධන|විශ්‍රාම|බදු|ආර්ථික|මුදල්|நலன்புரி|ஓய்வூதியம்|பொருளாதாரம்)/.test(
      lower
    )
  ) {
    return "welfare_finance";
  }
  return "notices";
}

function isSportsNoise(text: string): boolean {
  const lower = text.toLowerCase();
  return /(cricket|odi|t20|test match|premier league|football|rugby|olympic|ක්‍රිකට්|ටෙස්ට් තරග|පාපන්දු|ரக்பி|கிரிக்கெட்)/.test(
    lower
  );
}

function formatDateIso(rawDate: string): string {
  const parsed = Date.parse(rawDate);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

async function fetchGoogleNewsRss(
  query: string,
  lang: "en" | "si" | "ta",
  hl: string,
  ceid: string
): Promise<DirectNewsItem[]> {
  const results: DirectNewsItem[] = [];
  const seenTitles = new Set<string>();

  try {
    const rssUrl = `https://google.com{encodeURIComponent(
      query
    )}&hl=${encodeURIComponent(hl)}&gl=LK&ceid=${encodeURIComponent(ceid)}`;

    const res = await fetch(rssUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
        Accept: "application/rss+xml, application/xml, text/xml, */*",
      },
      signal: AbortSignal.timeout(7000),
      cache: "no-store",
    });

    if (!res.ok) return results;
    const xml = await res.text();
    if (!xml.includes("<item")) return results;

    const blocks = Array.from(
      xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)
    );

    for (const match of blocks) {
      const block = match[1];
      const rawTitle = stripTags(
        block.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ""
      );
      const sourceTag = stripTags(
        block.match(/<source[^>]*>([\s\S]*?)<\/source>/i)?.[1] || ""
      );

      // Google News titles end with " - Source Name"
      const title = sourceTag
        ? rawTitle.replace(new RegExp(`\\s*-\\s*${sourceTag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"), "").trim()
        : rawTitle.replace(/\s+-\s+[^-]+$/, "").trim();

      const link = stripTags(
        block.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1] || ""
      );
      const pubDate =
        block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] || "";

      const descriptionHtml =
        block.match(/<description[^>]*>([\s\S]*?)<\/description>/i)?.[1] || "";
      const cleanDesc = stripTags(descriptionHtml);

      if (!title || title.length < 12 || !link.startsWith("http")) continue;
      const normTitle = title.toLowerCase();
      if (seenTitles.has(normTitle)) continue;
      if (isSportsNoise(`${title} ${cleanDesc}`)) continue;

      seenTitles.add(normTitle);

      const summary =
        cleanDesc && cleanDesc.length > title.length + 10 ? cleanDesc : title;

      results.push({
        id: `gn-${lang}-${results.length}-${Buffer.from(title).toString("base64").slice(0, 10)}`,
        lang,
        category: inferCategory(`${title} ${summary}`),
        date: formatDateIso(pubDate),
        source: sourceTag || "news.lk",
        url: link,
        title,
        summary,
        articleBody: [
          summary,
          `Source: ${sourceTag || "Official Sri Lanka News Feed"}. Published on ${formatDateIso(pubDate)}. Click "Open Original Article" below to read the full official release.`,
        ],
      });

      if (results.length >= 16) break;
    }
  } catch {
    // Fallback handled below
  }

  return results;
}

const GUARANTEED_PORTAL_BULLETINS: Record<"en" | "si" | "ta", DirectNewsItem[]> = {
  en: [
    {
      id: "portal-en-1",
      lang: "en",
      category: "notices",
      date: new Date().toISOString().slice(0, 10),
      source: "news.lk",
      url: "https://news.lk",
      title: "Department of Government Information — Official Daily News Releases",
      summary:
        "Access official Cabinet decisions, presidential media releases, and ministry announcements directly on news.lk.",
      articleBody: [
        "The Department of Government Information publishes verified daily news bulletins, Cabinet decisions, and official circulars in English, Sinhala, and Tamil.",
      ],
    },
    {
      id: "portal-en-2",
      lang: "en",
      category: "exams",
      date: new Date().toISOString().slice(0, 10),
      source: "doenets.lk",
      url: "https://doenets.lk",
      title: "Department of Examinations — Official Exam Results & Schedules",
      summary:
        "Check G.C.E. A/L, O/L, Grade 5 Scholarship results, and examination timetables directly on doenets.lk.",
      articleBody: [
        "Candidates can verify examination results, download admission cards, and apply for online e-Certificates via doenets.lk or by calling hotline 1911.",
      ],
    },
    {
      id: "portal-en-3",
      lang: "en",
      category: "jobs_gazette",
      date: new Date().toISOString().slice(0, 10),
      source: "documents.gov.lk",
      url: "https://documents.gov.lk",
      title: "Government Gazette of Sri Lanka — Weekly Public Service Vacancies",
      summary:
        "Download the latest Friday Government Gazette containing public sector vacancies, open exam notices, and acts.",
      articleBody: [
        "Official Government Gazettes are published every Friday by the Department of Government Printing in all three languages.",
      ],
    },
    {
      id: "portal-en-4",
      lang: "en",
      category: "identity",
      date: new Date().toISOString().slice(0, 10),
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
      title: "Online Passport Appointment & Application Status Portal",
      summary:
        "Book your mandatory online appointment slot for Normal or One-Day Passport services.",
      articleBody: [
        "Applicants must book an appointment online via immigration.gov.lk before visiting Battaramulla or regional passport offices.",
      ],
    },
  ],
  si: [
    {
      id: "portal-si-1",
      lang: "si",
      category: "notices",
      date: new Date().toISOString().slice(0, 10),
      source: "sinhala.news.lk",
      url: "https://news.lk",
      title: "රජයේ ප්‍රවෘත්ති දෙපාර්තමේන්තුව — නිල දෛනික පුවත් සහ කැබිනට් තීරණ",
      summary:
        "අමාත්‍ය මණ්ඩල තීරණ, රජයේ නිල නිවේදන සහ චක්‍රලේඛ පිළිබඳ නවතම තොරතුරු sinhala.news.lk වෙතින් ලබා ගන්න.",
      articleBody: [
        "රජයේ ප්‍රවෘත්ති දෙපාර්තමේන්තුව විසින් සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂා ත්‍රිත්වයෙන්ම නිල රාජ්‍ය පුවත් ප්‍රකාශයට පත් කරනු ලැබේ.",
      ],
    },
    {
      id: "portal-si-2",
      lang: "si",
      category: "exams",
      date: new Date().toISOString().slice(0, 10),
      source: "doenets.lk",
      url: "https://doenets.lk",
      title: "ශ්‍රී ලංකා විභාග දෙපාර්තමේන්තුව — විභාග ප්‍රතිඵල සහ කාලසටහන්",
      summary:
        "අ.පො.ස. උසස් පෙළ, සාමාන්‍ය පෙළ සහ 5 ශ්‍රේණිය ශිෂ්‍යත්ව විභාග ප්‍රතිඵල doenets.lk වෙබ් අඩවියෙන් පරීක්ෂා කරන්න.",
      articleBody: [
        "විභාග ප්‍රතිඵල පරීක්ෂා කිරීම සහ මාර්ගගත සහතිකපත් (e-Certificates) අයදුම් කිරීම සඳහා doenets.lk වෙත පිවිසෙන්න. ක්ෂණික ඇමතුම්: 1911.",
      ],
    },
    {
      id: "portal-si-3",
      lang: "si",
      category: "jobs_gazette",
      date: new Date().toISOString().slice(0, 10),
      source: "documents.gov.lk",
      url: "https://documents.gov.lk",
      title: "ශ්‍රී ලංකා රජයේ ගැසට් පත්‍රය — සතිපතා රාජ්‍ය සේවා පුරප්පාඩු සහ නිවේදන",
      summary:
        "සෑම සිකුරාදා දිනකම නිකුත් වන රජයේ ගැසට් පත්‍රය සහ රැකියා පුරප්පාඩු අයදුම්පත් බාගත කර ගන්න.",
      articleBody: [
        "රජයේ මුද්‍රණ දෙපාර්තමේන්තුව මගින් සතිපතා නිකුත් කරන නිල ගැසට් පත්‍රය documents.gov.lk වෙතින් ලබා ගත හැක.",
      ],
    },
    {
      id: "portal-si-4",
      lang: "si",
      category: "identity",
      date: new Date().toISOString().slice(0, 10),
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
      title: "විදේශ ගමන් බලපත්‍ර (Passport) මාර්ගගත දින වෙන් කර ගැනීමේ පද්ධතිය",
      summary:
        "සාමාන්‍ය සහ එක්දින පාස්පෝට් සේවාවන් සඳහා කලින් දිනයක් සහ වේලාවක් වෙන් කර ගන්න.",
      articleBody: [
        "බත්තරමුල්ල ප්‍රධාන කාර්යාලයට හෝ ප්‍රාදේශීය කාර්යාල වෙත පැමිණීමට පෙර immigration.gov.lk හරහා දිනයක් වෙන් කර ගැනීම අනිවාර්ය වේ.",
      ],
    },
  ],
  ta: [
    {
      id: "portal-ta-1",
      lang: "ta",
      category: "notices",
      date: new Date().toISOString().slice(0, 10),
      source: "tamil.news.lk",
      url: "https://news.lk",
      title: "அரசாங்க தகவல் திணைக்களம் — உத்தியோகபூர்வ தினசரி செய்திகள்",
      summary:
        "அமைச்சரவை முடிவுகள், ஜனாதிபதி ஊடக அறிக்கைகள் மற்றும் அமைச்சு அறிவிப்புகளை tamil.news.lk தளத்தில் பார்வையிடவும்.",
      articleBody: [
        "அரசாங்க தகவல் திணைக்களம் தமிழ், சிங்களம் மற்றும் ஆங்கிலம் ஆகிய மூன்று மொழிகளிலும் அதிகாரப்பூர்வ செய்திகளை வெளியிடுகிறது.",
      ],
    },
    {
      id: "portal-ta-2",
      lang: "ta",
      category: "exams",
      date: new Date().toISOString().slice(0, 10),
      source: "doenets.lk",
      url: "https://doenets.lk",
      title: "இலங்கை பரீட்சைத் திணைக்களம் — பரீட்சை பெறுபேறுகள் & அட்டவணைகள்",
      summary:
        "க.பொ.த உயர்தர, சாதாரண தர மற்றும் தரம் 5 புலமைப்பரிசில் பரீட்சை பெறுபேறுகளை doenets.lk தளத்தில் பார்வையிடவும்.",
      articleBody: [
        "பரீட்சை பெறுபேறுகளைப் பார்க்கவும் இணையவழி சான்றிதழ்களுக்கு விண்ணப்பிக்கவும் doenets.lk இணையதளத்திற்குச் செல்லவும். அவசர இலக்கம்: 1911.",
      ],
    },
    {
      id: "portal-ta-3",
      lang: "ta",
      category: "jobs_gazette",
      date: new Date().toISOString().slice(0, 10),
      source: "documents.gov.lk",
      url: "https://documents.gov.lk",
      title: "இலங்கை அரசாங்க வர்த்தமானி — வாராந்த அரச தொழில் வெற்றிடங்கள்",
      summary:
        "வெள்ளிக்கிழமைதோறும் வெளியிடப்படும் அரசாங்க வர்த்தமானி மற்றும் போட்டிப் பரீட்சை அறிவிப்புகளைப் பதிவிறக்கவும்.",
      articleBody: [
        "அரசாங்க அச்சுத் திணைக்களத்தினால் வெளியிடப்படும் வாராந்த வர்த்தமானியை documents.gov.lk தளத்தில் பெற்றுக்கொள்ளலாம்.",
      ],
    },
    {
      id: "portal-ta-4",
      lang: "ta",
      category: "identity",
      date: new Date().toISOString().slice(0, 10),
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
      title: "கடவுச்சீட்டு (Passport) இணையவழி நேர ஒதுக்கீட்டு முறைமை",
      summary:
        "சாதாரண மற்றும் ஒருநாள் கடவுச்சீட்டு சேவைகளுக்கு முன்கூட்டியே நேரத்தை ஒதுக்கிக்கொள்ளுங்கள்.",
      articleBody: [
        "பத்தரமுல்லை அல்லது பிராந்திய அலுவலகங்களுக்குச் செல்வதற்கு முன் immigration.gov.lk மூலம் நேரத்தை ஒதுக்குவது கட்டாயமாகும்.",
      ],
    },
  ],
};

export async function GET() {
  const [enLive, siLive, taLive] = await Promise.all([
    fetchGoogleNewsRss(
      "(site:news.lk OR site:gov.lk OR site:dailynews.lk) Sri Lanka",
      "en",
      "en-US",
      "LK:en"
    ),
    fetchGoogleNewsRss(
      "(site:sinhala.news.lk OR site:dinamina.lk OR site:gov.lk) ශ්‍රී ලංකා",
      "si",
      "si",
      "LK:si"
    ),
    fetchGoogleNewsRss(
      "(site:tamil.news.lk OR site:thinakaran.lk OR site:gov.lk) இலங்கை",
      "ta",
      "ta",
      "LK:ta"
    ),
  ]);

  return NextResponse.json({
    en: enLive.length > 0 ? enLive : GUARANTEED_PORTAL_BULLETINS.en,
    si: siLive.length > 0 ? siLive : GUARANTEED_PORTAL_BULLETINS.si,
    ta: taLive.length > 0 ? taLive : GUARANTEED_PORTAL_BULLETINS.ta,
    fetchedAt: new Date().toISOString(),
  });
}
