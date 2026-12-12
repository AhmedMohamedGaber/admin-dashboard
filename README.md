# Admin Dashboard

A production-style admin dashboard built with React, Vite and TypeScript. Four working pages, a typed local dataset, hand-rolled SVG charts, and a cream/sage/peach design language with rounded cards and soft shadows.

Live: https://ahmedmohamedgaber.github.io/admin-dashboard/

## Pages

**Overview** - KPI cards with sparklines, a revenue line chart with hover readout, a donut breakdown of plan mix, and a recent activity feed.

**Analytics** - A date-range filter (7 / 30 / 90 days) that recomputes every chart from the underlying daily series: revenue bars, sessions trend, conversion funnel and a cohort retention table.

**Customers** - A sortable, searchable, paginated table with status chips, plan badges and a row detail drawer. Sorting toggles ascending/descending on any column, search filters across name, email and company, and pagination resets when the filter changes.

**Settings** - A form with per-field validation, inline errors, a dirty-state guard, save with a toast confirmation, theme preference and notification toggles. Saved state persists in `localStorage`.

## Interaction

- Fixed sidebar navigation with an active indicator; collapses into a slide-over menu under 860px.
- Top bar search opens a keyboard-navigable result list that links straight to a customer's drawer.
- Dark/light theme toggle, persisted.
- Toasts for save, delete and copy actions.
- No dead buttons: every control changes state or navigates.

## Data

`src/data/mock.ts` holds a typed, deterministic dataset (96 customers, 140 orders, 120 days of daily revenue and sessions, traffic sources, funnel steps, cohorts, activity). It is generated from a seeded PRNG so numbers stay stable between reloads and builds. No network calls, no external API.

## Structure

```
src/
  main.tsx           entry, theme bootstrap
  App.tsx            shell: sidebar, top bar, search, routing
  styles.css         design tokens, light/dark themes, layout, components
  data/mock.ts       typed mock dataset and helpers
  components/
    charts.tsx       Sparkline, LineChart, Donut, Bars (all SVG, no chart library)
    ui.tsx           Card, Chip, Stat, Segmented, Drawer, ToastHost
  pages/
    Overview.tsx
    Analytics.tsx
    Customers.tsx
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

React 18, Vite 5, TypeScript 5. Charts are plain SVG. Icons are inline SVG. Fonts are bundled through npm, no external asset requests at runtime.
