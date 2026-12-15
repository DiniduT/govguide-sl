import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "GovGuide — Sri Lankan Government Service & Document Checklist Guide";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #8D153A 0%, #580C23 60%, #1E1B2E 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              background: "#FFBE29",
              color: "#1E1B2E",
              fontWeight: 800,
              fontSize: "24px",
              padding: "8px 20px",
              borderRadius: "999px",
            }}
          >
            GOVGUIDE.APP
          </div>
          <div style={{ fontSize: "22px", color: "#FDE68A" }}>
            Sri Lanka Citizen Portal
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: "64px", fontWeight: 800, lineHeight: 1.1 }}>
            Sri Lankan Government Services Made Simple
          </div>
          <div style={{ fontSize: "28px", color: "#E4E4E7", lineHeight: 1.4 }}>
            Verified .gov.lk checklists, fees, forms & AI assistant in Sinhala, Tamil & English
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "24px",
            fontSize: "22px",
            color: "#FFBE29",
            fontWeight: 600,
          }}
        >
          <span>• NIC & Passport</span>
          <span>• Driving License</span>
          <span>• DS Offices & Postal Codes</span>
          <span>• 1919 Support</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
