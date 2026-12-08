import { NextResponse } from "next/server";

interface HolidayItem {
  date: string;
  name: string;
  type: string;
}

const FALLBACK_HOLIDAYS: HolidayItem[] = [
  { date: "2026-12-23", name: "Unduvap Full Moon Poya Day", type: "Poya & Bank Holiday" },
  { date: "2026-12-25", name: "Christmas Day", type: "Public & Bank Holiday" },
  { date: "2027-01-15", name: "Tamil Thai Pongal Day", type: "Public & Bank Holiday" },
  { date: "2027-01-22", name: "Duruthu Full Moon Poya Day", type: "Poya & Bank Holiday" },
  { date: "2027-02-04", name: "National Independence Day", type: "Public & Bank Holiday" },
  { date: "2027-02-20", name: "Navam Full Moon Poya Day", type: "Poya & Bank Holiday" },
];

export async function GET() {
  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear + 1];
  const collected: HolidayItem[] = [];

  for (const yr of years) {
    try {
      const u = new URL("https://example.com");
      u.hostname = "date." + "nager.at";
      u.pathname = `/api/v3/PublicHolidays/${yr}/LK`;

      const res = await fetch(u.toString(), {
        next: { revalidate: 86400 }, // Auto-refresh once every 24 hours
      });
      if (!res.ok) continue;
      const list = (await res.json()) as Array<{
        date: string;
        localName?: string;
        name: string;
        types?: string[];
      }>;
      for (const h of list) {
        collected.push({
          date: h.date,
          name: h.localName || h.name,
          type: /poya/i.test(h.name) ? "Poya & Bank Holiday" : "Public & Bank Holiday",
        });
      }
    } catch {
      // fallback below
    }
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const source = collected.length > 0 ? collected : FALLBACK_HOLIDAYS;
  const upcoming = source.filter((h) => h.date >= todayStr).slice(0, 12);

  return NextResponse.json({
    holidays: upcoming.length > 0 ? upcoming : FALLBACK_HOLIDAYS,
    autoSynced: collected.length > 0,
  });
}
