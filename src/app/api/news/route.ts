import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface NewsItem {
  id: string;
  category: "identity" | "transport" | "education" | "notices";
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
      category: "identity",
      title: "Online Passport Appointment System — Department of Immigration",
      summary:
        "Applicants for normal and one-day passport services can reserve time slots online through the official Immigration portal before visiting Battaramulla.",
      date: "2026-12-14",
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
    },
    {
      id: "n-2",
      category: "identity",
      title: "National Identity Card (NIC) One-Day Service Guidelines",
      summary:
        "Department for Registration of Persons reminds citizens to obtain Grama Niladhari certification and ICAO-compliant studio photos before submitting.",
      date: "2026-12-12",
      source: "drp.gov.lk",
      url: "https://drp.gov.lk",
    },
    {
      id: "n-3",
      category: "transport",
      title: "Driving License Renewal & Medical Certificate Booking",
      summary:
        "Department of Motor Traffic (DMT) advises drivers to book NTMI medical appointments in advance for Werahera and district offices.",
      date: "2026-12-10",
      source: "dmt.gov.lk",
      url: "https://dmt.gov.lk",
    },
    {
      id: "n-4",
      category: "education",
      title: "G.C.E. A/L & O/L Certificate Verification Online",
      summary:
        "Department of Examinations provides online certificate verification and certified copy requests for local and foreign use.",
      date: "2026-12-08",
      source: "doenets.lk",
      url: "https://doenets.lk",
    },
    {
      id: "n-5",
      category: "notices",
      title: "Government Information Center (1919) Extended Support",
      summary:
        "Dial 1919 from any phone in Sri Lanka for verified public service office hours, required documents, and circular updates.",
      date: "2026-12-05",
      source: "gic.gov.lk",
      url: "https://gic.gov.lk",
    },
  ],
  si: [
    {
      id: "n-1",
      category: "identity",
      title: "මාර්ගගත විදේශ ගමන් බලපත්‍ර වෙන්කරවා ගැනීම — ආගමන හා විගමන දෙපාර්තමේන්තුව",
      summary:
        "සාමාන්‍ය සහ එක්දින විදේශ ගමන් බලපත්‍ර සේවා සඳහා බත්තරමුල්ල කාර්යාලයට පැමිණීමට පෙර නිල වෙබ් අඩවියෙන් දිනයක් වෙන් කරගත හැක.",
      date: "2026-12-14",
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
    },
    {
      id: "n-2",
      category: "identity",
      title: "ජාතික හැඳුනුම්පත් (NIC) එක්දින සේවා මාර්ගෝපදේශ",
      summary:
        "අයදුම්පත් ඉදිරිපත් කිරීමට පෙර ග්‍රාම නිලධාරී සහතිකය සහ ICAO ප්‍රමිතියේ ඡායාරූප ලබා ගන්නා ලෙස පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව දන්වයි.",
      date: "2026-12-12",
      source: "drp.gov.lk",
      url: "https://drp.gov.lk",
    },
    {
      id: "n-3",
      category: "transport",
      title: "රියදුරු බලපත්‍ර අලුත් කිරීම සහ වෛද්‍ය සහතික වෙන්කිරීම",
      summary:
        "වේරහැර සහ දිස්ත්‍රික් කාර්යාල සඳහා NTMI වෛද්‍ය පරීක්ෂණ දිනයන් කල්තියා වෙන් කරගන්නා ලෙස මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව දන්වයි.",
      date: "2026-12-10",
      source: "dmt.gov.lk",
      url: "https://dmt.gov.lk",
    },
    {
      id: "n-4",
      category: "education",
      title: "අ.පො.ස. උ/පෙළ සහ සා/පෙළ සහතික මාර්ගගතව තහවුරු කිරීම",
      summary:
        "දේශීය සහ විදේශීය කටයුතු සඳහා විභාග දෙපාර්තමේන්තුව මගින් මාර්ගගත සහතික පත්‍ර සත්‍යාපන සේවා සපයයි.",
      date: "2026-12-08",
      source: "doenets.lk",
      url: "https://doenets.lk",
    },
    {
      id: "n-5",
      category: "notices",
      title: "රාජ්‍ය තොරතුරු කේන්ද්‍රය (1919) සේවා තොරතුරු",
      summary:
        "ඕනෑම දුරකථනයකින් 1919 අමතා රජයේ කාර්යාල වේලාවන්, අවශ්‍ය ලේඛන සහ චක්‍රලේඛ තොරතුරු ලබා ගන්න.",
      date: "2026-12-05",
      source: "gic.gov.lk",
      url: "https://gic.gov.lk",
    },
  ],
  ta: [
    {
      id: "n-1",
      category: "identity",
      title: "ஆன்லைன் கடவுச்சீட்டு முன்பதிவு — குடிவரவு மற்றும் குடியகல்வுத் திணைக்களம்",
      summary:
        "சாதாரண மற்றும் ஒரு நாள் கடவுச்சீட்டு சேவைகளுக்கு பத்தரமுல்ல அலுவலகத்திற்குச் செல்லும் முன் அதிகாரப்பூர்வ இணையதளத்தில் நேரம் ஒதுக்கலாம்.",
      date: "2026-12-14",
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
    },
    {
      id: "n-2",
      category: "identity",
      title: "தேசிய அடையாள அட்டை (NIC) ஒரு நாள் சேவை வழிகாட்டுதல்கள்",
      summary:
        "விண்ணப்பிக்கும் முன் கிராம உத்தியோகத்தர் சான்றிதழ் மற்றும் ICAO தர புகைப்படத்தைப் பெறுமாறு ஆட்பதிவுத் திணைக்களம் அறிவுறுத்துகிறது.",
      date: "2026-12-12",
      source: "drp.gov.lk",
      url: "https://drp.gov.lk",
    },
    {
      id: "n-3",
      category: "transport",
      title: "சாரதி அனுமதிப்பத்திரம் புதுப்பித்தல் & மருத்துவ சான்றிதழ்",
      summary:
        "வேரஹெர மற்றும் மாவட்ட அலுவலகங்களுக்கு NTMI மருத்துவப் பரிசோதனை நேரத்தை முன்கூட்டியே பதிவு செய்யுமாறு மோட்டார் போக்குவரத்துத் திணைக்களம் அறிவித்துள்ளது.",
      date: "2026-12-10",
      source: "dmt.gov.lk",
      url: "https://dmt.gov.lk",
    },
    {
      id: "n-4",
      category: "education",
      title: "க.பொ.த உயர்தர & சாதாரண தர சான்றிதழ் சரிபார்ப்பு",
      summary:
        "உள்நாட்டு மற்றும் வெளிநாட்டு தேவைகளுக்காக பரீட்சைத் திணைக்களம் ஆன்லைன் சான்றிதழ் சரிபார்ப்பு சேவையை வழங்குகிறது.",
      date: "2026-12-08",
      source: "doenets.lk",
      url: "https://doenets.lk",
    },
    {
      id: "n-5",
      category: "notices",
      title: "அரச தகவல் மையம் (1919) சேவை விவரங்கள்",
      summary:
        "எந்த தொலைபேசியிலிருந்தும் 1919 ஐ அழைத்து அரச அலுவலக நேரங்கள் மற்றும் தேவையான ஆவணங்கள் பற்றிய விவரங்களைப் பெறலாம்.",
      date: "2026-12-05",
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

async function fetchFreeOfficialRss(): Promise<RawArticle[]> {
  const articles: RawArticle[] = [];
  const feeds = [
    {
      url: "https://google.com",
      defaultSource: "gov.lk",
    },
    {
      url: "https://news.lk",
      defaultSource: "news.lk",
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
        for (const block of items.slice(0, 6)) {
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
              snippet: snippet.slice(0, 260),
              date: formatDateIso(pubRaw),
              source,
            });
          }
        }
      } catch {
        // ignore single feed error
      }
    })
  );

  // Deduplicate & sort newest first
  const seen = new Set<string>();
  return articles
    .filter((a) => {
      const key = a.title.toLowerCase().slice(0, 45);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") || "en";
  const langName =
    lang === "si"
      ? "Sinhala (use official Sri Lankan government terms like පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව, ආගමන හා විගමන දෙපාර්තමේන්තුව, රෙජිස්ට්‍රාර් ජනරාල් දෙපාර්තමේන්තුව)"
      : lang === "ta"
        ? "Tamil"
        : "English";

  const serperKey = process.env.SERPER_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  let rawArticles: RawArticle[] = [];

  // 1. Try Serper if available
  if (serperKey) {
    try {
      const serperRes = await fetch("https://serper.dev", {
        method: "POST",
        headers: {
          "X-API-KEY": serperKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: "Sri Lanka government gazette OR circular OR passport OR NIC OR DMT announcement site:gov.lk OR site:news.lk",
          gl: "lk",
          tbs: "qdr:m",
          num: 8,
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
      // fall through to free RSS
    }
  }

  // 2. Always fall back to Free Official Google News + news.lk RSS when Serper has no results or no key
  if (rawArticles.length === 0) {
    rawArticles = await fetchFreeOfficialRss();
  }

  // 3. Translate & structure with Groq AI if available
  if (rawArticles.length > 0 && groqKey) {
    try {
      const groq = new Groq({ apiKey: groqKey });
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: `You are a Sri Lankan public service news editor. Convert the provided latest news items into a JSON array of up to 6 verified Sri Lankan government news items in ${langName}.
Return ONLY a valid JSON array (no markdown fences) where each object has:
- "id": short string
- "category": one of "identity", "transport", "education", "notices"
- "title": concise headline in ${langName}
- "summary": 1-2 sentence summary in ${langName}
- "date": exact YYYY-MM-DD from the input
- "source": domain or publisher name from the input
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
      // Fall back to direct RSS items if Groq fails
    }
  }

  // 4. If RSS succeeded even without Groq, return live English RSS items directly
  if (rawArticles.length > 0) {
    return NextResponse.json({
      items: rawArticles.slice(0, 6).map((a, idx) => ({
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
