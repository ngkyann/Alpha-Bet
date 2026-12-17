# Alpha-Bet

Central hub for discovering, accessing and downloading applications in the Alpha ecosystem.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Routes
- `/` — application directory
- `/verify/:appId` — app confirmation page
- `/app/:appId/` — web app mount point
- `/app/:appId/install` — download page
- `/about` — about page

## App navigation
The directory uses React Router's `useNavigate()` to open `/verify/{appId}`. The verify page uses React Router `Link` to open `/app/{appId}/` or `/app/{appId}/install`.

The `/app/:appId/` page is currently a placeholder. Once a Flutter Web build is published, configure the hosting layer to serve that build under the matching path, preserving Flutter's asset paths and setting the correct base href. The APK and Windows download URLs are placeholders until release artifacts are uploaded.

## Theme
The theme control cycles between System, Light and Dark and stores the selection in localStorage.
