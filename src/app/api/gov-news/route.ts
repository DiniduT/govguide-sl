import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface LiveArticle {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt?: string;
}

const RSS_FEEDS_BY_LANG: Record<string, Array<{ url: string; source: string }>> = {
  en: [
    {
      url: "https://news.google.com/rss/search?q=Sri+Lanka+government+OR+gazette&hl=en-LK&gl=LK&ceid=LK:en",
      source: "Google News LK",
    },
    { url: "https://dailynews.lk/category/local/feed/", source: "dailynews.lk" },
  ],
  si: [
    {
      url: "https://news.google.com/rss/search?q=%E0%B7%81%E0%B7%8A%E2%80%8D%E0%B6%BB%E0%B7%93+%E0%B6%BD%E0%B6%82%E0%B6%9A%E0%B7%8F+%E0%B6%BB%E0%B6%A2%E0%B6%BA&hl=si&gl=LK&ceid=LK:si",
      source: "Google News SI",
    },
    { url: "https://bbci.co.uk/sinhala/rss.xml", source: "BBC Sinhala" },
  ],
  ta: [
    {
      url: "https://news.google.com/rss/search?q=%E0%AE%87%E0%AE%B2%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AF%88+%E0%AE%85%E0%AE%B0%E0%AE%9A%E0%AF%81&hl=ta&gl=LK&ceid=LK:ta",
      source: "Google News TA",
    },
    { url: "https://bbci.co.uk/tamil/rss.xml", source: "BBC Tamil" },
  ],
};

const NOISE_REGEX =
  /\b(cricket|odi|t20|test match|ipl|world cup|football|rugby|yamaha|motor show)\b/i;

function stripHtmlAndDecode(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#8211;/g, "-")
    .replace(/&#8217;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") || "en";
  const feeds = RSS_FEEDS_BY_LANG[lang] || RSS_FEEDS_BY_LANG.en;

  const articles: LiveArticle[] = [];
  const seenTitles = new Set<string>();

  for (const feed of feeds) {
    if (articles.length >= 6) break;
    try {
      const res = await fetch(feed.url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; GovGuideBot/1.0)",
          Accept: "application/rss+xml, application/xml, text/xml, */*",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(5500),
      });
      if (!res.ok) continue;

      const xml = await res.text();
      const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];

      for (let i = 0; i < Math.min(6, itemMatches.length); i++) {
        if (articles.length >= 6) break;
        const block = itemMatches[i];
        const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
        const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
        const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
        const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);

        const title = stripHtmlAndDecode(titleMatch?.[1] || "");
        const url = stripHtmlAndDecode(linkMatch?.[1] || "");
        const rawDesc = stripHtmlAndDecode(descMatch?.[1] || "");

        if (!title || !url.startsWith("http") || seenTitles.has(title)) continue;
        if (NOISE_REGEX.test(title) || NOISE_REGEX.test(rawDesc)) continue;
        seenTitles.add(title);

        const shortSummary =
          rawDesc.length > 164
            ? `${rawDesc.slice(0, 161)}...`
            : rawDesc || `${feed.source} — Read full bulletin via official link.`;

        articles.push({
          id: `live-${lang}-${feed.source}-${i}`,
          title,
          summary: shortSummary,
          source: feed.source,
          url,
          publishedAt: dateMatch?.[1] || undefined,
        });
      }
    } catch {
      // Skip slow/unreachable feed and continue
    }
  }

  return NextResponse.json({
    articles,
    fetchedAt: new Date().toISOString(),
  });
}
