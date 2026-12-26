<div align="center">
  <img src="public/assets/images/alpha-bet-logo-192.png" alt="Alpha-Bet logo" width="96" height="96" />
  <h1>Alpha-Bet</h1>
  <p><strong>Central hub for discovering, launching, and downloading applications in the Alpha ecosystem.</strong></p>
  <p>
    <a href="https://alpha-bet.pages.dev">Live Hub</a>
    ·
    <a href="https://github.com/ngkyann/Alpha-Bet">Repository</a>
    ·
    <a href="LICENSE">MIT License</a>
  </p>
</div>

---

## Overview

**Alpha-Bet** maps every application in the Alpha ecosystem to one of the 24 letters of the Greek alphabet (`Α Alpha` through `Ω Omega`). It serves both as a live web launcher and a unified download directory backed directly by GitHub Releases.

## Registered Applications

| Letter | App | Platforms | Repository |
| --- | --- | --- | --- |
| `Α` (01) | **Alpha** | Web (`/app/alpha/`), Android (`.apk` + ABI variants), Windows (`.msi`) | [ngkyann/Alpha](https://github.com/ngkyann/Alpha) |
| `Θ` (08) | **Theta** | Android only (`.apk`) | [ngkyann/Theta](https://github.com/ngkyann/Theta) |

All remaining Greek alphabet slots (`Β`–`Ω`) are reserved for upcoming ecosystem tools.

## Key Features

- **Unified Directory (`Grid` & `Orbit`)**: Switch smoothly between the responsive card grid and a continuously rotating planetary Orbit view — click any orbiting letter to zoom into its dedicated page.
- **Command Palette & Keyboard Shortcuts**: Press `Ctrl+K` for quick commands, `Ctrl+/` to view the full shortcut keymap, `Ctrl+G` for Grid view, `Ctrl+O` for Orbit view, `Ctrl+,` for Settings, and `/` to search.
- **GitHub Releases Integration**: Fetches the latest tag, publish date, download count, exact asset sizes, and collapsible release notes with a 15-minute client cache and offline fallback to `manifest/apps.json`.
- **Direct Cross-Platform Downloads**: Standardized action bars (`Open` / `Download` / `Info`, expanding `Download` when no web version exists), one-click URL copy, and QR codes on desktop for scanning Android APKs directly.
- **Bilingual (`VI / EN`) & Adaptive Theme**: Sliding language switcher, `System / Light / Dark` mode with FOUC prevention, and 4 logo-inspired accent palettes (`Indigo`, `Sunset Gold`, `Cyan`, `Violet`).
- **Mobile & PWA Ready**: Optimized down to `320px`, swipe-to-dismiss Quick Sheet, optional haptic feedback on Android, and PWA home-screen shortcuts (`Open Alpha Web`, `Download Alpha APK`, `Download Theta APK`).

## Routes

- `/` — Application directory (`Grid` / `Orbit`), search (`/`), URL-synced filters (`?q=&filter=`), and recently opened shortcuts
- `/verify/:appId` — Dedicated application info page with runtime checks, release notes, and share link
- `/app/:appId/` — Mounted web app route (`public/app/alpha/` serves the live Flutter Web build)
- `/app/:appId/install` — Download center for GitHub Release artifacts (`.apk`, `.msi`)
- `/about` — Project overview, GitHub repository link, plus inline `README` and `LICENSE` viewer

## Configuration

All active apps, repositories, web availability, and GitHub Release asset URLs are centralized in [`manifest/apps.json`](manifest/apps.json) (an optional `webTag` field is managed automatically by `sync-releases.mjs` to avoid re-downloading mismatched web bundles).

```json
{
  "alpha": {
    "name": "Alpha",
    "version": "1.2.0",
    "repository": "https://github.com/ngkyann/Alpha",
    "web": true,
    "downloads": {
      "android": "https://github.com/ngkyann/Alpha/releases/download/v1.2.0/app-arm64-v8a-release.apk",
      "windows": "https://github.com/ngkyann/Alpha/releases/download/v1.2.0/alpha-windows-v1.2.0.msi"
    }
  },
  "theta": {
    "name": "Theta",
    "version": "1.0.0",
    "repository": "https://github.com/ngkyann/Theta",
    "web": false,
    "downloads": {
      "android": "https://github.com/ngkyann/Theta/releases/download/Version_1.0.0/Theta.apk",
      "windows": false
    }
  }
}
```

## Development

Requires **Node.js 20.19+ / 22.12+** and **npm**.

```bash
npm install
npm run dev           # Start local Vite dev server
npm run lint          # Run ESLint
npm run test          # Run Vitest unit tests
npm run sync:releases # Sync latest GitHub Releases and web bundles
npm run sync:check    # Dry-run check for newer upstream releases
npm run build         # Type-check with tsc -b and build production dist/
npm run preview       # Preview dist/ locally
```

## Static Sub-Apps Notice

`public/app/alpha/` holds the compiled Flutter Web build and stays separate from the React hub. Do not register a root Service Worker covering `/app/alpha/*` so it does not conflict with Flutter's own `flutter_service_worker.js`. A lightweight, draggable Shadow DOM return button (`public/alpha-bet-return.js`) is injected automatically by Alpha-Bet (`sync-releases.mjs`) into hosted web sub-apps so users can return to `/` without modifying the upstream app repository.

## License

Licensed under the [MIT License](LICENSE) — © 2026 [ngkyann](https://github.com/ngkyann/Alpha-Bet).
