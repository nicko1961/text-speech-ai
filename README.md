# AAC Medical Communication Device (PWA)

Medical-style AAC (Augmentative and Alternative Communication) web app for full-sentence text-to-speech communication with multilingual presets, emergency shortcuts, and offline support.

Release history is tracked in `RELEASE_NOTES.md`.

## Current Features

- Home-first launch flow with:
  - `Start Communication Device`
  - `Start in Emergency Mode`
  - `Skip home next time` preference (stored locally)
- Emergency panel with one-tap critical phrases.
- Clinical categories:
  - PAIN
  - FOOD
  - MOBILITY
  - PERSONAL
  - EMOTIONAL
- Preset phrase translations for:
  - English, Hindi, Hungarian, Spanish, French, German, Arabic, Portuguese, Russian, Chinese, Bengali, Japanese, Urdu
- English helper lines (`EN` badge) under non-English phrases.
- Custom phrases with:
  - Save/delete
  - Optional English helper note
  - Import/export JSON
  - Clear all with confirmation
  - `localStorage` persistence
- Speech controls:
  - Stop
  - Repeat last
  - Speaking/Ready status
- Test mode:
  - Speech activity log
  - Show more/show less
  - Export log CSV
- Accessibility and safety:
  - Large mode
  - High-contrast style
  - Touch-friendly controls
- Build/version tag in UI.
- PWA support (manifest + service worker, production only registration).

## Tech Stack

- React + Vite
- Tailwind CSS v3 (PostCSS + Autoprefixer)
- Web Speech API (`speechSynthesis`)
- `localStorage`
- `vite-plugin-pwa`

## Run Locally

```bash
npm install
npm start
```

Alternative dev command:

```bash
npm run dev
```

## Quality Checks

```bash
npm run lint
npm run build
npm run predeploy:check
```

## Deploy (GitHub -> Vercel)

1. Push to GitHub (`main` branch).
2. Connect/import repo in Vercel.
3. Deploy production.
4. Future pushes to `main` auto-deploy.

Manual production deploy via CLI:

```bash
vercel --prod --yes
```

## Project Structure

```text
src/
  App.jsx
  main.jsx
  index.css
  data/
    phrases.js
  utils/
    speech.js
public/
  medical-icon.svg
tailwind.config.js
postcss.config.js
vite.config.js
index.html
README.md
RELEASE_NOTES.md
```

## Notes

- Voice quality/availability depends on OS and browser voices.
- Male-voice preference is best-effort.
- Custom phrases are capped at 30 entries.
- In development, service worker is intentionally not registered to avoid stale-cache confusion.
