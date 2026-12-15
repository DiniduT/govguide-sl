import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const dynamic = "force-dynamic";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODELS = [
  "llama-3.3-70b-versatile",
  "openai/gpt-oss-120b",
  "qwen/qwen3-32b",
];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      recipient = "Grama Niladhari",
      purpose = "",
      fullName = "",
      nic = "",
      address = "",
      extraDetails = "",
      language = "en",
    } = body as {
      recipient?: string;
      purpose?: string;
      fullName?: string;
      nic?: string;
      address?: string;
      extraDetails?: string;
      language?: "en" | "si" | "ta";
    };

    if (!purpose.trim()) {
      return NextResponse.json(
        { error: "Purpose of the letter is required." },
        { status: 400 }
      );
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const today = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const langRules =
      language === "si"
        ? `LANGUAGE RULE: Write ONLY in formal Sinhala. Do NOT include any English or Tamil words. End ONLY with "මෙයට විශ්වාසී,".`
        : language === "ta"
          ? `LANGUAGE RULE: Write ONLY in formal Tamil. Do NOT include any English or Sinhala words. End ONLY with "தங்கள் உண்மையுள்ள,".`
          : `LANGUAGE RULE: Write ONLY in formal Sri Lankan administrative English. Do NOT include any Sinhala or Tamil words. End ONLY with "Yours faithfully,".`;

    const systemPrompt = `You are an expert Sri Lankan public administration secretary.
${langRules}

STRICT FORMATTING RULES:
1. Do NOT use any Markdown symbols like ** or ## or __ anywhere in the letter. Use plain text only.
2. Top left: Sender's Name, Address, NIC Number, and Date (${today}).
3. Below that: Recipient's Official Title & Office (${recipient}) in Sri Lanka.
4. Clear Subject line (plain text, no asterisks).
5. Polite salutation and concise formal body (2–3 short paragraphs so it fits cleanly on a single A4 page).
6. Single closing matching the selected language ONLY, followed by signature line and Sender's Name.
7. Return ONLY the letter text. No commentary, no code blocks.`;

    const userPrompt = `Citizen Details:
- Recipient: ${recipient}
- Purpose: ${purpose}
- Full Name: ${fullName || "[Your Full Name]"}
- NIC Number: ${nic || "[Your NIC Number]"}
- Address: ${address || "[Your Address]"}
- Additional Details: ${extraDetails || "None"}`;

    let letter = "";
    for (const model of MODELS) {
      try {
        const completion = await groq.chat.completions.create({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.2,
          max_completion_tokens: 1500,
        });

        const raw = (completion.choices?.[0]?.message?.content || "")
          .replace(/<think>[\s\S]*?<\/think>/gi, "")
          .replace(/^```[a-z]*\s*/i, "")
          .replace(/```$/i, "")
          .replace(/\*\*/g, "")
          .trim();

        if (raw) {
          letter = raw;
          break;
        }
      } catch (err) {
        console.error(`generate-letter model ${model} failed:`, err);
      }
    }

    if (!letter) {
      return NextResponse.json(
        { error: "Failed to generate letter content." },
        { status: 502 }
      );
    }

    return NextResponse.json({ letter });
  } catch (err) {
    console.error("generate-letter error:", err);
    return NextResponse.json(
      { error: "Unexpected error generating official letter." },
      { status: 500 }
    );
  }
}
