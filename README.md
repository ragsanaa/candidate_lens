# Candidate Lens — AI CV Analyzer

Turn any CV into a job‑winning match in minutes. Analyze CVs against job descriptions, quantify fit, reveal skill gaps, generate tailored cover letters, and prep with employer insights and interview questions.

## Features

- Fit score with matched and missing skills
- Actionable AI suggestions tied to exact CV text
- One‑click tailored cover letter generation
- Employer analysis: overview, cultural fit, targeted Q&A
- Interview Q&A flashcards (soft skills or technical)
- History of analyses and local PDF storage

## Tech Stack

- React 19, TypeScript, Vite 6
- Tailwind CSS (CDN) + light custom CSS (`index.css`)
- Google Gemini via `@google/genai` (model: gemini‑2.5‑flash)
- `pdfjs-dist` for PDF parsing
- `react-markdown` for rich employer analysis rendering
- Storage: localStorage (history), IndexedDB (PDF blobs)

## How it works

1. Upload a PDF CV (parsed client‑side with pdf.js)
2. Paste the Job Description and enter the Employer name
3. The app calls Gemini with strict JSON schemas for structured results
4. UI renders fit score, skills, AI suggestions, and flashcards
5. Optional employer analysis produces overview, culture, and Q&A in markdown

## Run locally

Prerequisites: Node.js (LTS)

1. Install dependencies:
   `npm install`
2. Create `.env.local` and set your Gemini API key:
   - For AI Studio deployments: `GEMINI_API_KEY=YOUR_KEY`
   - For local runs (this project reads `process.env.API_KEY`): `API_KEY=YOUR_KEY`
3. Start the dev server:
   `npm run dev`
4. Open the printed local URL in your browser.

## Scripts

- `npm run dev` — start Vite dev server
- `npm run build` — production build
- `npm run preview` — preview the build

## Privacy

- PDFs and history are stored locally in the browser (IndexedDB/localStorage)
- Only the analysis prompts are sent to Gemini; no custom backend persists data
- You can clear history at any time from the UI

## Troubleshooting

- Missing API key: ensure `.env.local` exists with `API_KEY` (local) or `GEMINI_API_KEY` (AI Studio)
- PDF parsing issues: try another PDF or re‑export; encrypted PDFs may fail
- If styles look off, ensure Tailwind CDN is loading in `index.html`

## License

MIT (or update to your preferred license)
