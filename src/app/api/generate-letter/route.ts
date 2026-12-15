import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import type { Language } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

interface LetterRequestBody {
  letterType?: string;
  recipientTitle?: string;
  fullName?: string;
  nic?: string;
  address?: string;
  phone?: string;
  details?: string;
  language?: Language;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as LetterRequestBody;
    const letterType = (body.letterType || "Official Request Letter").trim();
    const recipientTitle = (body.recipientTitle || "").trim();
    const fullName = (body.fullName || "").trim();
    const nic = (body.nic || "").trim();
    const address = (body.address || "").trim();
    const phone = (body.phone || "").trim();
    const details = (body.details || "").trim();
    const language: Language =
      body.language === "si" || body.language === "ta" ? body.language : "en";

    if (!fullName || !address) {
      return NextResponse.json(
        { error: "Full name and address are required." },
        { status: 400 }
      );
    }

    const todayStr = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Colombo",
    });

    if (!groq) {
      return NextResponse.json(
        { error: "AI service key is not configured." },
        { status: 500 }
      );
    }

    const langInstruction =
      language === "si"
        ? `Write the ENTIRE official letter in formal, polite Sri Lankan government Sinhala (සිංහල).
Use authentic Sri Lankan administrative format:
- Top right: Sender Name, Address, Phone, Date (${todayStr})
- Top left: Recipient official title (${recipientTitle || "ග්‍රාම නිලධාරී මහතා / මහත්මිය"})
- Salutation: "මහත්මයාණෙනි / මහත්මියනි,"
- Bold/underlined Subject line (විෂය:)
- Clear, respectful body paragraphs including NIC (${nic || "අදාළ නොවේ"})
- Closing: "ස්තුතියි," followed by "මෙයට විශ්වාසී," and signature placeholder.`
        : language === "ta"
          ? `Write the ENTIRE official letter in formal, polite Sri Lankan government Tamil (தமிழ்).
Use authentic Sri Lankan administrative format:
- Top right: Sender Name, Address, Phone, Date (${todayStr})
- Top left: Recipient official title (${recipientTitle || "கிராம உத்தியோகத்தர் அவர்கள்"})
- Salutation: "ஐயா / அம்மணி,"
- Clear Subject line (பொருள்:)
- Respectful body paragraphs including NIC (${nic || "பொருந்தாது"})
- Closing: "நன்றி," followed by "தங்கள் உண்மையுள்ள," and signature placeholder.`
          : `Write the ENTIRE official letter in formal, polite Sri Lankan administrative English.
Use authentic Sri Lankan official letter format:
- Top right: Sender Name, Address, Phone, Date (${todayStr})
- Top left: Recipient official title (${recipientTitle || "The Grama Niladhari / Divisional Secretary"})
- Salutation: "Dear Sir / Madam,"
- Subject line in ALL CAPS / underlined style
- Clear, respectful body paragraphs including NIC (${nic || "N/A"})
- Closing: "Thank you." followed by "Yours faithfully," and signature placeholder.`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.25,
      max_completion_tokens: 1500,
      messages: [
        {
          role: "system",
          content: `You are an expert Sri Lankan Government Administrative Clerk & Official Letter Writer.
${langInstruction}

RULES:
1. Output ONLY the clean plain-text official letter ready to print on A4 paper.
2. Do NOT include any introductory commentary, markdown code fences, or extra notes before or after the letter.
3. Ensure the tone is respectful, accurate, and directly ready for submission to a Sri Lankan government office.`,
        },
        {
          role: "user",
          content: `Generate an official letter with these details:
- Letter Purpose / Type: ${letterType}
- Recipient Office / Title: ${recipientTitle || "Relevant Government Officer"}
- Applicant Full Name: ${fullName}
- NIC Number: ${nic || "Not provided"}
- Applicant Address: ${address}
- Contact Number: ${phone || "Not provided"}
- Specific Reason / Additional Details: ${details || "Standard official request"}`,
        },
      ],
    });

    const letterText = (completion.choices?.[0]?.message?.content || "")
      .replace(/<think>[\s\S]*?<\/think>/gi, "")
      .trim();

    if (!letterText) {
      return NextResponse.json(
        { error: "Failed to generate letter." },
        { status: 500 }
      );
    }

    return NextResponse.json({ letter: letterText });
  } catch (err) {
    console.error("Generate letter error:", err);
    return NextResponse.json(
      { error: "Failed to generate official letter." },
      { status: 500 }
    );
  }
}
