# Setup

## Requirements

- Node.js 18 or newer (the build uses Vite 5 and TypeScript 5)
- npm, which ships with Node

## Install and run

```bash
npm install
npm run dev
```

Vite prints the local URL, normally `http://localhost:5173/admin-dashboard/`. The `/admin-dashboard/` prefix comes from `base` in `vite.config.ts`; opening `http://localhost:5173/` without it will not load the app.

Sign in with any valid email and a password of at least 4 characters. `noor@gaberx.app` is pre-filled.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | `tsc -b` type-check, then a production build into `dist/` |
| `npm run preview` | Serves the built `dist/` output locally |

## Environment variables

None. The app reads no `.env` file and makes no network requests, so there is nothing to configure.

## Stored state

Five keys in `localStorage`. To get a clean demo, clear them:

| Key | Contents |
| --- | --- |
| `gaberx-orders-v1` | Orders created, edited or deleted in the Orders page |
| `gaberx-notifs-v1` | Notification read and unread state |
| `gaberx-session-v1` | The signed-in demo session |
| `gaberx-theme` | Light or dark theme |
| `gaberx-sidebar` | Sidebar expanded or collapsed |

Deleting `gaberx-session-v1` signs you out. Deleting `gaberx-orders-v1` restores the seeded orders.

## Deploying

The site deploys from `main` with the workflow in `.github/workflows/deploy.yml`: it installs with `npm ci`, builds, and publishes `dist/` to GitHub Pages. Pages must be set to deploy from GitHub Actions in the repository settings. Nothing is committed from the build.

## Checks

There is no test suite and no linter. `npm run build` type-checks the whole project with `strict`, `noUnusedLocals` and `noUnusedParameters`, so a type error or an unused import fails the build. Beyond that, check the pages by hand at 1440, 1024 and 390 pixels wide, in both themes.
