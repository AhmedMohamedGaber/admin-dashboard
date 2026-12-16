# GaberX Admin

[![Deploy to GitHub Pages](https://github.com/AhmedMohamedGaber/admin-dashboard/actions/workflows/deploy.yml/badge.svg)](https://github.com/AhmedMohamedGaber/admin-dashboard/actions/workflows/deploy.yml)
[![MIT licence](https://img.shields.io/badge/licence-MIT-2f7d4f.svg)](LICENSE)
[![React 18](https://img.shields.io/badge/React-18-1f6f8b.svg)](package.json)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-2f6f9f.svg)](package.json)
[![Vite 5](https://img.shields.io/badge/Vite-5-5b4bb7.svg)](package.json)

A front-end admin dashboard for GaberX, a demo music subscription product: nineteen routes, a seeded dataset, hand-written SVG charts and no backend. React, TypeScript and Vite.

![GaberX Admin in use: counting KPI figures, the command palette, table filtering and the theme switch](docs/demo.gif)

**Live demo:** https://ahmedmohamedgaber.github.io/admin-dashboard/

**Documentation:** [architecture](docs/architecture.md) · [setup](docs/setup.md)

---

## What it is

A UI project, not a product. There is no server, no API client and no authentication service: every figure comes from a deterministic mock dataset, and anything a user changes is kept in `localStorage`. What it demonstrates is the surface of a real admin console, running on real code rather than screenshots.

| | |
| --- | --- |
| ![Overview in light theme](docs/screenshots/light-overview.png) | ![Overview in dark theme](docs/screenshots/dark-overview.png) |
| Overview, light: KPI cards, revenue chart, traffic donut | Overview, dark: the same layout, its own palette |
| ![Customers table](docs/screenshots/customers.png) | ![Orders table](docs/screenshots/orders.png) |
| Customers: search, status filter, sortable columns, drawer | Orders: create, edit, delete, with confirmation |
| ![Command palette](docs/screenshots/command-palette.png) | ![Phone layout](docs/screenshots/phone-390.png) |
| Command palette on `Cmd`/`Ctrl` + `K` | Phone layout at 390px: tables stack into rows |

---

## Features

**Overview** opens with one story card: the headline figure for the selected range, a delta against the previous range, four numbers that explain it, a full-bleed gradient chart that draws itself in once on load with a hover crosshair and tooltip, and a sentence computed from the data. Under it sit four KPI cards that count up on load with sparklines and a 7 / 30 / 90 day range, a revenue chart, two donuts for traffic sources and plan mix, and a recent activity feed. Cards stagger in on a single easing curve and hold still under `prefers-reduced-motion`.

**Analytics** recomputes every chart from the same daily series for the selected range: revenue or sessions, bars per quarter of the range, a conversion funnel, a channel mix breakdown and a monthly retention cohort table.

**Customers** lists the 96 seeded accounts on the shared data table: search across name, email, plan and ID, a status filter, sorting on every column, a column-visibility menu, comfortable or compact rows, CSV export of whatever is filtered, row selection with a bulk action, and pagination at 8 rows. A row opens the customer profile: four stat cards and tabs for overview, orders, billing and notes, where notes save to local storage per customer.

**Products** is the catalogue on the same table, with live, low-stock and out-of-stock totals and a bulk move to draft.

**Invoices** derives 140 invoices from the order data so the figures agree with the order detail to the cent, totals collected, awaiting payment and refunded, and opens the order and its printable invoice.

**Users and roles** lists the team with a role filter, seat and invite counts, and a card per role saying what that role can do.

**The customer and order detail pages** are real routes (`#/customer/<id>`, `#/order/<id>`): a customer profile with four tabs, and an order with a three-step progress bar and an invoice that prints on its own, without the app chrome.

**The auth set** covers sign in, sign up, forgot password, reset password and verify email, each with its own validation, and the sign-in screen gates the workspace.

**The UI kit** page puts every control in one place, built from the same primitives the app uses, and links the 500, maintenance and coming-soon pages that are kept out of the sidebar.

**Orders** is the one page backed by mutable state. Orders are created, edited and deleted through a validated modal, deletion asks for confirmation, and every change survives a reload.

**Settings** is a profile form with per-field validation and inline errors, timezone and currency selects, three notification toggles, an unsaved-changes indicator and a reset. It is deliberately in-memory only.

**The shell** carries the parts that make it feel like a product: a command palette on `Cmd`/`Ctrl` + `K`, a collapsible sidebar that remembers its state, a notifications panel whose timestamps stay current, light and dark themes switched with a circular wipe, sticky table headers, visible focus rings, and skeletons shaped like the content on first load. Every animation respects `prefers-reduced-motion`.

---

## Stack

- React 18 with TypeScript 5, strict mode
- Vite 5 for the dev server and the build
- framer-motion for layout, page transitions and entrance animation
- DM Sans, self-hosted through `@fontsource-variable/dm-sans`
- No chart library, no icon package, no CSS framework, no runtime network requests

---

## How it fits together

```mermaid
flowchart LR
  mock["src/data/mock.ts<br/>seeded dataset<br/>96 customers · 140 orders"] --> pages
  store["src/store.tsx<br/>orders · notifications · session"] --> pages
  store --> ls[("localStorage<br/>gaberx-*")]
  pages["src/pages/*<br/>Overview · Analytics · Customers · Orders<br/>Invoices · Products · Team · Settings"] --> ui["src/components/*<br/>charts · ui primitives · command palette"]
  ui --> css["src/styles.css<br/>tokens · light and dark themes"]
  app["src/App.tsx<br/>shell · hash routing"] --> pages
  app --> ui
```

`src/data/mock.ts` builds its data from a seeded generator, so the numbers are identical on every reload and every build. `src/store.tsx` owns everything a user can change and writes it to `localStorage`. Pages read from one or the other and hold their own filter state. [Architecture](docs/architecture.md) has the detail.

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
    DataTable.tsx     sorting, column visibility, density, CSV export, row selection, pagination
    Breadcrumbs.tsx   trail under the top bar
    panels.tsx        notifications panel and profile menu
  pages/              Overview, Analytics, Customers, CustomerDetail, Orders, OrderDetail,
                      Invoices, Products, Team, Settings, Notifications, Activity, Profile,
                      UiKit, Blank, NotFound, SystemPages, auth/AuthScreen
docs/                 written documentation, screenshots and the demo recording
.github/workflows/    the GitHub Pages deploy workflow
```

---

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

---

## Data and persistence

State that survives a reload lives in `localStorage`: `gaberx-orders-v1`, `gaberx-notifs-v1`, `gaberx-session-v1`, `gaberx-theme` and `gaberx-sidebar`. A corrupt orders or notifications value puts the store into its error state, which the Orders page surfaces with a retry that resets the stored data. [Setup](docs/setup.md) lists the keys and how to clear them.

---

## Documentation

- [Architecture](docs/architecture.md): how state, routing and data flow work in this codebase.
- [Setup](docs/setup.md): requirements, scripts, stored state, deployment.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issues and pull requests are welcome; the visual language and the dependency list are settled.

---

## Licence

The code is released under the [MIT licence](LICENSE), copyright 2026 Ahmed Mohamed Gaber.

The DM Sans font files bundled by `@fontsource-variable/dm-sans` are not MIT: they are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/).
