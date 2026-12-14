import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

interface NewsPayloadItem {
  id?: string;
  title: string;
  summary: string;
  articleBody: string[];
  keyPoints: string[];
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

    const targetName =
      body.targetLanguage === "si"
        ? "natural, official Sri Lankan Sinhala (සිංහල)"
        : body.targetLanguage === "ta"
          ? "natural, official Sri Lankan Tamil (தமிழ்)"
          : "clear English";

    // 0A. Batch News Translation Mode (Translates 6 visible news cards in ONE fast request)
    if (
      Array.isArray(body.newsItems) &&
      body.newsItems.length > 0 &&
      body.targetLanguage &&
      body.targetLanguage !== "en"
    ) {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0.15,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You are a professional Sri Lankan government translator. Translate every item in the "items" array into ${targetName}.
Keep id, URLs, dates, circular numbers, and domain names unchanged.
Return ONLY valid JSON with this exact structure:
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
      const translatedList = Array.isArray(parsed.items) ? parsed.items : [];

      return NextResponse.json({ translatedItems: translatedList });
    }

    // 0B. Single Structured News Article Translation Mode
    if (body.newsItem && body.targetLanguage && body.targetLanguage !== "en") {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0.15,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `Translate the provided Sri Lankan government news JSON object into ${targetName}.
Keep URLs, dates, circular numbers, and domain names unchanged.
Return ONLY valid JSON with these exact keys:
{
  "title": "...",
  "summary": "...",
  "articleBody": ["...", "..."],
  "keyPoints": ["...", "..."]
}`,
          },
          { role: "user", content: JSON.stringify(body.newsItem) },
        ],
      });

      const raw = (completion.choices?.[0]?.message?.content || "{}").trim();
      const parsed = JSON.parse(raw) as Partial<NewsPayloadItem>;

      return NextResponse.json({
        translatedNews: {
          title: parsed.title || body.newsItem.title,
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

    // 1. Markdown Chat Message Translation Mode
    if (body.text && body.targetLanguage) {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0.15,
        messages: [
          {
            role: "system",
            content: `Translate the provided Sri Lankan government guide markdown response into ${targetName}.
Preserve ALL markdown formatting (**bold**, headings #, bullet lists -, and markdown tables | col1 | col2 |) exactly.
Keep official form numbers (like MTA 30/2) and .gov.lk URLs unchanged. Return ONLY the translated markdown text.`,
          },
          { role: "user", content: body.text },
        ],
      });

      const translatedText = (
        completion.choices?.[0]?.message?.content || body.text
      ).trim();

      return NextResponse.json({ translatedText });
    }

    // 2. Service Metadata Translation Mode
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.1,
      messages: [
        {
          role: "system",
          content: `Translate the following Sri Lankan government service fields from English into natural, official Sinhala (si) and Tamil (ta).
Return ONLY valid JSON (no markdown fences) with this exact structure:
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
    const parsed = JSON.parse(cleaned);

    return NextResponse.json(parsed);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Translation failed" },
      { status: 500 }
    );
  }
}
