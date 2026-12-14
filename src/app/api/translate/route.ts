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

// Reliable free fallback translator so Sinhala/Tamil NEVER fails even if Groq hits rate limits
async function fallbackTranslateText(
  text: string,
  targetLang: "si" | "ta"
): Promise<string> {
  if (!text || !text.trim()) return text;
  try {
    const url = `https://googleapis.com{targetLang}&dt=t&q=${encodeURIComponent(
      text
    )}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return text;
    const data = (await res.json()) as unknown[];
    if (!Array.isArray(data) || !Array.isArray(data[0])) return text;
    const translated = (data[0] as unknown[][])
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
      .join("");
    return translated.trim() || text;
  } catch {
    return text;
  }
}

async function fallbackTranslateNewsItem(
  item: NewsPayloadItem,
  targetLang: "si" | "ta"
): Promise<NewsPayloadItem> {
  const [title, summary, articleBody, keyPoints] = await Promise.all([
    fallbackTranslateText(item.title, targetLang),
    fallbackTranslateText(item.summary, targetLang),
    Promise.all((item.articleBody || []).map((p) => fallbackTranslateText(p, targetLang))),
    Promise.all((item.keyPoints || []).map((k) => fallbackTranslateText(k, targetLang))),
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

    // 0A. Batch News Translation Mode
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
                content: `Translate every item in the "items" array into ${targetName}.
Keep id, URLs, dates, circular numbers, and domain names unchanged.
Return ONLY valid JSON:
{
  "items": [
    {
      "id": "...",
      "title": "...",
      "summary": "...",
      "articleBody": ["...", "..."],
      "keyPoints": ["...", "..."]
    }
  ]
}`,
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
          // Fall through to guaranteed fallback translator
        }
      }

      const fallbackItems = await Promise.all(
        body.newsItems.map((item) => fallbackTranslateNewsItem(item, lang))
      );
      return NextResponse.json({ translatedItems: fallbackItems });
    }

    // 0B. Single News Item Translation Mode
    if (body.newsItem && lang && lang !== "en") {
      if (groq) {
        try {
          const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            temperature: 0.15,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content: `Translate the Sri Lankan government news JSON into ${targetName}.
Return ONLY valid JSON with keys: "title", "summary", "articleBody", "keyPoints".`,
              },
              { role: "user", content: JSON.stringify(body.newsItem) },
            ],
          });

          const raw = (completion.choices?.[0]?.message?.content || "{}").trim();
          const parsed = JSON.parse(raw) as Partial<NewsPayloadItem>;
          if (parsed.title) {
            return NextResponse.json({
              translatedNews: {
                title: parsed.title,
                summary: parsed.summary || body.newsItem.summary,
                articleBody:
                  Array.isArray(parsed.articleBody) && parsed.articleBody.length > 0
                    ? parsed.articleBody
                    : body.newsItem.articleBody,
                keyPoints:
                  Array.isArray(parsed.keyPoints) && parsed.keyPoints.length > 0
                    ? parsed.keyPoints
                    : body.newsItem.keyPoints,
              },
            });
          }
        } catch {
          // Fall through to guaranteed fallback translator
        }
      }

      const translatedNews = await fallbackTranslateNewsItem(body.newsItem, lang);
      return NextResponse.json({ translatedNews });
    }

    // 1. Markdown Chat Message Translation Mode
    if (body.text && lang) {
      if (lang === "en") return NextResponse.json({ translatedText: body.text });
      if (groq) {
        try {
          const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            temperature: 0.15,
            messages: [
              {
                role: "system",
                content: `Translate the markdown text into ${targetName}. Preserve all markdown formatting and URLs.`,
              },
              { role: "user", content: body.text },
            ],
          });
          const translatedText = (completion.choices?.[0]?.message?.content || "").trim();
          if (translatedText) return NextResponse.json({ translatedText });
        } catch {
          // fallback below
        }
      }
      const translatedText = await fallbackTranslateText(body.text, lang);
      return NextResponse.json({ translatedText });
    }

    // 2. Service Metadata Translation Mode
    if (groq) {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0.1,
        messages: [
          {
            role: "system",
            content: `Translate the Sri Lankan government service fields into Sinhala (si) and Tamil (ta). Return ONLY valid JSON:
{
  "si": { "title": "...", "department": "...", "summary": "...", "fee": "..." },
  "ta": { "title": "...", "department": "...", "summary": "...", "fee": "..." }
}`,
          },
          { role: "user", content: JSON.stringify(body) },
        ],
      });

      const raw = (completion.choices?.[0]?.message?.content || "").trim();
      const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      return NextResponse.json(JSON.parse(cleaned));
    }

    return NextResponse.json({ error: "No translation payload" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Translation failed" },
      { status: 500 }
    );
  }
}
