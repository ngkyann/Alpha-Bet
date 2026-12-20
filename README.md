# Alpha-Bet

Central hub for discovering, opening, and downloading applications in the Alpha ecosystem.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Scripts
```bash
npm install
npm run dev       # Start local Vite dev server
npm run lint      # Run ESLint
npm run test      # Run Vitest unit tests
npm run build     # Type-check with tsc -b and build for production
npm run preview   # Preview the production dist/ bundle locally
```

## Routes
- `/` — application directory with spotlight cards, search (`/` or `Ctrl+K`), URL-synced filters (`?q=&filter=`), and recently opened shortcuts
- `/verify/:appId` — application info, runtime status, release notes, and share link
- `/app/:appId/` — mounted web app entry point (currently live for **Alpha** at `public/app/alpha/`)
- `/app/:appId/install` — download center with direct GitHub Release links, file sizes, changelog, and QR codes for Android APKs on desktop
- `/about` — project overview

## Application Configuration
All registered apps, repositories, web availability, and GitHub Release download URLs are centralized in `manifest/apps.json`:
- **Alpha** (`https://github.com/ngkyann/Alpha`): Web (`/app/alpha/`), Android (`Alpha.apk`), Windows (`Alpha-Windows-x64.msi`)
- **Theta** (`https://github.com/ngkyann/Theta`): Android only (`Theta.apk`)

Release metadata (latest tag, asset sizes, publish date, release notes) is fetched from the GitHub Releases API with a 15-minute client cache and automatically falls back to `manifest/apps.json` when offline or rate-limited.

## Localization & Theme
- Bilingual **VI / EN** interface with a sliding switcher stored in `localStorage` (`alpha-bet-lang`).
- Adaptive **System / Light / Dark** theme stored in `localStorage` (`alpha-bet-theme`) with an inline `<head>` bootstrap script to prevent flash of unstyled content (FOUC).

## Static Sub-Apps Notice
`public/app/alpha/` contains the built Flutter Web application and is intentionally kept separate from Alpha-Bet's React bundle. Do not register a root Service Worker covering `/app/alpha/*` to avoid conflicting with Flutter's own `flutter_service_worker.js`.
