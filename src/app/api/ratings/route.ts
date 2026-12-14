import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface PublicReviewItem {
  uid: string;
  displayName: string;
  photoURL: string | null;
  rating: number;
  comment: string;
  createdAtMs: number;
}

const globalStore = globalThis as unknown as {
  __govguidePublicRatings?: Map<string, PublicReviewItem>;
};
if (!globalStore.__govguidePublicRatings) {
  globalStore.__govguidePublicRatings = new Map<string, PublicReviewItem>();
}

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

function getFirestoreDocUrl(uid?: string) {
  if (!PROJECT_ID || !API_KEY) return null;
  const base =
    "https://googleapis.com" +
    PROJECT_ID +
    "/databases/(default)/documents/ratings";
  return uid
    ? `${base}/${encodeURIComponent(uid)}?key=${API_KEY}`
    : `${base}?key=${API_KEY}`;
}

export async function GET() {
  const merged = new Map<string, PublicReviewItem>(globalStore.__govguidePublicRatings);

  const url = getFirestoreDocUrl();
  if (url) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          documents?: Array<{
            name: string;
            fields?: {
              uid?: { stringValue?: string };
              displayName?: { stringValue?: string };
              photoURL?: { stringValue?: string };
              rating?: { integerValue?: string; doubleValue?: number };
              comment?: { stringValue?: string };
              createdAtMs?: { integerValue?: string; doubleValue?: number };
            };
          }>;
        };

        for (const doc of data.documents || []) {
          const f = doc.fields || {};
          const docId = doc.name.split("/").pop() || "";
          const uid = f.uid?.stringValue || docId;
          if (!uid) continue;

          const item: PublicReviewItem = {
            uid,
            displayName: f.displayName?.stringValue || "Citizen",
            photoURL: f.photoURL?.stringValue || null,
            rating: Number(f.rating?.integerValue ?? f.rating?.doubleValue ?? 5),
            comment: f.comment?.stringValue || "",
            createdAtMs: Number(
              f.createdAtMs?.integerValue ?? f.createdAtMs?.doubleValue ?? Date.now()
            ),
          };
          merged.set(uid, item);
          globalStore.__govguidePublicRatings!.set(uid, item);
        }
      }
    } catch {
      // fallback to server memory
    }
  }

  const list = Array.from(merged.values()).sort(
    (a, b) => b.createdAtMs - a.createdAtMs
  );

  return NextResponse.json({ reviews: list });
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const body = (await request.json()) as Partial<PublicReviewItem>;
    if (!body.uid || !body.rating) {
      return NextResponse.json({ error: "Missing uid or rating" }, { status: 400 });
    }

    const item: PublicReviewItem = {
      uid: String(body.uid),
      displayName: String(body.displayName || "Citizen").slice(0, 80),
      photoURL: body.photoURL ? String(body.photoURL) : null,
      rating: Math.min(5, Math.max(1, Number(body.rating))),
      comment: String(body.comment || "").trim().slice(0, 600),
      createdAtMs: Date.now(),
    };

    globalStore.__govguidePublicRatings!.set(item.uid, item);

    const docUrl = getFirestoreDocUrl(item.uid);
    let cloudSaved = false;
    if (docUrl) {
      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (authHeader.startsWith("Bearer ")) {
          headers.Authorization = authHeader;
        }

        const res = await fetch(docUrl, {
          method: "PATCH",
          headers,
          body: JSON.stringify({
            fields: {
              uid: { stringValue: item.uid },
              displayName: { stringValue: item.displayName },
              photoURL: { stringValue: item.photoURL || "" },
              rating: { integerValue: String(item.rating) },
              comment: { stringValue: item.comment },
              createdAtMs: { integerValue: String(item.createdAtMs) },
            },
          }),
        });
        cloudSaved = res.ok;
      } catch {
        cloudSaved = false;
      }
    }

    return NextResponse.json({ ok: true, review: item, cloudSaved });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to save rating" },
      { status: 500 }
    );
  }
}
