import { NextResponse } from "next/server";
import { loadKnowledgeBase } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const kb = loadKnowledgeBase();
    return NextResponse.json(kb);
  } catch (error) {
    console.error("Failed to load services.json:", error);
    return NextResponse.json(
      { error: "Unable to load services knowledge base." },
      { status: 500 }
    );
  }
}
