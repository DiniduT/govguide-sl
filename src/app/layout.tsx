import MaintenanceOverlay from "@/components/MaintenanceOverlay";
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Abhaya+Libre:wght@700&family=Fraunces:opsz,wght@9..144,700&family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&family=Noto+Serif+Tamil:wght@700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('govguide-theme');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="relative min-h-screen bg-[#FAF9F6] text-zinc-900 antialiased dark:bg-[#0B0F19] dark:text-zinc-100"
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
        <MaintenanceOverlay />
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js')); }`,
          }}
        />
      </body>
    </html>
  );
}
