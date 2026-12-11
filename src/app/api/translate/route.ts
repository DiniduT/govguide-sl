import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      department?: string;
      summary?: string;
      fee?: string;
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Translate the following Sri Lankan government service fields from English into natural, official Sinhala (si) and Tamil (ta).
Return ONLY valid JSON (no markdown fences) with this exact structure:
{
  "si": { "title": "...", "department": "...", "summary": "...", "fee": "..." },
  "ta": { "title": "...", "department": "...", "summary": "...", "fee": "..." }
}
Input:
${JSON.stringify(body)}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { temperature: 0.1 },
    });

    const raw = (response.text || "").trim();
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
