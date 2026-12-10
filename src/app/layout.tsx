import DownloadAppButton from "@/components/DownloadAppButton";
import type { Metadata, Viewport } from "next";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import "./globals.css";

export const metadata: Metadata = {
  title: "GovGuide SL — Sri Lankan Government Service & Form Guide",
  description:
    "Trilingual AI-powered Sri Lankan public service guide in English, Sinhala, and Tamil with verified .gov.lk checklists, NIC & Passport guides, Postal Codes, Holidays, and 1919 GIC support.",
  keywords: [
    "GovGuide SL",
    "Sri Lanka government services",
    "රාජ්‍ය සේවා ශ්‍රී ලංකා",
    "இலங்கை அரச சேவைகள்",
    "Sri Lanka passport documents",
    "NIC application Sri Lanka",
    "Sri Lanka postal codes",
    "Sri Lanka public holidays",
    "gic.gov.lk",
  ],
  manifest: "/manifest.json",
  openGraph: {
    title: "GovGuide SL — Sri Lankan Government Service & Form Guide",
    description:
      "Step-by-step checklists, official .gov.lk portals, AI assistant, and citizen calculators in Sinhala, Tamil, and English.",
    type: "website",
    locale: "en_LK",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#8D153A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://googleapis.com" />
        <link
          rel="preconnect"
          href="https://gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://googleapis.com"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="relative min-h-screen bg-transparent text-slate-900"
        style={{
          fontFamily:
            "'Plus Jakarta Sans', 'Noto Sans Sinhala', 'Noto Sans Tamil', system-ui, -apple-system, sans-serif",
        }}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "GovGuide SL",
              applicationCategory: "CitizenUtilityApplication",
              operatingSystem: "Web, Android",
              inLanguage: ["en", "si", "ta"],
              areaServed: {
                "@type": "Country",
                name: "Sri Lanka",
              },
              description:
                "Sri Lanka Citizen Guide for government services, NIC, Passport, Driving License, Birth Certificate, Postal Codes, Public Holidays, and official .gov.lk portals in Sinhala, Tamil, and English.",
            }),
          }}
        />
        <AnimatedBackground />
        {children}

        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
          <DownloadAppButton />
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js')); }`,
          }}
        />
      </body>
    </html>
  );
}
