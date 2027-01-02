<div align="center">
  <img src="public/assets/images/alpha-bet-logo-192.png" alt="Alpha-Bet logo" width="96" height="96" />
  <h1>Alpha-Bet</h1>
  <p><strong>Central hub for discovering, launching, and downloading applications in the Alpha ecosystem (v1.0.5).</strong></p>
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

**Alpha-Bet** maps applications in the Alpha ecosystem to the 24 letters of the Greek alphabet (`Α Alpha` through `Ω Omega`). It serves simultaneously as a live web launcher for mounted builds and a unified download directory backed directly by GitHub Releases.

The hub's own release version is tracked in [`Version`](Version) (currently **`v1.0.5`**) and mirrored in [`package.json`](package.json). It is rendered in the footer, the **About** page, and the **Settings** dialog.

## Registered Applications

<!-- apps-table:start -->
| Order | Letter | App | Version | Platforms | Repository |
| --- | --- | --- | --- | --- | --- |
| `01` | `Α` | **Alpha** | `2.0.0` | Web (`/app/alpha/`), Android (`.apk`), Windows (`.msi`) | [ngkyann/Alpha](https://github.com/ngkyann/Alpha) |
| `08` | `Θ` | **Theta** | `1.1.2` | Android (`.apk`) | [ngkyann/Theta](https://github.com/ngkyann/Theta) |
<!-- apps-table:end -->

All remaining slots (`Β`–`Ω`) are reserved for upcoming ecosystem applications.

## Architecture & Directory Structure

```text
Alpha-Bet/
├── .github/workflows/       # CI checks (ci.yml) & daily release sync (sync-releases.yml)
├── manifest/apps.json       # Canonical registry of active apps, versions, and download URLs
├── public/
│   ├── _headers             # Security and Cache-Control headers for Cloudflare Pages
│   ├── _redirects           # SPA fallback rule
│   ├── alpha-bet-return.js  # Draggable Shadow DOM return pill injected into web sub-apps
│   ├── app/alpha/           # Compiled Flutter Web build served statically at /app/alpha/
│   ├── assets/images/       # Logo assets (PNG/WebP, apple-touch-icon)
│   ├── manifest.webmanifest # PWA manifest and home-screen shortcuts
│   ├── robots.txt           # Crawler rules
│   └── sitemap.xml          # Static sitemap
├── scripts/
│   ├── sync-releases.mjs      # Release fetcher, web bundle extractor, and HTML injector
│   └── sync-releases.test.mjs # Unit tests for sync helpers
├── src/
│   ├── components/
│   │   ├── alphabet/        # Grid, Orbit, Item, and Search/Filter controls
│   │   ├── app/             # ActionBar, FavoriteButton, Header, QuickSheet, Status, PlatformCard, QR, ReleaseNotes, ShareAction, Sidebar
│   │   ├── layout/          # Header, Footer, PageContainer, ScrollToTop
│   │   └── ui/              # Settings, CommandPalette, Shortcuts, Starfield, PlanetBackdrop, Markdown, Toast
│   ├── data/                # Greek alphabet slots, trivia entries, and site metadata
│   ├── hooks/               # Live probes (useLiveWebMap), GitHub releases, modal dialog, favorites, recent, preferences
│   ├── i18n/                # Language, Preferences, Overlay contexts, and VI/EN translations
│   ├── pages/               # Eagerly bundled pages (Home, Favorites, About kept mounted; Install, Verify, WebApp, NotFound)
│   ├── services/            # Registry, GitHub API cache, favorites, shortcuts, haptics, recent, scroll lock, search, share
│   ├── styles/              # Modular CSS layers (typography, variables, themes, globals, features, extras, planets, responsive)
│   └── types/               # TypeScript interfaces for app and manifest models
├── Version                  # Single source of truth for Alpha-Bet web version
├── eslint.config.js         # ESLint rules for TS/TSX, sync scripts, and return widget
├── vite.config.ts           # Vite + React plugin configuration
└── package.json             # Dependencies and npm scripts
```

## Key Features

- **Dual Directory Views (`Grid` & `Orbit`)**: Toggle between a responsive keyboard-navigable card grid and a continuous-rotation Orbit map with drag inertia, center warp hold (pointer or `Enter`/`Space`), and portal zoom transitions. Orbit scopes counter-rotation CSS variables per layer, pauses when the tab is hidden, tracks `pointerId` for multi-touch safety, and disables drag under reduced motion.
- **GitHub Releases Integration**: Fetches the latest release tag, publish date, installer download counts (excluding `web*.zip`), asset sizes, SHA-256 digests (for primary and split Android ABI variants), and collapsible release notes with request timeouts, a 15-minute `localStorage` cache, stale-cache fallback on rate limits/offline errors, and fallback to `manifest/apps.json`. Releases sync daily at `00:00 UTC` (notices in the UI remind users updates may be delayed by up to 1 day or differ from upstream).
- **Standardized Cross-Platform Actions**: Consistent `Open` / `Download` / `Info` bar across cards, Quick Sheet, and info pages (`Download` expands automatically when no web build exists). Includes URL copy, desktop QR codes for Android APKs, and mobile OS native sharing via a shared `ShareActionButton`.
- **Bilingual (`VI / EN`) & Adaptive Theme**: Full English/Vietnamese parity (verified by unit tests), localized app descriptions that are not overwritten by English sub-app `manifest.json` files when viewing in Vietnamese, `System / Light / Dark` mode with inline FOUC prevention, 7 celestial planet accents (`Neptune`, `Sun`, `Mercury`, `Mars`, `Jupiter`, `Saturn`, `Venus`) paired with an atmospheric hidden planet backdrop (crack/shatter & zoom-in transition, calm fade under reduced motion), animated meteor shower starfield, and an unlockable 5-tap logo `Aurora` mode.
- **Favorites & Custom Toggle Shortcut**: Star/bookmark active apps or upcoming letter slots across cards, Quick Sheet, info pages, and Command Palette; browse them in a dedicated `/favorites` tab with a live count pill and a customizable toggle shortcut (`Ctrl+B` by default, editable inside **Settings**). Both Favorites and Recently Opened sync across open tabs via `storage` events.
- **Effects & Preferences**: Unified **Settings** dialog (`Ctrl+,`) controlling language, theme, accent, default view, favorites shortcut recorder, parallax Starfield background, 3D card tilt (with cached bounds), reduced motion (including pausing Aurora hue animation), optional Android haptics, cache clearing, and reset defaults.
- **Performance & Accessibility**: All pages eagerly bundled into a single fast chunk (zero route-load spinners), primary tabs (`Directory`, `Favorites`, `About`) and `Grid`/`Orbit` views kept pre-rendered in memory for instant switching via `RouteActiveContext` (`aria-hidden` + `inert` when inactive), incremental `useLiveWebMap` probing (transient network errors are not permanently cached), separated `OverlayContext` from `PreferencesContext`, shared `useModalDialog` hook (reference-counted scroll lock, resilient `Tab` focus trap, `Esc` dismissal), OS-aware shortcut labels (`Cmd`/`Option` on Apple, `Ctrl`/`Alt` elsewhere), per-page meta/OG descriptions with `noindex, nofollow` on missing/unavailable states, live `aria-live` toasts, route-aware `ErrorBoundary`, and mobile layouts down to `320px`.
- **PWA Ready**: Web app manifest with `any` and `maskable` icon entries (192px & 512px), home-screen shortcuts (`Open Alpha Web`, `Download Alpha APK`, `Download Theta APK`), and safe 1-tap install prompt handling when offered by the browser.

## Routes

| Route | Component | Purpose |
| --- | --- | --- |
| `/` | `HomePage` | Directory (`Grid` / `Orbit`), debounced search (`?q=&filter=`), recent shortcuts, and spotlight cards |
| `/favorites` | `FavoritesPage` | Dedicated favorites view showing bookmarked active apps, upcoming letter slots, and clear-all action |
| `/verify/:appId` | `VerifyPage` | Application overview, web runtime probe, release notes, trivia (upcoming slots), and share link |
| `/app/:appId/install` | `InstallPage` | Download center for `.apk` (with split ABI chips), `.msi`, SHA-256 copy, and desktop QR code |
| `/app/:appId/` | Static / `WebAppPage` | Serves mounted web build (e.g. `public/app/alpha/`) or displays pending/unavailable status |
| `/about` | `AboutPage` | Hub metadata (`v1.0.5`), repository link, and inline `README` / `LICENSE` viewer |
| `*` | `NotFoundPage` | Localized 404 fallback |

## Keyboard Shortcuts

| Shortcut | Action | Scope |
| --- | --- | --- |
| `Ctrl+B` / `Cmd+B` *(customizable)* | Toggle between **Directory** (`/`) and **Favorites** (`/favorites`) | Global (outside inputs) |
| `Ctrl+K` / `Cmd+K` | Open or toggle **Command Palette** | Global |
| `Ctrl+/` / `Cmd+/` | Open or toggle **Shortcut Keymap** | Global |
| `Ctrl+,` / `Cmd+,` | Open or toggle **Settings** | Global |
| `Ctrl+G` / `Cmd+G` | Close modals, navigate to `/`, switch to **Grid** view | Global (outside inputs) |
| `Ctrl+O` / `Cmd+O` | Close modals, navigate to `/`, switch to **Orbit** view | Global (outside inputs) |
| `/` | Focus inline directory search | `/` (outside inputs/modals) |
| `↑` `↓` `←` `→` `Home` `End` | Navigate directory grid letters | Directory Grid |
| `Esc` | Close active modal or clear/blur search | Global / Search |

## Configuration

Active applications, repositories, web flags, and GitHub Release asset URLs are centralized in [`manifest/apps.json`](manifest/apps.json):

<!-- apps-manifest:start -->
```json
{
  "alpha": {
    "name": "Alpha",
    "version": "2.0.0",
    "repository": "https://github.com/ngkyann/Alpha",
    "web": true,
    "downloads": {
      "android": "https://github.com/ngkyann/Alpha/releases/download/v2.0.0/alpha-android-arm64-v8a.apk",
      "windows": "https://github.com/ngkyann/Alpha/releases/download/v2.0.0/alpha-windows-x86_64.msi"
    },
    "webTag": "v2.0.0"
  },
  "theta": {
    "name": "Theta",
    "version": "1.1.2",
    "repository": "https://github.com/ngkyann/Theta",
    "web": false,
    "downloads": {
      "android": "https://github.com/ngkyann/Theta/releases/download/Version_1.1.2/Timepamine.apk",
      "windows": false
    }
  }
}
```
<!-- apps-manifest:end -->

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | Display name of the application |
| `version` | `string` | Semver version fallback when GitHub API is unreachable |
| `repository` | `string?` | Upstream GitHub repository URL (`https://github.com/<owner>/<repo>`) |
| `web` | `boolean?` | Whether a web bundle is served under `/app/<appId>/` |
| `webTag` | `string?` | Last synced upstream release tag (managed automatically by `sync-releases.mjs` to avoid re-downloading mismatched `version.json` zips) |
| `description` | `string?` | Optional custom description |
| `downloads.android` | `string \| boolean?` | Direct `.apk` URL or `false` if unsupported |
| `downloads.windows` | `string \| boolean?` | Direct `.msi` / `.exe` / `.zip` URL or `false` if unsupported |

## Release Automation & Hosted Sub-Apps

- **Workflows & Scheduled Sync**: Both [`.github/workflows/ci.yml`](.github/workflows/ci.yml) and [`.github/workflows/sync-releases.yml`](.github/workflows/sync-releases.yml) use `actions/checkout@v7`, `actions/setup-node@v7`, `concurrency` guards, and explicit `timeout-minutes` (`10` / `15`). `sync-releases.yml` runs daily at 00:00 UTC (`0 0 * * *`, 07:00 GMT+7), supports manual `workflow_dispatch` with optional `app` and `force` inputs passed safely via environment variables, and runs `lint`, `tsc -b`, `test`, and `build` before committing changes.
- **Sync Script Behavior**: [`scripts/sync-releases.mjs`](scripts/sync-releases.mjs) fetches each app's latest GitHub Release with request timeouts (`15s` API / `120s` download), streams web ZIP archives directly to disk (`Readable.fromWeb` + `pipeline`), selects the preferred Android APK (universal or `arm64-v8a`) and Windows installer (`.msi`, `.exe`, or `.zip`), extracts any web bundle atomically into `public/app/<appId>/`, warns when a new release omits an Android, Windows, or web ZIP asset, only sends `Authorization` tokens to `api.github.com`, and automatically refreshes the app table and manifest snapshot in `README.md`.
- **Automatic HTML Injection**: During sync, `sync-releases.mjs` ensures both `<base href="/app/<appId>/">` and `<script src="/alpha-bet-return.js" defer></script>` are present in `index.html`.
- **Virtual Return Button**: [`public/alpha-bet-return.js`](public/alpha-bet-return.js) mounts a draggable **Shadow DOM** pill inside hosted web sub-apps so users can return to `/` without modifying upstream app code. It adapts live to `alpha-bet-theme`, `alpha-bet-accent`, `alpha-bet-motion` (`prefers-reduced-motion`), OS color scheme changes, and `alpha-bet-lang`; validates saved coordinates with `Number.isFinite`; and tracks `pointerId` with pointer capture for safe dragging.
- **Service Worker Isolation**: Do not register a root Service Worker covering `/app/alpha/*` so it does not conflict with Flutter's own `flutter_service_worker.js`.

## Adding a New Application

1. Pick an unused Greek letter ID from [`src/data/alphabet.ts`](src/data/alphabet.ts) (e.g., `beta`).
2. Add the app entry (`name`, `version`, `repository`, `web`, `downloads`) to [`manifest/apps.json`](manifest/apps.json).
3. If `web` is `true`, run `npm run sync:releases -- --app <id>` (or place the compiled build in `public/app/<id>/`).
4. Run `npm run lint`, `npm run test`, and `npm run build` to verify everything passes.

## Development & Scripts

Requires **Node.js 20.19+ / 22.12+** and **npm**.

| Command | Description |
| --- | --- |
| `npm install` | Install dependencies from `package-lock.json` |
| `npm run dev` | Start the local Vite development server |
| `npm run lint` | Run ESLint across `src/`, `scripts/**/*.mjs`, and `public/alpha-bet-return.js` |
| `npm run test` | Run Vitest unit tests (`appRegistry`, `githubReleases`, `favorites`, `recentApps`, `shortcutUtils`, `searchUtils`, `i18n`, cache resilience, `sync-releases`) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run sync:releases` | Download and apply the latest GitHub Releases and web bundles |
| `npm run sync:check` | Dry-run check reporting whether newer upstream releases exist |
| `npm run build` | Type-check (`tsc -b`) and produce the production bundle in `dist/` |
| `npm run preview` | Preview the built `dist/` output locally |

## Hosting & Security Headers

Configured for Cloudflare Pages via [`public/_headers`](public/_headers) and [`public/_redirects`](public/_redirects):

- **Security headers** on `/*`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and restricted `Permissions-Policy`.
- **Hashed bundles** (`/assets/*.js`, `/assets/*.css`): cached for 1 year with `immutable`.
- **Unhashed images** (`/assets/images/*`): cached for 7 days with `stale-while-revalidate=86400` (no rule overlap with `/assets/*.js` or `/assets/*.css`).
- **Mutable entry points** (`/`, `/index.html`, `/manifest.webmanifest`, `/alpha-bet-return.js`, `/app/*/version.json`, `/app/*/manifest.json`): served with `Cache-Control: no-cache`.

## License

Licensed under the [MIT License](LICENSE) — © 2026 [ngkyann](https://github.com/ngkyann/Alpha-Bet).
