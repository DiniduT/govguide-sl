import {
  Plus_Jakarta_Sans,
  Inter,
  Maname,
  Noto_Serif_Sinhala,
  Noto_Serif_Tamil,
  Hind_Madurai,
} from "next/font/google";

import MaintenanceOverlay from "@/components/MaintenanceOverlay";
import type { Metadata, Viewport } from "next";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});
const maname = Maname({
  subsets: ["sinhala"],
  weight: ["400"],
  variable: "--font-maname",
});
const notoSerifSinhala = Noto_Serif_Sinhala({
  subsets: ["sinhala"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-si",
});
const notoSerifTamil = Noto_Serif_Tamil({
  subsets: ["tamil"],
  weight: ["600", "700"],
  variable: "--font-noto-ta-serif",
});
const hindMadurai = Hind_Madurai({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-ta",
});

export const metadata: Metadata = {
  verification: {
    google: "<meta name="google-site-verification" content="Citw3gyfzFSrUJBzo0-U12hOx7XUHhuNiMcuTIc0Vwc" />",
  },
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
    <html
      lang="en"
      data-lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${inter.variable} ${maname.variable} ${notoSerifSinhala.variable} ${notoSerifTamil.variable} ${hindMadurai.variable}`}
    >
      <head>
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
        <ErrorBoundary>{children}</ErrorBoundary>
        <MaintenanceOverlay />
      </body>
    </html>
  );
}
