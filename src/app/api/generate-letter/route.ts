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

    const langInstruction =
      language === "si"
        ? "Write the entire formal Sri Lankan government request letter in polite, official Sinhala (සිංහල රාජ්‍ය ලිපි ශෛලියෙන්)."
        : language === "ta"
          ? "Write the entire formal Sri Lankan government request letter in polite, official Tamil (இலங்கை அரச உத்தியோகபூர்வ கடித நடையில்)."
          : "Write the entire formal Sri Lankan government request letter in polite, official Sri Lankan administrative English.";

    const systemPrompt = `You are an expert Sri Lankan public administration secretary.
${langInstruction}

Format the letter cleanly with:
1. Sender's Name, Address, NIC Number, and Date (${today}) at the top.
2. Recipient's Official Title & Office (${recipient}) in Sri Lanka.
3. Clear Subject Line.
4. Polite salutation and formal body clearly explaining the request.
5. Closing ("Yours faithfully," / "මෙයට විශ්වාසී," / "தங்கள் உண்மையுள்ள,") with signature space and Name.

Return ONLY the final letter text ready to print or copy. Do not add markdown code blocks, thinking tags, or extra commentary.`;

    const userPrompt = `Details provided by citizen:
- Recipient Office/Officer: ${recipient}
- Purpose / Request: ${purpose}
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
          temperature: 0.25,
          max_completion_tokens: 2048,
        });

        const raw = (completion.choices?.[0]?.message?.content || "")
          .replace(/<think>[\s\S]*?<\/think>/gi, "")
          .replace(/^```[a-z]*\s*/i, "")
          .replace(/```$/i, "")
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
