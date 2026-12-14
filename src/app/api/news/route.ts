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

export interface NewsItem {
  id: string;
  category: NewsCategory;
  title: string;
  summary: string;
  date: string;
  source: string;
  url: string;
}

interface RawArticle {
  title: string;
  link: string;
  snippet: string;
  date: string;
  source: string;
}

const FALLBACK_NEWS: Record<string, NewsItem[]> = {
  en: [
    {
      id: "n-1",
      category: "exams",
      title: "G.C.E. A/L, O/L & Grade 5 Exam Results & Online Verification — DoE",
      summary:
        "Candidates can check latest examination timetables, results, and apply for certified result sheets online via doenets.lk.",
      date: "2026-12-14",
      source: "doenets.lk",
      url: "https://doenets.lk",
    },
    {
      id: "n-2",
      category: "jobs_gazette",
      title: "Weekly Sri Lanka Government Gazette & PSC Vacancy Notices",
      summary:
        "Download the latest Friday Government Gazette containing public service vacancies, calling applications, and interview notices via documents.gov.lk and psc.gov.lk.",
      date: "2026-12-13",
      source: "documents.gov.lk",
      url: "https://documents.gov.lk",
    },
    {
      id: "n-3",
      category: "identity",
      title: "Online Passport & NIC One-Day Service Appointment Guidelines",
      summary:
        "Reserve appointment slots online at immigration.gov.lk for passports, and ensure Grama Niladhari certification plus ICAO studio photos for NIC applications.",
      date: "2026-12-12",
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
    },
    {
      id: "n-4",
      category: "transport",
      title: "Driving License Renewal, NTMI Medical & Online Revenue License",
      summary:
        "Book NTMI medical appointments in advance for DMT Werahera/district offices and renew annual vehicle revenue licenses online.",
      date: "2026-12-10",
      source: "dmt.gov.lk",
      url: "https://dmt.gov.lk",
    },
    {
      id: "n-5",
      category: "welfare_finance",
      title: "Aswesuma Welfare, EPF/ETF & Pension Digital Updates",
      summary:
        "Beneficiaries and employees can verify Aswesuma payment status, EPF member balances, and pension life certificates through official portals.",
      date: "2026-12-09",
      source: "epf.lk",
      url: "https://epf.lk",
    },
    {
      id: "n-6",
      category: "notices",
      title: "1919 Government Information Center & Emergency Public Notices",
      summary:
        "Dial 1919 for official public holiday updates, office hours, disaster management alerts (dmc.gov.lk), and circular clarifications.",
      date: "2026-12-08",
      source: "gic.gov.lk",
      url: "https://gic.gov.lk",
    },
  ],
  si: [
    {
      id: "n-1",
      category: "exams",
      title: "අ.පො.ස. උ/පෙළ, සා/පෙළ සහ ශිෂ්‍යත්ව විභාග ප්‍රතිඵල සහ කාලසටහන් — විභාග දෙපාර්තමේන්තුව",
      summary:
        "නවතම විභාග කාලසටහන්, ප්‍රතිඵල සහ සහතික කළ ප්‍රතිඵල ලේඛන doenets.lk නිල වෙබ් අඩවිය හරහා මාර්ගගතව ලබාගත හැක.",
      date: "2026-12-14",
      source: "doenets.lk",
      url: "https://doenets.lk",
    },
    {
      id: "n-2",
      category: "jobs_gazette",
      title: "සතිපතා ශ්‍රී ලංකා රජයේ ගැසට් නිවේදන සහ රාජ්‍ය සේවා පුරප්පාඩු / සම්මුඛ පරීක්ෂණ",
      summary:
        "රජයේ රැකියා අයදුම්පත් කැඳවීම්, සම්මුඛ පරීක්ෂණ දැනුම්දීම් සහ සතිපතා ගැසට් පත්‍ර documents.gov.lk සහ psc.gov.lk වෙතින් බාගත කළ හැක.",
      date: "2026-12-13",
      source: "documents.gov.lk",
      url: "https://documents.gov.lk",
    },
    {
      id: "n-3",
      category: "identity",
      title: "මාර්ගගත විදේශ ගමන් බලපත්‍ර සහ ජාතික හැඳුනුම්පත් (NIC) එක්දින සේවා මාර්ගෝපදේශ",
      summary:
        "පාස්පෝට් සඳහා immigration.gov.lk වෙතින් දිනයක් වෙන් කරගන්න. NIC සඳහා ග්‍රාම නිලධාරී සහතිකය සහ ICAO ඡායාරූප රැගෙන එන්න.",
      date: "2026-12-12",
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
    },
    {
      id: "n-4",
      category: "transport",
      title: "රියදුරු බලපත්‍ර අලුත් කිරීම, NTMI වෛද්‍ය සහතික සහ මාර්ගගත ආදායම් බලපත්‍ර",
      summary:
        "වේරහැර සහ දිස්ත්‍රික් DMT කාර්යාල සඳහා NTMI වෛද්‍ය පරීක්ෂණ දිනයන් කල්තියා වෙන් කරවා ගන්න.",
      date: "2026-12-10",
      source: "dmt.gov.lk",
      url: "https://dmt.gov.lk",
    },
    {
      id: "n-5",
      category: "welfare_finance",
      title: "අස්වැසුම සුබසාධන දීමනා, EPF/ETF ශේෂයන් සහ විශ්‍රාම වැටුප් නිවේදන",
      summary:
        "අස්වැසුම ප්‍රතිලාභ තත්ත්වය, EPF සාමාජික ශේෂයන් සහ විශ්‍රාම වැටුප් ජීවිත සහතික තොරතුරු නිල ද්වාර හරහා පරීක්ෂා කළ හැක.",
      date: "2026-12-09",
      source: "epf.lk",
      url: "https://epf.lk",
    },
    {
      id: "n-6",
      category: "notices",
      title: "1919 රාජ්‍ය තොරතුරු කේන්ද්‍රය, නිවාඩු දින සහ හදිසි කාලගුණ නිවේදන",
      summary:
        "රජයේ නිවාඩු දින, කාර්යාල වේලාවන් සහ ආපදා කළමනාකරණ නිවේදන (dmc.gov.lk) සඳහා 1919 අමතන්න.",
      date: "2026-12-08",
      source: "gic.gov.lk",
      url: "https://gic.gov.lk",
    },
  ],
  ta: [
    {
      id: "n-1",
      category: "exams",
      title: "க.பொ.த உயர்தர, சாதாரண தர மற்றும் புலமைப்பரிசில் பரீட்சை முடிவுகள் & அட்டவணைகள்",
      summary:
        "புதிய பரீட்சை நேர அட்டவணைகள், முடிவுகள் மற்றும் சான்றிதழ் பிரதிகளை doenets.lk இணையதளம் மூலம் பெறலாம்.",
      date: "2026-12-14",
      source: "doenets.lk",
      url: "https://doenets.lk",
    },
    {
      id: "n-2",
      category: "jobs_gazette",
      title: "வாராந்த இலங்கை அரச வர்த்தமானி மற்றும் அரச வேலைவாய்ப்பு / நேர்முகத் தேர்வுகள்",
      summary:
        "அரச சேவை வெற்றிடங்கள், விண்ணப்பக் கோரல்கள் மற்றும் நேர்முகத் தேர்வு அறிவிப்புகளை documents.gov.lk மற்றும் psc.gov.lk தளங்களில் பார்வையிடலாம்.",
      date: "2026-12-13",
      source: "documents.gov.lk",
      url: "https://documents.gov.lk",
    },
    {
      id: "n-3",
      category: "identity",
      title: "ஆன்லைன் கடவுச்சீட்டு மற்றும் தேசிய அடையாள அட்டை (NIC) ஒரு நாள் சேவை வழிகாட்டல்",
      summary:
        "கடவுச்சீட்டுக்கு immigration.gov.lk தளத்தில் நேரம் ஒதுக்குங்கள். NIC விண்ணப்பத்திற்கு கிராம உத்தியோகத்தர் சான்றிதழ் அவசியம்.",
      date: "2026-12-12",
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
    },
    {
      id: "n-4",
      category: "transport",
      title: "சாரதி அனுமதிப்பத்திரம் புதுப்பித்தல், NTMI மருத்துவ சான்றிதழ் & வருமான அனுமதிப்பத்திரம்",
      summary:
        "வேரஹெர மற்றும் மாவட்ட DMT அலுவலகங்களுக்கு NTMI மருத்துவப் பரிசோதனை நேரத்தை முன்கூட்டியே பதிவு செய்யவும்.",
      date: "2026-12-10",
      source: "dmt.gov.lk",
      url: "https://dmt.gov.lk",
    },
    {
      id: "n-5",
      category: "welfare_finance",
      title: "அஸ்வெசும நலன்புரி, EPF/ETF மீதி மற்றும் ஓய்வூதிய டிஜிட்டல் அறிவிப்புகள்",
      summary:
        "அஸ்வெசும கொடுப்பனவு நிலை, EPF உறுப்பினர் மீதி மற்றும் ஓய்வூதிய விவரங்களை அதிகாரப்பூர்வ தளங்களில் சரிபார்க்கலாம்.",
      date: "2026-12-09",
      source: "epf.lk",
      url: "https://epf.lk",
    },
    {
      id: "n-6",
      category: "notices",
      title: "1919 அரச தகவல் மையம், விடுமுறை நாட்கள் மற்றும் அவசர காலநிலை அறிவிப்புகள்",
      summary:
        "அரச விடுமுறை நாட்கள், அலுவலக நேரங்கள் மற்றும் அனர்த்த முகாமைத்துவ அறிவிப்புகளுக்கு (dmc.gov.lk) 1919 ஐ அழைக்கவும்.",
      date: "2026-12-08",
      source: "gic.gov.lk",
      url: "https://gic.gov.lk",
    },
  ],
};

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDateIso(rawDate: string): string {
  const parsed = Date.parse(rawDate);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

async function fetchCitizenOfficialRss(): Promise<RawArticle[]> {
  const articles: RawArticle[] = [];
  const feeds = [
    {
      url: "https://google.com",
      defaultSource: "gov.lk",
    },
    {
      url: "https://google.com",
      defaultSource: "Official Notice",
    },
  ];

  await Promise.allSettled(
    feeds.map(async (feed) => {
      try {
        const res = await fetch(feed.url, {
          cache: "no-store",
          headers: { "User-Agent": "GovGuideSL/1.0" },
          signal: AbortSignal.timeout(5500),
        });
        if (!res.ok) return;
        const xml = await res.text();
        const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
        for (const block of items.slice(0, 8)) {
          const titleRaw = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "";
          const linkRaw = block.match(/<link>([\s\S]*?)<\/link>/)?.[1] || "";
          const descRaw =
            block.match(/<description>([\s\S]*?)<\/description>/)?.[1] || "";
          const pubRaw = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || "";
          const srcRaw = block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] || "";

          const title = decodeXmlEntities(titleRaw);
          const link = decodeXmlEntities(linkRaw);
          const snippet = decodeXmlEntities(descRaw) || title;
          const source = decodeXmlEntities(srcRaw) || feed.defaultSource;

          if (title && link) {
            articles.push({
              title,
              link,
              snippet: snippet.slice(0, 280),
              date: formatDateIso(pubRaw),
              source,
            });
          }
        }
      } catch {
        // ignore single feed timeout
      }
    })
  );

  const seen = new Set<string>();
  return articles
    .filter((a) => {
      const key = a.title.toLowerCase().slice(0, 45);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 12);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") || "en";
  const langName =
    lang === "si"
      ? "Sinhala (use official Sri Lankan government terms: පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව, ආගමන හා විගමන දෙපාර්තමේන්තුව, විභාග දෙපාර්තමේන්තුව, රාජ්‍ය සේවා කොමිෂන් සභාව)"
      : lang === "ta"
        ? "Tamil"
        : "English";

  const serperKey = process.env.SERPER_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  let rawArticles: RawArticle[] = [];

  if (serperKey) {
    try {
      const serperRes = await fetch("https://serper.dev", {
        method: "POST",
        headers: {
          "X-API-KEY": serperKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: "(site:gov.lk OR site:doenets.lk OR site:psc.gov.lk OR site:documents.gov.lk OR site:news.lk) (exam results OR interview OR gazette OR calling applications OR passport OR NIC OR DMT OR Aswesuma OR holiday)",
          gl: "lk",
          tbs: "qdr:w",
          num: 12,
        }),
        cache: "no-store",
      });

      if (serperRes.ok) {
        const serperData = (await serperRes.json()) as {
          organic?: Array<{
            title?: string;
            link?: string;
            snippet?: string;
            date?: string;
          }>;
        };
        rawArticles = (serperData.organic || [])
          .filter((o) => o.title && o.link)
          .map((o) => ({
            title: o.title!,
            link: o.link!,
            snippet: o.snippet || o.title!,
            date: formatDateIso(o.date || ""),
            source: (() => {
              try {
                return new URL(o.link!).hostname.replace(/^www\./, "");
              } catch {
                return "gov.lk";
              }
            })(),
          }));
      }
    } catch {
      // fall through to RSS
    }
  }

  if (rawArticles.length === 0) {
    rawArticles = await fetchCitizenOfficialRss();
  }

  if (rawArticles.length > 0 && groqKey) {
    try {
      const groq = new Groq({ apiKey: groqKey });
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: `You are a Sri Lankan Citizen Public Service Notice Editor.
Filter the provided search results and KEEP ONLY actionable, citizen-facing official updates across these 6 categories:
1. "exams": Exam results, cut-off marks, university admissions (UGC), A/L, O/L, Grade 5 Scholarship, Efficiency Bar (EB) & government competitive exam schedules.
2. "jobs_gazette": Government job vacancies, Gazette notifications, calling applications, and interview schedules (PSC, Ministries, Teaching, Nursing, Development Officers).
3. "identity": NIC (DRP), Passport (Immigration), Birth/Marriage/Death certificates, Police Clearance.
4. "transport": Driving License (DMT), NTMI medical, Vehicle Revenue License, Railway/SLTB special timetables, traffic notices.
5. "welfare_finance": Aswesuma, Samurdhi, EPF/ETF, Pensions, Inland Revenue (TIN/Tax), scholarships/student loans.
6. "notices": Special public holidays, Met Dept / DMC weather alerts, CEB/Water Board scheduled interruptions, official circulars.

STRICTLY EXCLUDE general party politics, speeches, foreign diplomatic visits, and ribbon-cutting news.
Convert up to 8 relevant items into a JSON array in ${langName}.
Return ONLY a valid JSON array (no markdown fences) where each object has:
- "id": short string
- "category": strictly one of "exams", "jobs_gazette", "identity", "transport", "welfare_finance", "notices"
- "title": clear, actionable headline in ${langName}
- "summary": 1-2 sentence practical summary in ${langName} (include deadlines, portals, or instructions if available)
- "date": exact YYYY-MM-DD from the input
- "source": domain or official department name
- "url": exact URL from the input`,
          },
          {
            role: "user",
            content: JSON.stringify(rawArticles),
          },
        ],
      });

      const raw = (completion.choices[0]?.message?.content || "").trim();
      const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const parsed = JSON.parse(cleaned) as NewsItem[];

      if (Array.isArray(parsed) && parsed.length > 0) {
        return NextResponse.json({
          items: parsed.slice(0, 8),
          grounded: true,
        });
      }
    } catch {
      // fall through
    }
  }

  if (rawArticles.length > 0) {
    return NextResponse.json({
      items: rawArticles.slice(0, 8).map((a, idx) => ({
        id: `live-rss-${idx}`,
        category: "notices" as const,
        title: a.title,
        summary: a.snippet,
        date: a.date,
        source: a.source,
        url: a.link,
      })),
      grounded: true,
    });
  }

  return NextResponse.json({
    items: FALLBACK_NEWS[lang] || FALLBACK_NEWS.en,
    grounded: false,
  });
}
