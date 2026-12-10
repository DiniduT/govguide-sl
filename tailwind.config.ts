import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        civic: {
          maroon: "#8D153A",
          maroonDark: "#6B0F2B",
          gold: "#D97706",
          teal: "#0F766E",
          emerald: "#047857",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-jakarta)",
          "var(--font-sinhala)",
          "var(--font-tamil)",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
