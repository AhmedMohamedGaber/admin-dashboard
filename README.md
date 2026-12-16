![GaberX Admin: an open-source admin dashboard built with React, TypeScript and Vite](docs/img/banner.svg)

[![Live demo](https://img.shields.io/badge/live_demo-online-e8734a?style=flat-square)](https://ahmedmohamedgaber.github.io/admin-dashboard/)
[![React 18](https://img.shields.io/badge/React-18-1f6f8b?style=flat-square&logo=react&logoColor=white)](package.json)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-2f6f9f?style=flat-square&logo=typescript&logoColor=white)](package.json)
[![Vite 5](https://img.shields.io/badge/Vite-5-5b4bb7?style=flat-square&logo=vite&logoColor=white)](package.json)
[![MIT licence](https://img.shields.io/badge/licence-MIT-2f7d4f?style=flat-square)](LICENSE)
[![Deploy to GitHub Pages](https://github.com/AhmedMohamedGaber/admin-dashboard/actions/workflows/deploy.yml/badge.svg)](https://github.com/AhmedMohamedGaber/admin-dashboard/actions/workflows/deploy.yml)

**[Open the live demo →](https://ahmedmohamedgaber.github.io/admin-dashboard/)**  ·  sign in with any email and a password of four characters or more. Creating an account works too: the verify step takes any six digits and the workspace signs you in as the person you named, because the account lives in your browser.

A front-end admin dashboard for GaberX, a demo online store: Twenty-seven routes, a seeded dataset, hand-written SVG charts, light and dark themes, and no backend: React 18, TypeScript 5 and Vite 5.

---

## Screenshots

Every route, captured from the deployed app at 1100px wide.

| | |
| --- | --- |
| [![Overview](docs/img/gallery/overview.jpg)](docs/img/gallery/overview.jpg) | [![Analytics](docs/img/gallery/analytics.jpg)](docs/img/gallery/analytics.jpg) |
| **Overview**: Story card, four KPI cards, a revenue chart and two donuts | **Analytics**: Funnel, channel mix and a monthly retention cohort table |
| [![Customers](docs/img/gallery/customers.jpg)](docs/img/gallery/customers.jpg) | [![Customer profile](docs/img/gallery/customer-detail.jpg)](docs/img/gallery/customer-detail.jpg) |
| **Customers**: Search, filters, sorting, column visibility and pagination | **Customer profile**: Four stat cards and tabs for orders, billing and notes |
| [![Orders](docs/img/gallery/orders.jpg)](docs/img/gallery/orders.jpg) | [![Order detail](docs/img/gallery/order-detail.jpg)](docs/img/gallery/order-detail.jpg) |
| **Orders**: Create, edit and delete through a validated modal | **Order detail**: A three-step progress bar and a printable invoice |
| [![Invoices](docs/img/gallery/invoices.jpg)](docs/img/gallery/invoices.jpg) | [![Products](docs/img/gallery/products.jpg)](docs/img/gallery/products.jpg) |
| **Invoices**: 140 invoices derived from the order data, to the cent | **Products**: Catalogue with live, low-stock and out-of-stock totals |
| [![Users and roles](docs/img/gallery/team.jpg)](docs/img/gallery/team.jpg) | [![Settings](docs/img/gallery/settings.jpg)](docs/img/gallery/settings.jpg) |
| **Users and roles**: The team, a role filter and a card per role | **Settings**: Five sub-pages, from a validated profile to a password the sign-in honours |
| [![Notifications](docs/img/gallery/notifications.jpg)](docs/img/gallery/notifications.jpg) | [![Activity](docs/img/gallery/activity.jpg)](docs/img/gallery/activity.jpg) |
| **Notifications**: A grouped notification centre with read state | **Activity**: The activity feed |
| [![Profile](docs/img/gallery/profile.jpg)](docs/img/gallery/profile.jpg) | [![UI kit](docs/img/gallery/uikit.jpg)](docs/img/gallery/uikit.jpg) |
| **Profile**: Your profile | **UI kit**: Every control in one place, built from the same primitives |
| [![500](docs/img/gallery/error.jpg)](docs/img/gallery/error.jpg) | [![Maintenance](docs/img/gallery/maintenance.jpg)](docs/img/gallery/maintenance.jpg) |
| **500**: The error page | **Maintenance**: The maintenance page |
| [![Coming soon](docs/img/gallery/coming-soon.jpg)](docs/img/gallery/coming-soon.jpg) | [![404](docs/img/gallery/notfound.jpg)](docs/img/gallery/notfound.jpg) |
| **Coming soon**: The coming-soon page | **404**: The not found page |
| [![Sign in](docs/img/gallery/signin.jpg)](docs/img/gallery/signin.jpg) | |
| **Sign in**: Any email and a four-character password, with a real sign-up, verify and reset behind it | |

### On a phone

| | |
| --- | --- |
| [![Overview](docs/img/gallery/m-overview.jpg)](docs/img/gallery/m-overview.jpg) | [![Customers](docs/img/gallery/m-customers.jpg)](docs/img/gallery/m-customers.jpg) |
| **Overview**: The same overview at 420px | **Customers**: Tables stack into rows |
| [![Orders](docs/img/gallery/m-orders.jpg)](docs/img/gallery/m-orders.jpg) | [![Settings](docs/img/gallery/m-settings.jpg)](docs/img/gallery/m-settings.jpg) |
| **Orders**: Orders on a phone | **Settings**: A form on a phone |

## Demo

![A pass through the dashboard in dark mode: sign-in, Overview, Analytics and Orders](docs/demo-dark.gif)

## How it works

Every page is a hash route. `src/App.tsx` parses the hash, picks the route and renders it inside one shell, so the sidebar, the top bar and the theme never remount.

```mermaid
flowchart LR
 A[location.hash] --> B{parseHash}
 B -->|known route| C[Shell]
 B -->|unknown| D[Not found]
 C --> E[Sidebar and top bar]
 C --> F[Page component]
 F --> G[Data table, charts, forms]
```

State that a user can change lives in `src/store.tsx`, seeded from `src/data/mock.ts`. Pages read from the store and write through it; the store persists to `localStorage` and every page re-renders from the same source.

```mermaid
flowchart TD
 M[src/data/mock.ts seeded dataset] --> S[src/store.tsx React context]
 S --> P[Pages]
 P -->|user action| S
 S -->|write| L[(localStorage gaberx-orders-v1 gaberx-notifs-v1 gaberx-session-v1)]
 L -->|read on boot| S
```

## Routes

Twenty-seven routes, all client-side. There is no server and no router package: the hash is the router.

| Route | Page | What it shows |
| --- | --- | --- |
| `#overview` | Overview | Story card, four numbers, revenue chart, two donuts and a sentence computed from the data |
| `#analytics` | Analytics | Revenue or sessions, bars per quarter, funnel, channel mix and a retention cohort table |
| `#calendar` | Calendar | Month and week views over the store's orders plus a seeded agenda |
| `#kanban` | Board | Five columns, drag a card between them, saved to this browser through the store |
| `#inbox` | Inbox | Folders, search, unread and star state that persist, and a reading pane |
| `#chat` | Chat | Thread list, message bubbles and a composer that saves what you send |
| `#files` | Files | Folders, breadcrumb, grid and list views, a details panel and a folder you can create |
| `#billing` | Billing | Plans, a seat stepper, annual pricing, auto-pay and invoices you can download |
| `#reports` | Reports | Range filters, four metrics, a daily revenue chart, plan split and CSV export, all computed from the orders |
| `#roles` | Roles and permissions | Five roles, a grant matrix you can toggle, a locked owner role and a role you can create |
| `#pricing` | Pricing and plans | Three plans with a monthly or annual switch, a comparison table, and a switch that changes the plan Billing sees |
| `#customers` | Customers | 96 seeded accounts: search, filter, sort, column visibility, CSV export and pagination |
| `#customers/:id` | Customer profile | One account with four stat cards, its orders and its activity |
| `#orders` | Orders | Create, edit and delete through a validated modal, with changes that survive a reload |
| `#orders/:id` | Order detail | A three-step progress bar and the order lines |
| `#invoices` | Invoices | 140 invoices derived from the order data, to the cent |
| `#products` | Products | Catalogue with live, low and out-of-stock states |
| `#team` | Users and roles | The team, a role filter and a card per role |
| `#uikit` | UI kit | Every control in one place, built from the same primitives the app uses |
| `#settings` | Settings | Five sub-pages on their own hashes: account, security, billing, notifications, connections |
| `#settings/account` | Settings · Account | Profile and regional settings, validated per field and saved in the store |
| `#settings/security` | Settings · Security | A password the sign-in screen honours and a device list that can be revoked |
| `#settings/billing` | Settings · Billing | Plan, seats and next invoice read from the shared catalogue and the billing slice |
| `#settings/notifications` | Settings · Notifications | The same three channel switches the notification centre reads |
| `#settings/connections` | Settings · Connections | Connect and disconnect an app, with what stops when you do |
| `#notifications` | Notifications | Grouped by day, filterable by kind and read state, with per-row read, unread and dismiss and channel preferences |
| `#activity` | Activity | The activity feed |
| `#profile` | Profile | Your profile |
| `#error` | 500 error | The error page |
| `#maintenance` | Maintenance | The maintenance page |
| `#coming-soon` | Coming soon | The coming-soon page |
| anything else | 404 | The not found page |

## Features

| Area | What you get |
| --- | --- |
| Overview | A headline figure, a delta against the previous range, four numbers that explain it, a gradient chart that draws itself in once, a hover crosshair, and a sentence computed from the data |
| Analytics | Revenue or sessions recomputed for the selected range, bars per quarter, a conversion funnel, channel mix and a monthly retention cohort table |
| Customers | 96 seeded accounts on one data table: search, status filter, sort on every column, column visibility, comfortable or compact rows, CSV export, bulk selection and pagination |
| Orders | Create, edit and delete through a validated modal, confirmation before deleting, and changes that survive a reload |
| Invoices | Derived from the order data, so totals agree with order detail to the cent |
| Catalogue and team | Products, Users and roles, Settings and a UI kit page built from the same primitives the app uses |
| Detail pages | Customer and order detail as real routes, including an invoice that prints on its own without the app chrome |
| Shell | A command palette on `Cmd`/`Ctrl` + `K`, a collapsible sidebar that remembers its state, a notifications panel, light and dark themes, sticky table headers, visible focus rings and skeletons shaped like the content |
| Accessibility and motion | Every animation respects `prefers-reduced-motion`, and the sign-in screen gates the workspace |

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
npm run build # type-check with tsc, then build to dist/
npm run preview # serve the built output locally
```

There are no environment variables to set. The app reads no `.env` file and makes no outbound requests.

## Project structure

```
src/
 main.tsx React entry point, bundled font and global styles
 App.tsx shell: sidebar, top bar, search, hash routing, theme wipe
 styles.css design tokens, light and dark themes, layout, components
 store.tsx app context: orders, notifications, session, load and error states
 data/mock.ts seeded mock dataset and derived helpers
 components/ charts, command palette, data table, ui primitives, panels
 pages/ Overview, Analytics, Customers, Orders, Invoices, Products,
 Team, Settings, Profile, Activity, UiKit, auth, system pages
docs/ architecture, setup, pages, screenshots
.github/workflows/ the GitHub Pages deploy workflow
```

`src/data/mock.ts` builds its data from a seeded generator, so the numbers are identical on every reload and every build. `src/store.tsx` owns everything a user can change and writes it to `localStorage`.

## Data and persistence

State that survives a reload lives in `localStorage`: `gaberx-orders-v2`, `gaberx-notifs-v1`, `gaberx-notif-prefs-v1`, `gaberx-settings-v1`, `gaberx-session-v1`, `gaberx-theme` and `gaberx-sidebar`. A corrupt orders or notifications value puts the store into its error state, which the Orders page surfaces with a retry that resets the stored data. The order book is seeded with 140 orders from a fixed seed, so Orders, Invoices and the best-seller tiles all read the same set at a volume where the pagination and the status filters do visible work.

## Documentation

- [Architecture](docs/architecture.md): how state, routing and data flow work in this codebase.
- [Setup](docs/setup.md): requirements, scripts, stored state, deployment.
- [Pages](docs/pages.md): every route and what it demonstrates.

## Roadmap

Not built yet. Nothing below is claimed as a feature.

- [ ] Server-side data: the app ships a seeded dataset today, so a real API would replace `src/data/mock.ts` without touching the pages.
- [ ] A test suite: the build type-checks, but there are no unit or end-to-end tests yet.
- [ ] Saved views on the data tables, so a filter and a column set can be stored and shared.
- [ ] Localisation: the interface is English only. The dictionary, the `dir`/`lang` plumbing and the stored preference are already in place, and the language switch stays off until the right-to-left pass lands, so nothing on screen offers a language it cannot deliver.
- [ ] A dark chart palette tuned per chart rather than derived from the tokens.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issues and pull requests are welcome; the visual language and the dependency list are settled.

## Support

If this repository saved you time, a coffee is welcome.

[![Donate with PayPal](https://img.shields.io/badge/PayPal-Donate-00457C?style=for-the-badge&logo=paypal&logoColor=white)](https://www.paypal.com/paypalme/elhmzay91gmailcom)
[![Donate with Binance](https://img.shields.io/badge/Binance-Donate-FCD535?style=for-the-badge&logo=binance&logoColor=white)](https://app.binance.com/uni-qr/NH4Wo8vU)

## Licence

The code is released under the [MIT licence](LICENSE), copyright 2026 Ahmed Mohamed Gaber.

The DM Sans font files bundled by `@fontsource-variable/dm-sans` are not MIT: they are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/).
