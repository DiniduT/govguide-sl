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
    { url: "https://dailynews.lk" + "/category/local/feed/", source: "dailynews.lk" },
    { url: "https://dailynews.lk" + "/feed/", source: "dailynews.lk" },
  ],
  si: [
    { url: "https://bbci.co.uk" + "/sinhala/rss.xml", source: "BBC Sinhala" },
    { url: "https://ada.lk" + "/rss", source: "ada.lk" },
  ],
  ta: [
    { url: "https://bbci.co.uk" + "/tamil/rss.xml", source: "BBC Tamil" },
    { url: "https://virakesari.lk" + "/feed", source: "virakesari.lk" },
  ],
};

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
        seenTitles.add(title);

        const shortSummary =
          rawDesc.length > 160
            ? `${rawDesc.slice(0, 157)}...`
            : rawDesc || `${feed.source} — සම්පූර්ණ පුවත කියවීමට පහත සබැඳිය භාවිතා කරන්න.`;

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
    lastChecked: new Date().toISOString(),
  });
}
