# AAC Medical Communication Device (PWA)

Medical-style AAC (Augmentative and Alternative Communication) web app for full-sentence text-to-speech communication, including multilingual presets, emergency phrases, and offline installability.

This README is a rebuild record so you can recreate the app from scratch.

Release history is tracked in `RELEASE_NOTES.md`.

## Current Capabilities

- Emergency one-tap speech panel.
- Clinical categories:
	- PAIN
	- FOOD
	- MOBILITY
	- PERSONAL
	- EMOTIONAL
- Preset phrase translations for:
	- English, Hindi, Hungarian, Spanish, French, German, Arabic, Portuguese, Russian, Chinese, Bengali, Japanese, Urdu
- English helper lines (`EN` badge) shown under non-English preset phrases.
- Custom phrase save/delete with `localStorage` persistence.
- Optional English helper note for custom phrases.
- Storage health status indicator (`Writable`/`Unavailable`).
- Build/version tag displayed in UI.
- PWA support (manifest + service worker).
- Mobile-first refinements (safe area handling, larger touch targets, overflow protection).

## Final Tech Stack (As Built)

- React + Vite
- Tailwind CSS v3 (via PostCSS)
- Web Speech API (`speechSynthesis`)
- `localStorage`
- `vite-plugin-pwa`

## Rebuild From Scratch

## 1. Create Project

```bash
npm create vite@latest . -- --template react
npm install
```

## 2. Install Dependencies

```bash
npm install -D tailwindcss@3.4.17 postcss autoprefixer vite-plugin-pwa
```

## 3. Configure Tailwind + PostCSS

Create `tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
export default {
	content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
	theme: {
		extend: {},
	},
	plugins: [],
}
```

Create `postcss.config.js`:

```js
export default {
	plugins: {
		tailwindcss: {},
		autoprefixer: {},
	},
}
```

In `src/index.css`, include:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## 4. Configure PWA (Vite)

Update `vite.config.js`:

- Add `VitePWA(...)` plugin.
- Add `manifest` fields (`name`, `short_name`, `theme_color`, `icons`, etc.).
- Enable cache refresh behavior:
	- `cleanupOutdatedCaches: true`
	- `clientsClaim: true`
	- `skipWaiting: true`
- Add build metadata constants:
	- `__APP_VERSION__`
	- `__APP_BUILD_TIME__`

Register service worker in `src/main.jsx`:

```js
import { registerSW } from 'virtual:pwa-register'
registerSW({ immediate: true })
```

## 5. Add Data + Speech Utilities

Create:

- `src/data/phrases.js`
	- `SUPPORTED_LANGUAGES`
	- `EMERGENCY_PHRASES`
	- `CLINICAL_CATEGORIES`
- `src/utils/speech.js`
	- Selects best matching voice by language
	- Uses male-voice preference hints
	- Speaks with `speechSynthesis`

## 6. Build Main UI (`src/App.jsx`)

Implement:

- Sticky emergency panel.
- Language selector.
- Category phrase cards.
- Custom phrase form and saved list.
- `EN` helper lines under non-English preset phrases.
- Optional English helper input for custom phrases.
- Storage status + saved count + last-saved timestamp.
- Build/version badge.

## 7. Add Global Mobile Styling (`src/index.css`)

Include:

- `min-height: 100dvh`
- safe-area padding (`env(safe-area-inset-*)`)
- `overflow-x: hidden`
- touch optimization (`touch-action: manipulation`)
- `font-size: 16px` for form controls
- lightweight `rise` animation

## 8. Assets + HTML

- Add `public/medical-icon.svg`.
- Update `index.html`:
	- favicon to `medical-icon.svg`
	- `viewport-fit=cover`
	- Google Fonts links
	- app title and theme color

## 9. Validate

```bash
npm run build
npm run preview
```

## Build Timeline (What We Changed Over Time)

1. Scaffolded React + Vite base app.
2. Added Tailwind + PWA + clinical UI structure.
3. Added multilingual speech and category data.
4. Added custom phrase persistence and deletion.
5. Added mobile responsiveness improvements.
6. Fixed persistence race condition during initial load.
7. Added storage health indicator + last-saved telemetry.
8. Investigated mobile CSS incompatibility and migrated from Tailwind v4 plugin output to Tailwind v3 + PostCSS for wider mobile support.
9. Added full presets for all supported languages (not only EN/HI).
10. Added English helper display (`EN` tags) for non-English phrases.
11. Added optional English helper note for custom phrases.
12. Added build/version badge for cache visibility.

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
```

## Run Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Troubleshooting

- CSS looks right on desktop but broken on mobile:
	- ensure Tailwind v3 + PostCSS setup is active
	- clear PWA cache / hard refresh / reinstall PWA
- Saved phrases disappear after refresh:
	- ensure lazy initialization from `localStorage` is used in state
	- check storage indicator (`Writable`)
- `Unknown at rule @tailwind` in editor:
	- this is often an editor linting warning, not a build failure
	- verify by running `npm run build`

## Notes

- Voice availability depends on OS/browser installed voices.
- Speech quality and male voice selection are best-effort.
- Custom phrases are capped at 30 entries.
