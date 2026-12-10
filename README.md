# PermiGuard — Android Permission Analyzer

AI-assisted tool that analyses the permissions in an Android app's `AndroidManifest.xml`, flags the ones the app doesn't need, scores the security and privacy risk (0–100), detects risky permission combinations, and recommends fixes. Arabic and English, light and dark mode.

CPCS 463 course project — King Abdulaziz University.

## Two analysis modes
- **Quick check (rules):** built-in knowledge base of ~70 Android permissions, app-category baselines, description keywords and 13 risky-combination patterns. Runs entirely in the browser.
- **Smart check (AI):** an AI re-judges each permission's relevance from the app description; the score is recalculated. On the hosted claude.ai artifact this is Claude, via its built-in `sample()` capability (free, no key needed). On this standalone Vercel copy it's Gemini (needs a free API key on the server — see below). The page's own text says which one is actually answering, wherever it's running.

## Project structure
```
index.html        the whole app (UI + analysis engine + test set)
api/analyze.js    serverless function that calls the Gemini API (smart check)
api/health.js     tells the page whether the AI is configured
```

## Deploy on Vercel
1. Push this folder to a GitHub repository.
2. In Vercel: **Add New → Project → Import** the repository. No build settings needed (Framework preset: *Other*).
3. Optional, for the smart check: get a free API key from https://aistudio.google.com/apikey, then in Vercel **Settings → Environment Variables** add `GEMINI_API_KEY` with it, then redeploy.
   Optional: `GEMINI_MODEL` to choose a different Gemini model (default `gemini-2.5-flash`).

Without the key, the site still works; only the smart check is disabled.

## Run locally
Open `index.html` in a browser (quick check only), or run `npx vercel dev` to test the AI function with a local `.env` file containing `GEMINI_API_KEY=...`.

## Limitations
Analyses declared permissions only. It does not run the app, prove data access, or determine whether an app is malicious.
