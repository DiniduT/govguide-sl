import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SERVER_INSTANCE_ID = Date.now().toString(36);

export async function GET() {
  const version =
    process.env.VERCEL_DEPLOYMENT_ID ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.NEXT_PUBLIC_APP_VERSION ||
    SERVER_INSTANCE_ID;

  return NextResponse.json(
    {
      version,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    }
  );
}
