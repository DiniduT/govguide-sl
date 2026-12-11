export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://vercel.app";

export const SITE_DISPLAY_DOMAIN = SITE_URL.replace(/^https?:\/\//, "");
