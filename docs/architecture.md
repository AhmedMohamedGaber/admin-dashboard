# Architecture

The app is a static single-page build with no backend. Everything it shows comes from three places: a seeded dataset generated at build time, a React context that owns the state a user can change, and per-component state for filters, drawers and forms.

## Data flow at a glance

```
src/data/mock.ts        seeded dataset, generated once at module load
        │
        ├── read directly by Overview, Analytics, Customers
        │
src/store.tsx           AppProvider: orders, notifications, session, load status
        │
        ├── read and mutated by Orders, Settings, the notifications panel, the profile menu
        │
localStorage            gaberx-orders-v1, gaberx-notifs-v1, gaberx-session-v1, gaberx-theme, gaberx-sidebar
```

`src/data/mock.ts` builds its data from a seeded pseudo-random generator (`seeded(42)`), so the 96 customers, 140 orders and 120 days of daily metrics are identical on every reload and every build. Nothing in the app makes a network request at runtime.

`src/store.tsx` is a single React context. On mount it simulates a short load (420 ms) while it reads the three `localStorage` keys, which is why the app renders skeleton shapes before content. A corrupt JSON value throws inside that read and puts the store into its `error` status, which the Orders page surfaces with a retry that clears the stored data. Orders are the only records a user can create, edit or delete; each mutation writes the whole list back to `localStorage` in an effect.

## Routing

Routing is hash based and lives in `src/App.tsx`:

- `NAV` is the single list of routes (`overview`, `analytics`, `customers`, `orders`, `settings`), used by the sidebar, the mobile bottom bar and the command palette.
- `readRoute()` parses `window.location.hash`, falling back to `overview` for anything unrecognised.
- `go(route)` sets state and the hash; a `hashchange` listener keeps the two in sync, so the back button works.
- Page changes render through `AnimatePresence`, so the outgoing page fades out and the incoming one fades in rather than hard-swapping.

Hash routing is deliberate: GitHub Pages serves static files with no rewrite rules, so a path-based router would 404 on refresh.

## Shell and page structure

`Shell` in `App.tsx` owns everything that is not a page: the sidebar (collapsed state persisted in `gaberx-sidebar`), the top bar search, the notifications panel, the profile menu, the theme toggle and its circular wipe, the command palette, and the mobile bottom navigation.

Pages are plain components under `src/pages/`. They receive no store props; they call `useStore()` when they need mutable state (Orders) and import the seeded dataset directly when they do not (Overview, Analytics, Customers). Each page owns its own filter, sort and pagination state with `useState`.

## Shared components

`src/components/ui.tsx` holds the primitives: `Card`, `Chip`, `Stat`, `Segmented`, `Drawer`, `Modal`, `ToastHost` with `useToast`, `Skeleton`, `PageSkeleton`, `EmptyState`, `ErrorState`. `Modal` and `Drawer` close on Escape and on scrim click.

`src/components/charts.tsx` is hand-written SVG: `Sparkline`, `LineChart`, `Donut`, `Bars`. No chart library. `LineChart` rounds its axis to whole steps (`niceScale`), animates the stroke in with a dash offset, and tracks the pointer to show an active point and a tooltip. Series colours come from the `--chart-*` tokens, so charts follow the theme.

`src/components/motion.tsx` holds the shared easing curve and duration set (`EASE`, `DUR`), plus `FadeUp` and `CountUp`. `FadeUp` and `CountUp` check the reduced-motion preference and skip animation when it is set.

`src/components/CommandPalette.tsx` builds one flat list of items from the routes, a few actions, the seeded customers and the live orders, filters it by the query, and drives selection with the arrow keys and Enter.

## Styling

One stylesheet, `src/styles.css`. Design tokens live in `:root` (spacing scale `--sp-1` to `--sp-9`, type scale `--fs-*`, radii, shadows, chart palette) with a `[data-theme='dark']` block overriding the colour tokens. The theme is applied by setting `document.documentElement.dataset.theme`, so switching themes is a token swap, not a re-render of styles.

The file ends with a design-system section that normalises spacing, type, surfaces, tables, controls, charts and states across the app; the rules above it are the original component styles.

## Build

`npm run build` runs `tsc -b` for type-checking and then `vite build`, which writes to `dist/`. `vite.config.ts` sets `base: '/admin-dashboard/'` to match the GitHub Pages project path. The Pages workflow uploads `dist/` as the site artifact.
