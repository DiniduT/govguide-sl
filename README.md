# GovGuide SL

AI-powered Sri Lankan Government Form & Service Guide in **English**, **සිංහල**, and **தமிழ்**.

## Features
- **Trilingual UI & Knowledge Base (`English` | `සිංහල` | `தமிழ்`):** Full support across service cards, checklists, office steps, and AI answers.
- **Verified Local Knowledge Base (`/data/services.json`):** Pre-populated with 4 high-demand services:
  1. Applying for a New / Replacement National Identity Card (NIC) — DRP
  2. Applying for an All-Countries Passport (Normal & One-Day Service) — Dept. of Immigration & Emigration
  3. Obtaining a Certified Copy of a Birth Certificate — Registrar General's Dept. / Divisional Secretariat
  4. Renewing a Sri Lankan Driving License — Dept. of Motor Traffic (DMT)
- **Strict Gemini 2.5 Flash RAG (`/api/chat`):** Uses structured JSON output (`responseSchema`) strictly grounded in `/data/services.json` and official `.gov.lk` sources, with automatic fallback to `1919` GIC guidance when a query falls outside the verified dataset (plus an offline local RAG fallback when `GEMINI_API_KEY` is not yet configured).
- **Interactive Document Checklist (`localStorage`):** Check off Originals, Certified Photocopies, and Photo Requirements synced across the directory drawer and AI chat bubbles.
- **Persistent 1919 GIC Hotline & Office Tips Banner:** One-tap `tel:1919` and practical Divisional Secretariat / Grama Niladhari visit tips.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure your Gemini API key:
   ```bash
   cp .env.example .env.local
   # Edit .env.local and set GEMINI_API_KEY=...
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

## Adding New Services
Add new service objects following the schema in `data/services.json`. Both `/api/services`, `/api/chat`, and the home directory read directly from `data/services.json`.
 