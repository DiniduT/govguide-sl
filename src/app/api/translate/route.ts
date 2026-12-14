import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      text?: string;
      targetLanguage?: "en" | "si" | "ta";
      title?: string;
      department?: string;
      summary?: string;
      fee?: string;
    };

    // 1. Markdown Chat Message Translation Mode
    if (body.text && body.targetLanguage) {
      const targetName =
        body.targetLanguage === "si"
          ? "natural, official Sri Lankan Sinhala (සිංහල)"
          : body.targetLanguage === "ta"
            ? "natural, official Sri Lankan Tamil (தமிழ்)"
            : "clear English";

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
