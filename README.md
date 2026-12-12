# Admin Dashboard

A production-style admin dashboard built with React, Vite and TypeScript. Four working pages, a typed local dataset, hand-rolled SVG charts, and a cream/sage/peach design language with rounded cards and soft shadows.

Live: https://ahmedmohamedgaber.github.io/admin-dashboard/

## Sign in

The app opens on a local sign-in screen. Any valid email with a 4+ character password works (`noor@lufo.app` is pre-filled). The session is kept in `localStorage`, so a reload stays signed in, and signing out is in the profile menu in the top bar.

## Pages

**Overview** - KPI cards with sparklines, a revenue line chart with hover readout, a donut breakdown of plan mix, and a recent activity feed.

**Analytics** - A date-range filter (7 / 30 / 90 days) that recomputes every chart from the underlying daily series: revenue bars, sessions trend, conversion funnel and a cohort retention table.

**Customers** - A sortable, searchable, paginated table with status chips, plan badges and a row detail drawer. Sorting toggles ascending/descending on any column, search filters across name, email and company, and pagination resets when the filter changes.

**Orders** - A full table of orders with create, edit and delete. Every action mutates the local store, shows a toast, and persists across reloads. Deleting asks for confirmation first. Includes search, status filter, pagination, empty states and a loading skeleton.

**Settings** - A form with per-field validation, inline errors, a dirty-state guard, save with a toast confirmation, theme preference and notification toggles. Saved state persists in `localStorage`.

## Interaction

- Fixed sidebar navigation with an active indicator; collapses into a slide-over menu under 860px.
- Top bar search opens a keyboard-navigable result list that links straight to a customer's drawer.
- Dark/light theme toggle, persisted.
- Toasts for save, delete and copy actions.
- Notifications panel in the top bar with an unread badge and read/unread state.
- Profile menu with account details and sign out.
- On phones (under 860px) the sidebar becomes a slide-over and a bottom navigation bar takes over; the top bar search collapses to an icon; tables scroll horizontally; cards stack to one column.
- No dead buttons: every control changes state or navigates.

## Motion

The entrance follows a measured beat sheet: the shell settles with a slow zoom, KPI cards rise in staggered 70ms steps, numbers count up from their previous value, charts draw themselves (line strokes trace, bars grow from zero, donut arcs sweep, funnel and channel bars fill), and pages cross-fade instead of hard-swapping. The theme toggle plays a circular wipe from the top-right corner into the new theme. Card hover, row hover, button press, drawer slide and toasts are all animated. Everything respects `prefers-reduced-motion`.

## Data

Orders, notifications and the session live in `localStorage` (`lufo-orders-v1`, `lufo-notifs-v1`, `lufo-session-v1`) behind a typed store, so edits survive a reload. `src/data/mock.ts` holds a typed, deterministic dataset (96 customers, 140 orders, 120 days of daily revenue and sessions, traffic sources, funnel steps, cohorts, activity). It is generated from a seeded PRNG so numbers stay stable between reloads and builds. No network calls, no external API.

## Structure

```
src/
  main.tsx           entry, theme bootstrap
  App.tsx            shell: sidebar, top bar, search, routing
  styles.css         design tokens, light/dark themes, layout, components
  data/mock.ts       typed mock dataset and helpers
  store.tsx         typed store: orders, notifications, session, loading/error states
  components/
    charts.tsx       Sparkline, LineChart, Donut, Bars (all SVG, no chart library)
    motion.tsx       shared easing, FadeUp, CountUp
    ui.tsx           Card, Chip, Stat, Segmented, Drawer, Modal, ToastHost, Skeleton, Empty/Error states
    panels.tsx       notifications panel, profile menu
    SignIn.tsx       local sign-in screen
  pages/
    Overview.tsx
    Analytics.tsx
    Customers.tsx
    Orders.tsx
    Settings.tsx
```

Routing is hash based (`#/overview`, `#/analytics`, `#/customers`, `#/settings`) so the build works on GitHub Pages without server rewrites.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Output goes to `docs/`, which is what GitHub Pages serves from the `main` branch.

## Stack

React 18, Vite 5, TypeScript 5, framer-motion. Charts are plain SVG. Icons are inline SVG. Fonts are bundled through npm, no external asset requests at runtime.
