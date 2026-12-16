![GaberX Admin: an open-source admin dashboard built with React, TypeScript and Vite](docs/img/banner.svg)

[![Live demo](https://img.shields.io/badge/live_demo-online-e8734a?style=flat-square)](https://ahmedmohamedgaber.github.io/admin-dashboard/)
[![React 18](https://img.shields.io/badge/React-18-1f6f8b?style=flat-square&logo=react&logoColor=white)](package.json)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-2f6f9f?style=flat-square&logo=typescript&logoColor=white)](package.json)
[![Vite 5](https://img.shields.io/badge/Vite-5-5b4bb7?style=flat-square&logo=vite&logoColor=white)](package.json)
[![MIT licence](https://img.shields.io/badge/licence-MIT-2f7d4f?style=flat-square)](LICENSE)
[![Deploy to GitHub Pages](https://github.com/AhmedMohamedGaber/admin-dashboard/actions/workflows/deploy.yml/badge.svg)](https://github.com/AhmedMohamedGaber/admin-dashboard/actions/workflows/deploy.yml)

**[Open the live demo →](https://ahmedmohamedgaber.github.io/admin-dashboard/)** &nbsp;·&nbsp; sign in with any email and a password of four characters or more.

A front-end admin dashboard for GaberX, a demo online store: Nineteen routes, a seeded dataset, hand-written SVG charts, light and dark themes, and no backend: React 18, TypeScript 5 and Vite 5.

---

## Screenshots

![Overview: a revenue story card, four KPI cards, a revenue chart and two donuts](docs/img/overview.svg)
*Overview: one story card for the selected range, four KPI cards that count up, a revenue chart and two donuts.*

![Analytics: conversion goal, revenue over time, revenue by period and retention](docs/img/analytics.svg)
*Analytics: every chart recomputed from the same daily series, with a funnel, channel mix and a retention cohort table.*

![Customers: a searchable, sortable table with status chips, plan, MRR and pagination](docs/img/customers.svg)
*Customers: search, filter, sort, column visibility, CSV export, row selection and a profile drawer.*

![Overview in dark theme](docs/img/overview-dark.svg)
*Dark theme: the same layout on its own palette, switched with a circular wipe.*

---

## Features

- **Overview** with a headline figure, a delta against the previous range, four numbers that explain it, a gradient chart that draws itself in once, a hover crosshair, and a sentence computed from the data.
- **Analytics** that recompute revenue or sessions, bars per quarter, a conversion funnel, channel mix and a monthly retention cohort table for the selected range.
- **Customers**, 96 seeded accounts on a shared data table: search, status filter, sort on every column, column visibility, comfortable or compact rows, CSV export, bulk selection and pagination.
- **Orders** with create, edit and delete through a validated modal, confirmation before deleting, and changes that survive a reload.
- **Invoices** derived from the order data, so totals agree with order detail to the cent.
- **Products**, **Users and roles**, **Settings** and a **UI kit** page built from the same primitives the app uses.
- **Customer and order detail pages** as real routes, including an invoice that prints on its own without the app chrome.
- **The shell**: a command palette on `Cmd`/`Ctrl` + `K`, a collapsible sidebar that remembers its state, a notifications panel, light and dark themes, sticky table headers, visible focus rings and skeletons shaped like the content.
- **Accessibility and motion**: every animation respects `prefers-reduced-motion`, and the sign-in screen gates the workspace.

## Stack

- React 18 with TypeScript 5 in strict mode
- Vite 5 for the dev server and the build
- framer-motion for layout, page transitions and entrance animation
- DM Sans, self-hosted through `@fontsource-variable/dm-sans`
- Charts drawn as plain SVG, and CSS built on design tokens
- No chart library, no icon package, no CSS framework, no runtime network requests

## Quick start

Requires Node.js 18 or newer.

```bash
git clone https://github.com/AhmedMohamedGaber/admin-dashboard.git
cd admin-dashboard
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173/admin-dashboard/`. Sign in with any valid email and a password of at least four characters; `noor@gaberx.app` is pre-filled.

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
  components/         charts, command palette, data table, ui primitives, panels
  pages/              Overview, Analytics, Customers, Orders, Invoices, Products,
                      Team, Settings, Profile, Activity, UiKit, auth, system pages
docs/                 architecture, setup, pages, screenshots
.github/workflows/    the GitHub Pages deploy workflow
```

`src/data/mock.ts` builds its data from a seeded generator, so the numbers are identical on every reload and every build. `src/store.tsx` owns everything a user can change and writes it to `localStorage`.

## Data and persistence

State that survives a reload lives in `localStorage`: `gaberx-orders-v1`, `gaberx-notifs-v1`, `gaberx-session-v1`, `gaberx-theme` and `gaberx-sidebar`. A corrupt orders or notifications value puts the store into its error state, which the Orders page surfaces with a retry that resets the stored data.

## Documentation

- [Architecture](docs/architecture.md): how state, routing and data flow work in this codebase.
- [Setup](docs/setup.md): requirements, scripts, stored state, deployment.
- [Pages](docs/pages.md): every route and what it demonstrates.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issues and pull requests are welcome; the visual language and the dependency list are settled.

## Support

If this repository saved you time, a coffee is welcome.

[![Donate with PayPal](https://img.shields.io/badge/PayPal-Donate-00457C?style=for-the-badge&logo=paypal&logoColor=white)](https://www.paypal.com/paypalme/elhmzay91gmailcom)
[![Donate with Binance](https://img.shields.io/badge/Binance-Donate-FCD535?style=for-the-badge&logo=binance&logoColor=white)](https://app.binance.com/uni-qr/NH4Wo8vU)

## Licence

The code is released under the [MIT licence](LICENSE), copyright 2026 Ahmed Mohamed Gaber.

The DM Sans font files bundled by `@fontsource-variable/dm-sans` are not MIT: they are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/).
