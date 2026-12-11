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
  try {
    fs.mkdirSync(path.dirname(PENDING_PATH), { recursive: true });
    fs.writeFileSync(PENDING_PATH, JSON.stringify(list, null, 2) + "\n", "utf-8");
  } catch {
    // Read-only filesystem on Vercel serverless
  }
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

export function normalizeServiceTitle(title: string): string {
  const stopWords = new Set([
    "a", "an", "the", "for", "of", "in", "on", "to", "and", "or",
    "registration", "application", "sri", "lanka", "sri lankan", "service",
    "services", "obtain", "obtaining", "apply", "applying", "how", "make",
    "file", "filing", "get", "getting",
  ]);
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stopWords.has(w))
    .sort()
    .join(" ");
}

export function findExistingService(
  candidateTitle: string,
  candidateId?: string,
  extraServices: ServiceRecord[] = []
): { location: "main" | "pending"; service: ServiceRecord } | null {
  const tokenize = (str: string) => {
    const norm = normalizeServiceTitle(str);
    return norm ? norm.split(" ") : [];
  };

  const candLower = candidateTitle.trim().toLowerCase();
  const candTokens = tokenize(candidateTitle);
  const isComplaintOrEntryQuery = /\b(entry|complaint|report|lost|theft|stolen|incident)\b/i.test(
    candLower
  );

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

      // Never treat a police entry/complaint query as a clearance certificate
      if (
        isComplaintOrEntryQuery &&
        /\bclearance\b/i.test(svc.title.en)
      ) {
        continue;
      }

      if (candTokens.length > 0) {
        const svcTokens = tokenize(svc.title.en);
        const svcSet = new Set(svcTokens);
        const overlap = candTokens.filter((t) => svcSet.has(t)).length;
        const unionSize = new Set([...candTokens, ...svcTokens]).size;
        const jaccard = unionSize > 0 ? overlap / unionSize : 0;
        if (
          overlap === candTokens.length &&
          overlap === svcTokens.length
        ) {
          return { location, service: svc };
        }
        if (jaccard >= 0.75) {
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

  const localPendingHit = checkList(loadPendingServices(), "pending");
  if (localPendingHit) return localPendingHit;

  if (extraServices.length > 0) {
    return checkList(extraServices, "pending");
  }
  return null;
}
