# Storylab AI

A small creative studio tool for music artists and filmmakers to turn a song or film idea into ready-to-use YouTube release copy (4 titles, a description, and hashtags) using the Gemini API.

**Live demo:** https://storylabbymoondev.netlify.app/

## What it does

- **Guided workflow:** Pick **Music Release** or **Film Release** (feature film or short film), enter your brief, mood, audience, and language, and generate a release pack.
- **Edit and copy:** Results are organized into Titles, Description, Hashtags, and a Visuals moodboard tab. Every title, description, and tag can be edited inline and copied individually or all at once.
- **Regenerate fresh angles:** Ask Gemini for a new set of titles and copy without reusing the previous ones.
- **My Projects:** Save generated packs in `localStorage` and reopen them later without calling the API again. Includes 3 labeled sample briefs so first-time users can try it quickly.
- **Server-side Gemini endpoint:** Requests go through `/api/generate` with retry and model fallback (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite`), keeping the API key off the browser.
- **Built for desktop and mobile:** Dark aurora glass interface with a responsive sidebar, stepper, and mobile-friendly controls.

## Tech stack

- Astro 6 (JavaScript) with `@astrojs/netlify`
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Lucide Icons (`@lucide/astro`)
- Gemini API via native server-side `fetch`
- Deployed on Netlify

## Run locally

1. Clone the repo and install dependencies:
   ```bash
   git clone https://github.com/bhavi200218/storylab.ai.git
   cd storylab.ai
   npm install
   ```

2. Copy `.env.example` to `.env` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *(You can create a key in Google AI Studio. `.env` is gitignored — never commit it.)*

3. Start the dev server:
   ```bash
   npm run dev
   ```
   Open the local URL shown in the terminal (usually `http://localhost:4321`).

4. Build for production:
   ```bash
   npm run build
   npm run preview
   ```

## Notes

- For Netlify deployments, add `GEMINI_API_KEY` under **Project configuration → Environment variables** (do not commit `.env`).
- Saved projects live in the browser's `localStorage`.

Built by **Bhawanshi Dosi** for the Vibe Coder Intern – UI/UX Design Experience assignment (The Moon Devs).
