# Release Notes

## Template

Use this template for future entries:

```md
## YYYY-MM-DD

### Added
-

### Changed
-

### Fixed
-
```

## 2026-02-25

### Added
- Full multilingual preset support across emergency and clinical phrases for:
  - English, Hindi, Hungarian, Spanish, French, German, Arabic, Portuguese, Russian, Chinese, Bengali, Japanese, Urdu
- English helper lines under non-English preset phrases.
- `EN` visual badge for helper text in emergency, category, and custom phrase sections.
- Optional English helper note field for custom phrases.
- Storage status indicator (`Writable`/`Unavailable`) in custom phrases panel.
- Build/version badge in the UI to confirm latest deployed assets.
- Speech controls: `Stop`, `Repeat last`, and live speech status (`Speaking now`/`Ready`).
- Toggleable Test Mode panel with speech log (phrase, language, timestamp) and clear-log action.
- One-click CSV export for Test Mode speech logs.
- Custom phrase management actions: `Export`, `Import`, and `Clear all`.
- Large Mode toggle for larger text and controls during bedside use.
- `predeploy:check` script to run lint + production build before test deployments.

### Fixed
- Phrase persistence race condition that could overwrite saved phrases on refresh.
- Small-screen overflow and readability issues.
- Mobile compatibility issues by moving to Tailwind CSS v3 + PostCSS pipeline.
- Stale cache behavior using PWA service worker update settings.
- Added delete confirmations for safer custom phrase management.

### Changed
- Tailwind setup migrated from v4 plugin approach to Tailwind v3 (`postcss` + `autoprefixer`) for broader mobile browser compatibility.
- README expanded into a full rebuild guide and implementation timeline.

## 2026-02-24

### Added
- Initial React + Vite app scaffold.
- Medical AAC UI foundation:
  - Emergency panel
  - Clinical category cards
  - Text-to-speech phrase playback
- Base PWA support with manifest and service worker generation.
- Custom phrase save/delete functionality using `localStorage`.
- Male-voice preference heuristic in speech utility.
- Mobile-friendly touch targets and safe-area handling.
