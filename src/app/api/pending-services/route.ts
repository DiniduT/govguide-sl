import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import {
  loadPendingServices,
  removePendingService,
  savePendingServices,
} from "@/lib/pendingServices";
import {
  loadKnowledgeBase,
  saveServiceToKnowledgeBase,
} from "@/lib/services";
import type { ServiceRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

function isAuthorizedAdmin(req: NextRequest): boolean {
  const configuredPass = process.env.ADMIN_PASSWORD || "";
  if (!configuredPass) return false;
  const providedPass = req.headers.get("x-admin-password") || "";
  return providedPass === configuredPass;
}

function writeMainServices(updatedServices: ServiceRecord[]) {
  const servicesPath = path.join(process.cwd(), "data", "services.json");
  const kb = loadKnowledgeBase();
  const nextKb = {
    ...kb,
    services: updatedServices,
  };
  try {
    fs.writeFileSync(servicesPath, JSON.stringify(nextKb, null, 2), "utf-8");
  } catch {
    // Read-only filesystem on Vercel serverless
  }
}

export async function GET(req: NextRequest) {
  const services = loadPendingServices();
  const isAdmin = isAuthorizedAdmin(req);
  if (isAdmin) {
    const kb = loadKnowledgeBase();
    return NextResponse.json({
      authorized: true,
      services,
      mainServices: kb.services,
    });
  }
  return NextResponse.json({ services });
}

export async function POST(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Invalid Admin Password." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      action?:
        | "approve"
        | "remove"
        | "verify"
        | "update_main"
        | "delete_main";
      id?: string;
      editedTitle?: string;
      updates?: {
        titleEn?: string;
        titleSi?: string;
        titleTa?: string;
        departmentEn?: string;
        summaryEn?: string;
        portalUrl?: string;
        processingTimeEn?: string;
      };
    };

    if (body.action === "verify") {
      return NextResponse.json({ success: true });
    }

    if (!body.id) {
      return NextResponse.json(
        { success: false, error: "Service id is required." },
        { status: 400 }
      );
    }

    if (body.action === "remove") {
      const removed = removePendingService(body.id);
      return NextResponse.json({ success: removed });
    }

    if (body.action === "approve") {
      const pending = loadPendingServices();
      const target = pending.find((s) => s.id === body.id);
      if (!target) {
        return NextResponse.json(
          { success: false, error: "Pending service not found." },
          { status: 404 }
        );
      }

      const { raw_user_query: _raw, ...rest } = target;
      const approvedService: ServiceRecord = {
        ...rest,
        title: body.editedTitle?.trim()
          ? {
              ...rest.title,
              en: body.editedTitle.trim(),
            }
          : rest.title,
      };

      saveServiceToKnowledgeBase(approvedService);
      savePendingServices(pending.filter((s) => s.id !== body.id));
      const kb = loadKnowledgeBase();

      return NextResponse.json({
        success: true,
        approvedService,
        mainServices: kb.services,
        totalMainServices: kb.services.length,
      });
    }

    if (body.action === "update_main") {
      const kb = loadKnowledgeBase();
      const idx = kb.services.findIndex((s) => s.id === body.id);
      if (idx === -1) {
        return NextResponse.json(
          { success: false, error: "Main service not found." },
          { status: 404 }
        );
      }

      const existing = kb.services[idx];
      const u = body.updates || {};
      const updatedRecord: ServiceRecord = {
        ...existing,
        title: {
          en: u.titleEn?.trim() || existing.title.en,
          si: u.titleSi?.trim() || existing.title.si,
          ta: u.titleTa?.trim() || existing.title.ta,
        },
        department: {
          ...existing.department,
          en: u.departmentEn?.trim() || existing.department.en,
        },
        summary: {
          ...existing.summary,
          en: u.summaryEn?.trim() || existing.summary.en,
        },
        official_portal_url:
          u.portalUrl?.trim() || existing.official_portal_url,
        estimated_processing_time: {
          ...existing.estimated_processing_time,
          en:
            u.processingTimeEn?.trim() ||
            existing.estimated_processing_time.en,
        },
        last_verified_date: new Date().toISOString().split("T")[0],
      };

      const nextList = [...kb.services];
      nextList[idx] = updatedRecord;
      writeMainServices(nextList);

      return NextResponse.json({
        success: true,
        updatedService: updatedRecord,
      });
    }

    if (body.action === "delete_main") {
      const kb = loadKnowledgeBase();
      const nextList = kb.services.filter((s) => s.id !== body.id);
      writeMainServices(nextList);
      return NextResponse.json({
        success: true,
        totalMainServices: nextList.length,
      });
    }

    return NextResponse.json(
      { success: false, error: "Invalid action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("pending-services POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process request." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Invalid Admin Password." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as { id?: string };
    if (!body.id) {
      return NextResponse.json(
        { success: false, error: "Service id is required." },
        { status: 400 }
      );
    }
    const removed = removePendingService(body.id);
    return NextResponse.json({ success: removed });
  } catch (error) {
    console.error("pending-services DELETE error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete pending service." },
      { status: 500 }
    );
  }
}
