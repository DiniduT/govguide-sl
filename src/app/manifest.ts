import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GovGuide",
    short_name: "GovGuide",
    id: "/?v=2",
    description:
      "Independent citizen guide for Sri Lankan government services, checklists, hotlines, and office directories in Sinhala, Tamil, and English.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#8D153A",
    orientation: "portrait",
    icons: [
      {
        src: "/app-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/app-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
