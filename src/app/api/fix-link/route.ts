import { NextRequest, NextResponse } from "next/server";
import { generateGroqJson, isGroqConfigured } from "@/lib/groqAi";
import {
  loadKnowledgeBase,
  saveServiceToKnowledgeBase,
} from "@/lib/services";

export const dynamic = "force-dynamic";

interface FixLinkRequest {
  serviceId?: string;
  formCode?: string;
  formName?: string;
  departmentName?: string;
  currentUrl?: string;
}

async function isUrlAlive(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function isValidSubpageOrDocs(url: string): boolean {
  try {
    const parsed = new URL(url);
    const isRoot =
      (parsed.pathname === "" || parsed.pathname === "/") && !parsed.search;
    if (isRoot && !parsed.hostname.includes("documents.gov.lk")) {
      return false;
    }
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as FixLinkRequest;
    const serviceId = (body.serviceId ?? "").trim();
    const formCode = (body.formCode ?? "").trim();
    const formName = (body.formName ?? "").trim();
    const departmentName = (body.departmentName ?? "").trim();
    const currentUrl = (body.currentUrl ?? "").trim();

    if (!serviceId) {
      return NextResponse.json(
        { error: "serviceId is required." },
        { status: 400 }
      );
    }

    const kb = loadKnowledgeBase();
    const target = kb.services.find((s) => s.id === serviceId);
    if (!target) {
      return NextResponse.json(
        { error: "Service not found." },
        { status: 404 }
      );
    }

    let updatedUrl = "https://documents.gov.lk";
    const linkType: "downloads_section" | "direct_pdf" = "downloads_section";
    let verifiedNote = "Fallback to official Government Printing forms portal";
    let found = false;

    if (isGroqConfigured()) {
      try {
        const prompt = `Search official Sri Lankan government portals (site:gov.lk) for the latest working Downloads / Application Forms subpage URL or direct .pdf link for (never return a root homepage with pathname "/"):
Department: ${departmentName}
Form Name: ${formName}
Form Code: ${formCode}
Current broken/old URL: ${currentUrl}

Return ONLY a valid JSON object:
{
  "found": true,
  "updated_url": "https://...",
  "link_type": "downloads_section",
  "verified_source_note": "Updated from official department portal"
}`;
        const parsed = await generateGroqJson<{
          found?: boolean;
          updated_url?: string;
          verified_source_note?: string;
        }>(prompt);

        if (
          parsed.found &&
          parsed.updated_url &&
          isValidSubpageOrDocs(parsed.updated_url)
        ) {
          const alive = await isUrlAlive(parsed.updated_url);
          if (alive || parsed.updated_url.includes(".gov.lk")) {
            updatedUrl = parsed.updated_url;
            found = true;
            verifiedNote =
              parsed.verified_source_note ||
              "Updated via official .gov.lk verification";
          }
        }
      } catch (err) {
        console.warn("Groq fix-link fallback:", err);
      }
    }

    if (found && target.downloads_section) {
      target.downloads_section.downloads_page_url = updatedUrl;
      saveServiceToKnowledgeBase(target);
    }

    return NextResponse.json({
      found,
      updated_url: updatedUrl,
      link_type: linkType,
      verified_source_note: verifiedNote,
    });
  } catch (error) {
    console.error("Fix-link API error:", error);
    return NextResponse.json(
      { error: "Failed to repair link." },
      { status: 500 }
    );
  }
}
