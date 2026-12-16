# GaberX Admin

A front-end admin dashboard for GaberX, a demo music subscription product. React, TypeScript and Vite, with a seeded local dataset, hand-written SVG charts and no backend.

**Live demo:** https://ahmedmohamedgaber.github.io/admin-dashboard/

## What this is

A UI project, not a product. There is no server, no API client and no authentication service. Every number on screen comes from a deterministic mock dataset in `src/data/mock.ts`, and anything the user creates or changes is kept in `localStorage`. The point is the surface: tables, filters, forms, charts, drawers, empty and error states, and responsive behaviour, all running on real code rather than static screenshots.

## Demo sign-in

The app opens on a sign-in screen. Any valid email with a password of at least 4 characters works, and `noor@gaberx.app` is pre-filled. The session is stored in `localStorage`, so a reload stays signed in. Sign out from the profile menu in the top bar.

## Pages

Routes are hash based (`#/overview`, `#/analytics`, `#/customers`, `#/orders`, `#/settings`), so the static build works on GitHub Pages without rewrite rules.

**Overview** shows four KPI cards (revenue, sessions, conversion, active listeners) with sparklines and a 7 / 30 / 90 day range switch. Revenue is a line chart, traffic sources and plan mix are donuts, and the page ends with a recent activity feed.

**Analytics** recomputes every chart from the same daily series for the selected range: a revenue or sessions line chart, a bar chart of totals per quarter of the range, a conversion funnel, a channel mix breakdown and a monthly retention cohort table.

**Customers** lists the 96 seeded accounts with search across name, email and ID, a status filter, sorting on name, plan, MRR, listens and joined, and pagination at 8 rows. Clicking a row opens a drawer with the customer's details and their most recent orders.

**Orders** is the one page backed by mutable state. Orders can be created, edited and deleted through a modal form with validation, and deleting asks for confirmation first. The table has search, a status filter, pagination, a loading skeleton, empty states and an error state with retry.

**Settings** is a profile form with per-field validation and inline errors, timezone and currency selects, three notification toggles, an unsaved-changes indicator and a reset button. Saving shows a toast. This page is deliberately in-memory only: a reload returns the defaults.

**Shell.** Fixed sidebar with an active indicator, a top bar with customer search, a notifications panel with an unread count, a profile menu, and a light/dark theme toggle that plays a circular wipe. Under 860px the sidebar becomes a slide-over, a bottom navigation bar appears, the search collapses to an icon and tables scroll horizontally.

## Stack

- React 18 with TypeScript 5 (strict mode)
- Vite 5 for the dev server and build
- framer-motion for layout, page transitions and entrance animation
- DM Sans, self-hosted through `@fontsource-variable/dm-sans`
- No chart library, no icon package, no CSS framework, no runtime network requests

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173/admin-dashboard/`. The `/admin-dashboard/` base path comes from `vite.config.ts` and matches the GitHub Pages project URL.

Other scripts:

```bash
npm run build     # type-check with tsc, then build to docs/
npm run preview   # serve the built output locally
```

## Project structure

```
src/
  main.tsx            React entry point, bundled font and global styles
  App.tsx             shell: sidebar, top bar, search, hash routing, theme wipe
  styles.css          design tokens, light and dark themes, layout, components
  store.tsx           app context: orders, notifications, session, load and error states
  data/mock.ts        seeded mock dataset and derived helpers
  components/
    charts.tsx        Sparkline, LineChart, Donut and Bars, all plain SVG
    motion.tsx        shared easing curve, FadeUp, CountUp
    ui.tsx            Card, Chip, Stat, Segmented, Drawer, Modal, ToastHost, Skeleton, EmptyState, ErrorState
    panels.tsx        notifications panel and profile menu
    SignIn.tsx        demo sign-in screen
  pages/
    Overview.tsx
    Analytics.tsx
    Customers.tsx
    Orders.tsx
    Settings.tsx
docs/                 built site, served by GitHub Pages
```

## Data and persistence

`src/data/mock.ts` builds the dataset once from a seeded pseudo-random number generator, so the numbers are identical on every reload and every build. It holds 96 customers, 140 orders, 120 days of daily revenue and sessions, traffic sources, funnel steps, retention cohorts and an activity feed.

State that survives a reload lives in `localStorage`:

| Key | Contents |
| --- | --- |
| `gaberx-orders-v1` | Orders created, edited or deleted on the Orders page |
| `gaberx-notifs-v1` | Notification read and unread state |
| `gaberx-session-v1` | The signed-in demo session |
| `gaberx-theme` | Light or dark theme |

A corrupt value in `gaberx-orders-v1` or `gaberx-notifs-v1` puts the store into its error state, which the Orders page surfaces with a retry that resets the stored data.

## Deployment

`npm run build` writes a static site to `docs/`, which is committed and served by GitHub Pages from the `main` branch. There is no CI workflow: build and commit `docs/` yourself when the source changes.

## Not included

No tests, no linter configuration, no CI, and no environment variables to set. The project reads no `.env` file and makes no outbound requests.
