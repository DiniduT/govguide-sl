import fs from "fs";
import path from "path";
import type { ServiceRecord } from "@/lib/types";

export interface PendingServiceRecord extends ServiceRecord {
  raw_user_query: string;
}

const PENDING_PATH = path.join(process.cwd(), "data", "pending_services.json");

export function loadPendingServices(): PendingServiceRecord[] {
  try {
    if (!fs.existsSync(PENDING_PATH)) return [];
    const raw = fs.readFileSync(PENDING_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingServiceRecord[]) : [];
  } catch {
    return [];
  }
}

export function savePendingServices(list: PendingServiceRecord[]): void {
  fs.mkdirSync(path.dirname(PENDING_PATH), { recursive: true });
  fs.writeFileSync(PENDING_PATH, JSON.stringify(list, null, 2) + "\n", "utf-8");
}

export function addPendingService(svc: PendingServiceRecord): void {
  const list = loadPendingServices();
  const idx = list.findIndex((s) => s.id === svc.id);
  if (idx >= 0) {
    list[idx] = svc;
  } else {
    list.unshift(svc);
  }
  savePendingServices(list);
}

export function removePendingService(id: string): boolean {
  const list = loadPendingServices();
  const next = list.filter((s) => s.id !== id);
  if (next.length === list.length) return false;
  savePendingServices(next);
  return true;
}

export function findExistingService(
  candidateTitle: string,
  candidateId?: string
): { location: "main" | "pending"; service: ServiceRecord } | null {
  const stopWords = new Set([
    "a", "an", "the", "for", "of", "in", "on", "to", "and", "or",
    "registration", "application", "sri", "lanka", "service", "services",
  ]);
  const tokenize = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !stopWords.has(w));

  const candLower = candidateTitle.trim().toLowerCase();
  const candTokens = tokenize(candidateTitle);

  const checkList = (
    list: ServiceRecord[],
    location: "main" | "pending"
  ): { location: "main" | "pending"; service: ServiceRecord } | null => {
    for (const svc of list) {
      if (candidateId && svc.id === candidateId) return { location, service: svc };
      if (
        svc.title.en.toLowerCase() === candLower ||
        svc.title.si.toLowerCase() === candLower ||
        svc.title.ta.toLowerCase() === candLower
      ) {
        return { location, service: svc };
      }
      if (candTokens.length > 0) {
        const svcTokens = new Set(tokenize(svc.title.en));
        const overlap = candTokens.filter((t) => svcTokens.has(t)).length;
        if (overlap / candTokens.length >= 0.75) {
          return { location, service: svc };
        }
      }
    }
    return null;
  };

  const mainPath = path.join(process.cwd(), "data", "services.json");
  if (fs.existsSync(mainPath)) {
    try {
      const mainData = JSON.parse(fs.readFileSync(mainPath, "utf-8")) as {
        services?: ServiceRecord[];
      };
      const hit = checkList(mainData.services || [], "main");
      if (hit) return hit;
    } catch {
      // ignore
    }
  }

  return checkList(loadPendingServices(), "pending");
}
