# GaberX Admin

A front-end admin dashboard for GaberX, a demo music subscription product: five pages, a seeded dataset, hand-written SVG charts and no backend. React, TypeScript and Vite.

![The GaberX admin dashboard: overview page with KPI cards, a revenue chart and a traffic donut](docs/screenshot.png)

**Live demo:** https://ahmedmohamedgaber.github.io/admin-dashboard/
**Docs:** [architecture](docs/architecture.md) · [setup](docs/setup.md)

## What it is

A UI project, not a product. There is no server, no API client and no authentication service: every figure comes from a deterministic mock dataset, and anything a user changes is kept in `localStorage`. What it demonstrates is the surface of a real admin console, running on real code rather than screenshots: tables with sorting, filtering and pagination, forms with validation, drawers, charts, a command palette, empty and error states, and responsive layouts.

## Features

**Overview** has four KPI cards with sparklines and a 7 / 30 / 90 day range, a revenue line chart that draws itself in and shows a tooltip with an active point on hover, two donuts for traffic sources and plan mix, and a recent activity feed.

**Analytics** recomputes every chart from the same daily series for the selected range: revenue or sessions, bars per quarter of the range, a conversion funnel, a channel mix breakdown and a monthly retention cohort table.

**Customers** lists the 96 seeded accounts with search across name, email and ID, a status filter, sorting on name, plan, MRR, listens and joined, and pagination at 8 rows. Clicking a row opens a drawer with the customer's details, their recent orders and a copy-on-click customer ID.

**Orders** is the one page backed by mutable state. Orders are created, edited and deleted through a validated modal, deletion asks for confirmation, and every change survives a reload. The table has search, a status filter, pagination, and designed loading, empty and error states.

**Settings** is a profile form with per-field validation and inline errors, timezone and currency selects, three notification toggles, an unsaved-changes indicator and a reset. It is deliberately in-memory only: a reload returns the defaults.

**The shell** carries the parts that make it feel like a product rather than a page:

- A command palette on `Cmd`/`Ctrl` + `K` that jumps to any page, searches customers and orders, and runs the main actions. Arrow keys and Enter work throughout.
- A collapsible sidebar that remembers its state, and a slide-over drawer plus bottom navigation under 860px.
- A notifications panel whose timestamps stay current, with read and unread state.
- Light and dark themes, both designed, switched with a circular wipe and remembered between visits.
- Sticky table headers, right-aligned tabular figures, truncated text with the full value on hover, visible focus rings on everything clickable, and skeleton shapes on first load.

## Stack

- React 18 with TypeScript 5, strict mode
- Vite 5 for the dev server and the build
- framer-motion for layout, page transitions and entrance animation
- DM Sans, self-hosted through `@fontsource-variable/dm-sans`
- No chart library, no icon package, no CSS framework, no runtime network requests

## Quick start

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173/admin-dashboard/`. Sign in with any valid email and a password of at least 4 characters; `noor@gaberx.app` is pre-filled.

```bash
npm run build     # type-check with tsc, then build to dist/
npm run preview   # serve the built output locally
```

There are no environment variables to set. The app reads no `.env` file and makes no outbound requests.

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
    CommandPalette.tsx  Cmd/Ctrl+K palette
    motion.tsx        easing and duration tokens, FadeUp, CountUp
    ui.tsx            Card, Chip, Stat, Segmented, Drawer, Modal, ToastHost, skeletons, empty and error states
    panels.tsx        notifications panel and profile menu
    SignIn.tsx        demo sign-in screen
  pages/              Overview, Analytics, Customers, Orders, Settings
docs/                 written documentation
.github/workflows/    the GitHub Pages deploy workflow
```

## Data and persistence

`src/data/mock.ts` builds the dataset once from a seeded pseudo-random generator, so the numbers are identical on every reload and every build: 96 customers, 140 orders, 120 days of revenue and sessions, traffic sources, funnel steps, retention cohorts and an activity feed.

State that survives a reload lives in `localStorage`: `gaberx-orders-v1`, `gaberx-notifs-v1`, `gaberx-session-v1`, `gaberx-theme` and `gaberx-sidebar`. A corrupt orders or notifications value puts the store into its error state, which the Orders page surfaces with a retry that resets the stored data.

## Documentation

- [Architecture](docs/architecture.md): how state, routing and data flow work in this codebase.
- [Setup](docs/setup.md): requirements, scripts, stored state, deployment.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issues and pull requests are welcome; the visual language and the dependency list are settled.

## License

The code is released under the [MIT licence](LICENSE), copyright 2026 Ahmed Mohamed Gaber.

The DM Sans font files bundled by `@fontsource-variable/dm-sans` are not MIT: they are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/).
