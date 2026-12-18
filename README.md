![GaberX Admin: the app icon and the dashboard overview page](docs/banner.png)

**[Live demo: https://ahmedmohamedgaber.github.io/admin-dashboard/](https://ahmedmohamedgaber.github.io/admin-dashboard/)**

[![React 18](https://img.shields.io/badge/React-18-1f6f8b?style=flat-square&logo=react&logoColor=white)](package.json)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-2f6f9f?style=flat-square&logo=typescript&logoColor=white)](package.json)
[![Vite 5](https://img.shields.io/badge/Vite-5-5b4bb7?style=flat-square&logo=vite&logoColor=white)](package.json)
[![Tailwind 4](https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](package.json)
[![MIT licence](https://img.shields.io/badge/licence-MIT-2f7d4f?style=flat-square)](LICENSE)
[![Deploy to GitHub Pages](https://github.com/AhmedMohamedGaber/admin-dashboard/actions/workflows/deploy.yml/badge.svg)](https://github.com/AhmedMohamedGaber/admin-dashboard/actions/workflows/deploy.yml)

An admin dashboard for GaberX, a demo online store: twenty-seven top-level routes plus five settings sub-routes, a seeded dataset, hand-written SVG charts, light and dark themes, and no backend. It is built with React 18.3, TypeScript 5.6 in strict mode, Vite 5.4, Tailwind CSS 4 for utility layout over a design-token stylesheet, and Framer Motion 15 for the page transitions and the theme wipe. Every dependency in that sentence is taken from `package.json` in this repository, not from memory.

Everything runs in the browser. There is no server, no database and no network request after the page loads, and the state that a visitor changes is kept in `localStorage`.

## Price

> **Placeholder, waiting on Ahmed.** The price and the purchase link belong here. Nothing is invented in this file: there is no price, no checkout link and no Gumroad URL. Replace this block when both are decided.

## What is real, and what is mocked

This is the section most templates leave out. Here it is in full, so you know what you are buying.

| Area | What it actually does |
| --- | --- |
| Sign in, sign up, verify, reset, change password | **Real, in this browser.** The account, the password hash, the session and the "keep me signed in" choice live in `localStorage` or `sessionStorage`, and the sign-in screen checks the password you set. No auth server is involved, and the screens say so. |
| Orders | **Real, in this browser.** Create, edit and delete an order, filter by status, search, paginate. Stored under `gaberx-orders-v2`, so a change survives a reload. |
| Invoices | **Real data, read-only screen.** Invoices are the same order book, not a second copy: filter by status, search, paginate, and open the order behind any invoice. Renaming a product changes the invoices that sold it. |
| Products | **Real, in this browser.** Create, edit and delete a product. The stock cards and the best-seller ranking are computed from the orders, so adding a product moves both. |
| Notifications | **Real, in this browser.** Mark one read or unread, mark all read, dismiss one, and set a preference per kind. |
| Settings | **Real, in this browser.** The profile, workspace and security tabs save to storage and survive a reload; a signed-in device can be revoked. |
| Board | **Real, in this browser.** Drag a card to another column and add a card. |
| Inbox | **Real, in this browser.** Folders, search, open a message, mark it read, star it, and compose. Sending files the mail under Sent with the time you sent it, and it survives a reload. Nothing leaves the browser. |
| Chat | **Real, in this browser.** Send a message into a thread. Nothing is delivered anywhere. |
| Files | **Real, in this browser.** Create a folder, delete a file, search, switch grid and list. Upload is shown disabled, with a line saying why: the demo has no storage behind it, so a file would have nowhere to go. |
| Permissions | **Real, in this browser.** The role you are signed in as decides which pages open and which actions run. One guard checks every route, and the store refuses a write the role has no permission for, so a link in the address bar and a disabled button end in the same place. The sidebar, the phone tab bar and the command palette are built from the same check, so a role is never offered a page it cannot open. Switch the role from the topbar or in Settings to try it; edit what each role may do on the Permissions page. |
| Users and roles | **Real, in this browser.** Inviting a person adds them to the list as pending, and the seats and invites-pending figures follow. Add a role and toggle its permissions. No invitation email is sent; the invite lives in this browser. |
| Calendar | **Real, in this browser.** Payments and deliveries are computed from the orders. An event you add is stored under `gaberx-events-v1` and survives a reload. |
| Customers, reports | **Seeded, or derived from the orders.** The customer list comes from `src/data/mock.ts`; report totals are computed from the orders and Export CSV downloads the rows in view. The actions on the customers screen (tag, email, change plan) show a toast and change nothing. |
| Payments and cards | **Mocked.** There is no card field and no provider. Billing and Pricing describe plans and compute totals; nothing is ever charged. |
| Email | **Mocked.** "Email invoice" shows a toast. No mail leaves the browser, and the auth screens state that plainly rather than pretending. |
| Stripe, Slack, Zapier | **Mocked.** The Connections page stores a connected or disconnected flag. No third-party API is called. |
| Analytics and cohorts | **Seeded.** Deterministic numbers from `src/data/mock.ts`, generated from a fixed seed, so they are identical on every reload and every build. They are not measured from anything. |
| Backend, database, tests | **Absent.** No server, no database, and no test suite yet. The build type-checks with `tsc`. |

## Screenshots

Every image is committed in this repository under `docs/img/gallery`, so it renders here on GitHub rather than linking somewhere else.

| | |
| --- | --- |
| [![Overview](docs/img/gallery/overview.jpg?v=2)](docs/img/gallery/overview.jpg?v=2) | [![Orders](docs/img/gallery/orders.jpg?v=2)](docs/img/gallery/orders.jpg?v=2) |
| **Overview**: A headline figure, four numbers that explain it, a revenue chart and two donuts | **Orders**: 140 orders, best sellers ranked from the same book, filters and pagination |
| [![Invoices](docs/img/gallery/invoices.jpg?v=2)](docs/img/gallery/invoices.jpg?v=2) | [![Products](docs/img/gallery/products.jpg?v=2)](docs/img/gallery/products.jpg?v=2) |
| **Invoices**: The same 140 orders, billed to the cent | **Products**: The catalogue the orders reference, with stock cards that add up |

| | |
| --- | --- |
| [![Orders in dark mode](docs/img/gallery/orders-dark.jpg?v=2)](docs/img/gallery/orders-dark.jpg?v=2) | [![Analytics](docs/img/gallery/analytics.jpg)](docs/img/gallery/analytics.jpg) |
| **Dark mode**: The same Orders page with the theme switch, which is real and remembered | **Analytics**: Funnel, channel mix and a monthly retention cohort table |

More routes, all committed under the same folder:

| | |
| --- | --- |
| [![Customers](docs/img/gallery/customers.jpg)](docs/img/gallery/customers.jpg) | [![Customer profile](docs/img/gallery/customer-detail.jpg)](docs/img/gallery/customer-detail.jpg) |
| **Customers**: Search, filters, sorting, column visibility and pagination | **Customer profile**: Four stat cards and tabs for orders, billing and notes |
| [![Order detail](docs/img/gallery/order-detail.jpg)](docs/img/gallery/order-detail.jpg) | [![Settings](docs/img/gallery/settings.jpg)](docs/img/gallery/settings.jpg) |
| **Order detail**: A three-step progress bar and a printable invoice | **Settings**: Five sub-pages, from a validated profile to a password the sign-in honours |
| [![Notifications](docs/img/gallery/notifications.jpg)](docs/img/gallery/notifications.jpg) | [![Users and roles](docs/img/gallery/team.jpg)](docs/img/gallery/team.jpg) |
| **Notifications**: A grouped notification centre with read state | **Users and roles**: The team, a role filter and a card per role |
| [![Sign in](docs/img/gallery/signin.jpg)](docs/img/gallery/signin.jpg) | [![UI kit](docs/img/gallery/uikit.jpg)](docs/img/gallery/uikit.jpg) |
| **Sign in**: Any email and a four-character password, with a real sign-up, verify and reset behind it | **UI kit**: Every control in one place, built from the same primitives |

### On a phone

| | |
| --- | --- |
| [![Overview](docs/img/gallery/m-overview.jpg)](docs/img/gallery/m-overview.jpg) | [![Customers](docs/img/gallery/m-customers.jpg)](docs/img/gallery/m-customers.jpg) |
| **Overview**: The same overview at 420px | **Customers**: Tables stack into rows |
| [![Orders](docs/img/gallery/m-orders.jpg)](docs/img/gallery/m-orders.jpg) | [![Settings](docs/img/gallery/m-settings.jpg)](docs/img/gallery/m-settings.jpg) |
| **Orders**: Orders on a phone | **Settings**: A form on a phone |

## Demo

![A pass through the dashboard in dark mode: sign-in, Overview, Analytics and Orders](docs/demo-dark.gif)

## Run it locally

Three commands, from a clone:

```bash
npm install
npm run dev
open http://localhost:5173/admin-dashboard/   # or just click the URL Vite prints
```

Requires Node.js 18 or newer. `npm run build` type-checks with `tsc` and builds to `dist/`, and `npm run preview` serves that build. There are no environment variables, no `.env` file and no outbound requests.

## Signing in, and getting back to a clean slate

- **Sign in:** any email address and a password of four characters or more. `noor@gaberx.app` is pre-filled.
- **Create an account:** the sign-up form stores the name, email and a hash of your password in this browser, and the verify step accepts any six digits because no email is sent. You land in the workspace as the person you named.
- **Change the password:** Settings, Security. The sign-in screen then asks for it, and a "Use the demo password again" link appears under the form in case you forget it.
- **Reset the data:** everything lives in `localStorage`. Open the browser console and run `localStorage.clear()`, then reload; or delete the `gaberx-*` keys under Application, Local Storage. The Orders page also offers a retry that resets the order and notification data when a stored value is corrupt.

Stored keys: `gaberx-orders-v2`, `gaberx-products-v1`, `gaberx-notifs-v1`, `gaberx-notif-prefs-v1`, `gaberx-settings-v1`, `gaberx-session-v1`, `gaberx-theme`, `gaberx-sidebar`, `gaberx-lang`.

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
 S -->|write| L[(localStorage gaberx-orders-v2 gaberx-products-v1 gaberx-settings-v1 gaberx-session-v1)]
 L -->|read on boot| S
```

Money is formatted by one function, `src/lib/money.ts`, imported by every page, so a total cannot print in two shapes in the same product.

## Routes

Twenty-seven top-level routes plus the five settings sub-routes, all client-side. There is no server and no router package: the hash is the router.

| Route | Page | What it shows |
| --- | --- | --- |
| `#/overview` | Overview | Story card, four numbers, revenue chart, two donuts and a sentence computed from the data |
| `#/analytics` | Analytics | Revenue or sessions, bars per quarter, funnel, channel mix and a retention cohort table |
| `#/calendar` | Calendar | Month and week views over the store's orders plus a seeded agenda |
| `#/kanban` | Board | Five columns, drag a card between them, saved to this browser through the store |
| `#/inbox` | Inbox | Folders, search, unread and star state that persist, and a reading pane |
| `#/chat` | Chat | Thread list, message bubbles and a composer that saves what you send |
| `#/files` | Files | Folders, breadcrumb, grid and list views, a details panel and a folder you can create |
| `#/billing` | Billing | Plans, a seat stepper, annual pricing, auto-pay and invoices you can download |
| `#/reports` | Reports | Range filters, four metrics, a daily revenue chart, plan split and CSV export, all computed from the orders |
| `#/roles` | Roles and permissions | Five roles, a grant matrix you can toggle, a locked owner role and a role you can create |
| `#/pricing` | Pricing and plans | Three plans with a monthly or annual switch, a comparison table, and a switch that changes the plan Billing sees |
| `#/customers` | Customers | 96 seeded accounts: search, filter, sort, column visibility, CSV export and pagination |
| `#/customers/:id` | Customer profile | One account with four stat cards, its orders and its activity |
| `#/orders` | Orders | Create, edit and delete through a validated modal, with changes that survive a reload |
| `#/orders/:id` | Order detail | A progress bar that keeps a refunded order's payment, the product sold, and the invoice |
| `#/invoices` | Invoices | The same order book, billed, with collected, awaiting and refunded totals |
| `#/products` | Products | The catalogue orders reference: create, edit, delete, and stock cards that partition it |
| `#/team` | Users and roles | The team, a role filter and a card per role |
| `#/uikit` | UI kit | Every control in one place, built from the same primitives the app uses |
| `#/settings` | Settings | Five sub-pages on their own hashes: account, security, billing, notifications, connections |
| `#/settings/account` | Settings · Account | Profile and regional settings, validated per field and saved in the store |
| `#/settings/security` | Settings · Security | A password the sign-in screen honours and a device list that can be revoked |
| `#/settings/billing` | Settings · Billing | Plan, seats and next invoice read from the shared catalogue and the billing slice |
| `#/settings/notifications` | Settings · Notifications | The same three channel switches the notification centre reads |
| `#/settings/connections` | Settings · Connections | Connect and disconnect an app, with what stops when you do |
| `#/notifications` | Notifications | Grouped by day, filterable by kind and read state, with per-row read, unread and dismiss |
| `#/activity` | Activity | The activity feed |
| `#/profile` | Profile | Your profile |
| `#/error` | 500 error | The error page |
| `#/maintenance` | Maintenance | The maintenance page |
| `#/coming-soon` | Coming soon | The coming-soon page |
| anything else | 404 | The not found page |

## Features

| Area | What you get |
| --- | --- |
| Overview | A headline figure, a delta against the previous range, four numbers that explain it, a gradient chart that draws itself in once, a hover crosshair, and a sentence computed from the data |
| Analytics | Revenue or sessions recomputed for the selected range, bars per quarter, a conversion funnel, channel mix and a monthly retention cohort table |
| Customers | 96 seeded accounts on one data table: search, status filter, sort on every column, column visibility, comfortable or compact rows, CSV export, bulk selection and pagination |
| Orders and invoices | One order book of 140 orders. Create, edit and delete through a validated modal; invoices are derived from the same orders, so the two pages cannot disagree |
| Catalogue | Products read and write the store, orders reference a product by id, and renaming a product renames it on every order and invoice that sold it |
| Auth | Sign in, sign up, verify, reset and change password, with a show and hide control, a strength meter and a "keep me signed in" choice that decides which storage holds the session |
| Settings | Five sub-pages, from a validated profile to a password the sign-in screen checks and a device list you can revoke |
| Notifications | A grouped centre with read, unread, dismiss, mark all read, kind filters and channel preferences shared with Settings |
| Shell | A command palette on `Cmd`/`Ctrl` + `K`, a collapsible sidebar that remembers its state, a notifications panel, light and dark themes, sticky table headers, visible focus rings and skeletons shaped like the content |
| Accessibility and motion | Every animation respects `prefers-reduced-motion`, and the sign-in screen gates the workspace |

## Stack

- React 18.3 with TypeScript 5.6 in strict mode
- Vite 5.4 for the dev server and the build
- Tailwind CSS 4 for utility layout, over a design-token stylesheet in `src/styles.css`
- Framer Motion 15 for layout, page transitions and the theme wipe
- DM Sans, self-hosted through `@fontsource-variable/dm-sans`
- Charts drawn as plain SVG
- No chart library, no icon package, no state library, no runtime network requests

## Project structure

```
src/
 main.tsx React entry point, bundled font and global styles
 App.tsx shell: sidebar, top bar, search, hash routing, theme wipe
 styles.css design tokens, light and dark themes, layout, components
 store.tsx app context: orders, products, notifications, settings, session
 lib/money.ts the one currency formatter
 data/mock.ts seeded mock dataset and derived helpers
 components/ charts, command palette, data table, ui primitives, panels
 pages/ Overview, Analytics, Customers, Orders, Invoices, Products,
 Team, Settings, Profile, Activity, UiKit, auth, system pages
public/ the GaberX app icon (favicon, apple touch icon) and the social card
docs/ architecture, setup, pages, screenshots
scripts/brand.mjs renders the README banner and the social card from the icon
.github/workflows/ the GitHub Pages deploy workflow
```

`src/data/mock.ts` builds its data from a seeded generator, so the numbers are identical on every reload and every build. `src/store.tsx` owns everything a user can change and writes it to `localStorage`.

## Data and persistence

State that survives a reload lives in `localStorage`: `gaberx-orders-v2`, `gaberx-products-v1`, `gaberx-notifs-v1`, `gaberx-notif-prefs-v1`, `gaberx-settings-v1`, `gaberx-session-v1`, `gaberx-theme` and `gaberx-sidebar`. A corrupt orders or notifications value puts the store into its error state, which the Orders page surfaces with a retry that resets the stored data. The order book is seeded with 140 orders from a fixed seed, so Orders, Invoices and the best-seller tiles all read the same set at a volume where the pagination and the status filters do visible work.

## Documentation

- [Architecture](docs/architecture.md): how state, routing and data flow work in this codebase.
- [Setup](docs/setup.md): requirements, scripts, stored state, deployment.
- [Pages](docs/pages.md): every route and what it demonstrates.

## Brand

The app icon is `public/gaberx-icon.svg`, with a PNG at `public/gaberx-icon.png` for the apple touch icon. It is a deep green ground (`#0E2A22`), a cream `G` (`#F2E8D5`) and a terracotta block (`#C4623C`); those three are the tokens `--ink`, `--cream` and `--accent` in `src/styles.css`. The README banner and the social card are rendered from that icon by `node scripts/brand.mjs` against a running preview build, so they never carry a hand-drawn mark.

## Roadmap

Not built yet. Nothing below is claimed as a feature.

- [ ] Arabic and right-to-left: the dictionary, the `dir`/`lang` plumbing and the stored preference are in place, and the language switch is off until the pass that routes the nav names, search placeholder, page titles, table headers, empty states and auth card through the dictionary and handles bidi properly for numbers, currency, dates, charts, table alignment and the drawer. Nothing on screen offers a language it cannot deliver until then.
- [ ] Server-side data: a real API would replace `src/data/mock.ts` without touching the pages.
- [ ] A test suite: the build type-checks, but there are no unit or end-to-end tests yet.
- [ ] Saved views on the data tables, so a filter and a column set can be stored and shared.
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
