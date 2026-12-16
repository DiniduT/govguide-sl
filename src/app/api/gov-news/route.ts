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
    { url: "https://news.lk", source: "news.lk (Gov Info Dept)" },
    { url: "https://dailynews.lk", source: "dailynews.lk" },
  ],
  si: [
    { url: "https://dinamina.lk", source: "dinamina.lk" },
    { url: "https://news.lk", source: "news.lk (Gov Info Dept)" },
  ],
  ta: [
    { url: "https://thinakaran.lk", source: "thinakaran.lk" },
    { url: "https://news.lk", source: "news.lk (Gov Info Dept)" },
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
    .replace(/\s+/g, " ")
    .trim();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") || "en";
  const feeds = RSS_FEEDS_BY_LANG[lang] || RSS_FEEDS_BY_LANG.en;

  const articles: LiveArticle[] = [];

  for (const feed of feeds) {
    if (articles.length >= 6) break;
    try {
      const res = await fetch(feed.url, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) continue;

      const xml = await res.text();
      const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];

      for (let i = 0; i < Math.min(4, itemMatches.length); i++) {
        if (articles.length >= 6) break;
        const block = itemMatches[i];
        const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
        const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
        const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
        const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);

        const title = stripHtmlAndDecode(titleMatch?.[1] || "");
        const url = stripHtmlAndDecode(linkMatch?.[1] || "");
        const rawDesc = stripHtmlAndDecode(descMatch?.[1] || "");

        if (!title || !url.startsWith("http")) continue;

        // Keep summary strictly to a short 160-char snippet (no full article copying)
        const shortSummary =
          rawDesc.length > 160
            ? `${rawDesc.slice(0, 157)}...`
            : rawDesc || `Official release from ${feed.source}. Tap below to read on the source portal.`;

        articles.push({
          id: `live-${feed.source}-${i}-${Date.now()}`,
          title,
          summary: shortSummary,
          source: feed.source,
          url,
          publishedAt: dateMatch?.[1] || undefined,
        });
      }
    } catch {
      // Skip slow/unreachable RSS feed and continue
    }
  }

  return NextResponse.json({
    articles,
    lastChecked: new Date().toISOString(),
  });
}
