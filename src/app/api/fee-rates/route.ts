import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export interface GovFeeRates {
  lastUpdated: string;
  effectiveYear: number;
  sourceNote: string;
  vehicleTransfer: {
    bike: number;
    threewheeler: number;
    car: number;
    commercial: number;
    graceDays: number;
    monthlyLatePenalty: number;
    maxLatePenalty: number;
  };
  stampDuty: {
    firstSlabLimit: number;
    firstSlabRate: number;
    balanceRate: number;
  };
}

const DEFAULT_RATES: GovFeeRates = {
  lastUpdated: new Date().toISOString().slice(0, 10),
  effectiveYear: new Date().getFullYear(),
  sourceNote: "DMT (motortraffic.gov.lk) & Provincial Revenue Dept Official Tariff",
  vehicleTransfer: {
    bike: 1600,
    threewheeler: 2200,
    car: 3600,
    commercial: 5500,
    graceDays: 14,
    monthlyLatePenalty: 1000,
    maxLatePenalty: 10000,
  },
  stampDuty: {
    firstSlabLimit: 100000,
    firstSlabRate: 0.03,
    balanceRate: 0.04,
  },
};

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "data", "fee_rates.json");
    if (fs.existsSync(filePath)) {
      const raw = JSON.parse(fs.readFileSync(filePath, "utf8")) as Partial<GovFeeRates>;
      return NextResponse.json({
        ...DEFAULT_RATES,
        ...raw,
        vehicleTransfer: { ...DEFAULT_RATES.vehicleTransfer, ...(raw.vehicleTransfer || {}) },
        stampDuty: { ...DEFAULT_RATES.stampDuty, ...(raw.stampDuty || {}) },
      });
    }
  } catch {
    // fallback to default
  }
  return NextResponse.json(DEFAULT_RATES);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<GovFeeRates>;
    const filePath = path.join(process.cwd(), "data", "fee_rates.json");
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const updated: GovFeeRates = {
      ...DEFAULT_RATES,
      ...body,
      lastUpdated: new Date().toISOString().slice(0, 10),
      effectiveYear: new Date().getFullYear(),
      vehicleTransfer: {
        ...DEFAULT_RATES.vehicleTransfer,
        ...(body.vehicleTransfer || {}),
      },
      stampDuty: {
        ...DEFAULT_RATES.stampDuty,
        ...(body.stampDuty || {}),
      },
    };
    try {
      fs.writeFileSync(filePath, JSON.stringify(updated, null, 2), "utf8");
    } catch {
      // Read-only filesystem on Vercel serverless
    }
    return NextResponse.json({ success: true, rates: updated });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to update rates" },
      { status: 500 }
    );
  }
}
