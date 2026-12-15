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
    .replace(/The post .*? appeared first on .*?\.?$/i, "")
    .replace(/Read More\s*\.{0,3}/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractParagraphs(html: string): string[] {
  const cleaned = decodeEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");

  const paragraphs = Array.from(cleaned.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi))
    .map((m) =>
      m[1]
        .replace(/<[^>]+>/g, " ")
        .replace(/The post .*? appeared first on .*?\.?$/i, "")
        .replace(/Read More\s*\.{0,3}/gi, "")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter((p) => p.length >= 25);

  return paragraphs.slice(0, 8);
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

async function fetchRssFeed(
  feedUrls: Array<{ url: string; sourceName: string }>,
  lang: "en" | "si" | "ta"
): Promise<DirectNewsItem[]> {
  const results: DirectNewsItem[] = [];
  const seenTitles = new Set<string>();

  for (const feed of feedUrls) {
    try {
      const res = await fetch(feed.url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; Googlebot/2.1; +http://google.com)",
          Accept: "application/rss+xml, application/xml, text/xml, */*",
        },
        signal: AbortSignal.timeout(6500),
        cache: "no-store",
      });

      if (!res.ok) continue;
      const xml = await res.text();
      if (!xml.includes("<item")) continue;

      const blocks = Array.from(
        xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)
      );

      for (const match of blocks) {
        const block = match[1];
        const rawTitle = stripTags(
          block.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ""
        );
        const title = rawTitle
          .replace(/\s*-\s*(Daily News|Dinamina|Thinakaran|news\.lk|News\.lk).*$/i, "")
          .trim();

        const link = stripTags(
          block.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1] || ""
        );
        const pubDate =
          block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] || "";

        const contentEncoded =
          block.match(
            /<content:encoded[^>]*>([\s\S]*?)<\/content:encoded>/i
          )?.[1] || "";
        const description =
          block.match(/<description[^>]*>([\s\S]*?)<\/description>/i)?.[1] ||
          "";

        const sourceTag = stripTags(
          block.match(/<source[^>]*>([\s\S]*?)<\/source>/i)?.[1] || ""
        );

        if (!title || title.length < 12 || !link.startsWith("http")) continue;
        const normTitle = title.toLowerCase();
        if (seenTitles.has(normTitle)) continue;

        const rawBodyHtml = contentEncoded || description;
        const paragraphs = extractParagraphs(rawBodyHtml);
        const cleanDesc = stripTags(rawBodyHtml);
        const summary =
          paragraphs[0] ||
          (cleanDesc && cleanDesc !== rawTitle ? cleanDesc : title);

        if (isSportsNoise(`${title} ${summary}`)) continue;

        seenTitles.add(normTitle);

        results.push({
          id: `rss-${lang}-${results.length}-${Buffer.from(title).toString("base64").slice(0, 10)}`,
          lang,
          category: inferCategory(`${title} ${summary}`),
          date: formatDateIso(pubDate),
          source: sourceTag || feed.sourceName,
          url: link,
          title,
          summary,
          articleBody:
            paragraphs.length > 0
              ? paragraphs
              : [
                  summary,
                  `Published via ${sourceTag || feed.sourceName}. Tap the button below to read the complete official notice on the source portal.`,
                ],
        });

        if (results.length >= 16) break;
      }

      if (results.length >= 12) break;
    } catch {
      // Try next feed URL
    }
  }

  return results;
}

export async function GET() {
  const [enItems, siItems, taItems] = await Promise.all([
    fetchRssFeed(
      [
        {
          url: "https://dailynews.lk",
          sourceName: "Daily News (State Media)",
        },
        {
          url: "https://google.com",
          sourceName: "news.lk / .gov.lk",
        },
      ],
      "en"
    ),
    fetchRssFeed(
      [
        {
          url: "https://dinamina.lk",
          sourceName: "දිනමිණ (රාජ්‍ය පුවත්පත)",
        },
        {
          url: "https://google.com",
          sourceName: "sinhala.news.lk",
        },
      ],
      "si"
    ),
    fetchRssFeed(
      [
        {
          url: "https://thinakaran.lk",
          sourceName: "தினகரன் (அரச பத்திரிகை)",
        },
        {
          url: "https://google.com",
          sourceName: "tamil.news.lk",
        },
      ],
      "ta"
    ),
  ]);

  return NextResponse.json({
    en: enItems,
    si: siItems,
    ta: taItems,
    fetchedAt: new Date().toISOString(),
  });
}
