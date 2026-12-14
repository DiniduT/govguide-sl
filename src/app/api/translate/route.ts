import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

interface NewsPayloadItem {
  id?: string;
  title: string;
  summary: string;
  articleBody: string[];
  keyPoints: string[];
}

async function googleFreeTranslate(
  text: string,
  targetLang: "si" | "ta"
): Promise<string> {
  if (!text || !text.trim()) return text;
  try {
    const endpoint =
      "https://googleapis.com" +
      targetLang +
      "&dt=t&q=" +
      encodeURIComponent(text);
    const res = await fetch(endpoint, { cache: "no-store" });
    if (!res.ok) return text;
    const data = (await res.json()) as unknown[];
    if (!Array.isArray(data) || !Array.isArray(data[0])) return text;
    const joined = (data[0] as unknown[][])
      .map((part) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""))
      .join("");
    return joined.trim() || text;
  } catch {
    return text;
  }
}

async function translateNewsFallback(
  item: NewsPayloadItem,
  targetLang: "si" | "ta"
): Promise<NewsPayloadItem> {
  const [title, summary, articleBody, keyPoints] = await Promise.all([
    googleFreeTranslate(item.title, targetLang),
    googleFreeTranslate(item.summary, targetLang),
    Promise.all((item.articleBody || []).map((p) => googleFreeTranslate(p, targetLang))),
    Promise.all((item.keyPoints || []).map((k) => googleFreeTranslate(k, targetLang))),
  ]);

  return {
    id: item.id,
    title,
    summary,
    articleBody: articleBody.length > 0 ? articleBody : [summary],
    keyPoints,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      text?: string;
      targetLanguage?: "en" | "si" | "ta";
      title?: string;
      department?: string;
      summary?: string;
      fee?: string;
      newsItem?: NewsPayloadItem;
      newsItems?: NewsPayloadItem[];
    };

    const lang = body.targetLanguage;
    const targetName =
      lang === "si"
        ? "natural, official Sri Lankan Sinhala (සිංහල)"
        : lang === "ta"
          ? "natural, official Sri Lankan Tamil (தமிழ்)"
          : "clear English";

    if (Array.isArray(body.newsItems) && body.newsItems.length > 0 && lang && lang !== "en") {
      if (groq) {
        try {
          const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            temperature: 0.15,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content: `Translate every item in "items" into ${targetName}. Keep id, URLs, dates, and numbers unchanged. Return ONLY JSON: {"items":[{"id":"...","title":"...","summary":"...","articleBody":["..."],"keyPoints":["..."]}]}`,
              },
              { role: "user", content: JSON.stringify({ items: body.newsItems }) },
            ],
          });

          const raw = (completion.choices?.[0]?.message?.content || "{}").trim();
          const parsed = JSON.parse(raw) as { items?: NewsPayloadItem[] };
          if (Array.isArray(parsed.items) && parsed.items.length > 0) {
            return NextResponse.json({ translatedItems: parsed.items });
          }
        } catch {
          // Fall through to Google Translate fallback
        }
      }

      const translatedItems = await Promise.all(
        body.newsItems.map((item) => translateNewsFallback(item, lang))
      );
      return NextResponse.json({ translatedItems });
    }

    if (body.newsItem && lang && lang !== "en") {
      const translatedNews = await translateNewsFallback(body.newsItem, lang);
      return NextResponse.json({ translatedNews });
    }

    if (body.text && lang) {
      if (lang === "en") return NextResponse.json({ translatedText: body.text });
      const translatedText = await googleFreeTranslate(body.text, lang);
      return NextResponse.json({ translatedText });
    }

    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Translation failed" },
      { status: 500 }
    );
  }
}
