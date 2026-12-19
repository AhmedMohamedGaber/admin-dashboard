# Arabic / RTL work — state of the tree

Clone: `/downloads/repo`, branch `main` at `92f90cf` (never committed over yet).
Build: `npx tsc -b` clean, `npm run build` ok. Nothing pushed.

## Done

- `src/i18n.tsx` rewritten: module-level language (so any file can call `t()` without a
  hook), `t`, `tp` (placeholders), `num`, `fmtDay`, `fmtDayMonth`, `fmtMonthYear`,
  `fmtWeekdayShort/Long`, `fmtWeekdayDayLong`, `fmtTime`, `fmtTime12`, `money`,
  `moneyCompact`, `isRTL`. Provider persists `gaberx-lang`, sets `<html lang dir>`, and
  the switch reloads so seeded data and module-level label tables come back in the new
  language. `src/lib/money.ts` re-exports from i18n.
- `src/i18n-ar.ts`: ~660 entries, keyed by the English source string. Unknown strings
  fall through, so names/ids/products stay as they are.
- Language switch in the topbar (`lang-switch` button, shows ع / EN). Not yet on the
  auth screen.
- Noto Sans Arabic variable added (`@fontsource-variable/noto-sans-arabic`), applied to
  Arabic body/headings/buttons/figures.
- `src/styles.css`: physical properties converted to logical (text-align, margin/padding/
  border inline, inset-inline for popover, badge, drawer, search panel, bar tooltip);
  old hand-written RTL block replaced by a small section (drawer slide, chart mirror,
  direction icons, bidi isolation for ids).
- Charts: `chart-svg` class on spark/line/donut/gauge/bars, mirrored in RTL with labels
  flipped back; line-chart hover mapping accounts for RTL.
- Translated pages: Overview, Orders, Customers, Invoices, Products, plus shared pieces
  (access.ts denied sentence, status chips, role/plan values in those pages).
- Screenshot harness: `scripts/shots.cjs` (puppeteer-core + /usr/bin/google-chrome),
  serve `dist` under `/tmp/serve/admin-dashboard` on :4173 because vite base is
  `/admin-dashboard/`. `BASE=... ONLY=overview,orders OUT=/downloads/shots node scripts/shots.cjs`.

## Verified at 02:42, 2026-12-20

- `npx tsc -b` clean, `npm run build` clean.
- Language switch end to end: loaded in English, clicked the topbar switch, page reloaded with
  `dir=rtl`, `lang=ar`, `gaberx-lang=ar` persisted, and the page title, nav and subtitle all
  render Arabic.
- Phone width (390px) in Arabic: all 21 routes report no horizontal overflow.
- Reports at phone width now fits (it was 651px wide in both languages; the daily bar row was
  the cause and it now scrolls inside its own row).
- Seeded mail, chat and notifications now follow the switch: the three stores are dropped on a
  language change and reseed in the new language.

## Remaining

1. Pages still mostly English: Analytics, Reports, Calendar, Billing, Roles, Team, Inbox,
   Chat, Files, Notifications, Activity, Profile, UI kit, Settings, auth screens,
   CommandPalette, DataTable chrome, SystemPages, panels.
2. Role names in the topbar switcher (`roles.map(r => r.name)`) need `t(r.name)`.
3. Visual pass: Arabic desktop 1440 + phone 390, light and dark, every page; check
   overflow, wrapping, mirrored dropdowns/modals, chart axes.
4. Push: no credential (checked: no ~/.ssh, gh not logged in, no token, no helper).
   Plan per main: branch + PR through the GitHub web UI in the cloud browser (upload
   changed folders), else `git format-patch`/`git diff 92f90cf` handed to main.
   Never commit to main.

## Gotchas hit already (avoid repeating)

- `sed`/`grep` with escaped double quotes inside a bash command breaks the runner; use
  the `write` tool for scripts and run them, and avoid `"` in bash commands.
- Files that use a local variable named `t` (panels.relativeTime, Chat thread map,
  UiKit TONES map) shadow the translator — rename the local.
- Type unions like `'a' | 'b'` must not be wrapped in `t()`; data arrays (PLANS,
  seed orders, TONES) keep raw strings and are translated at render.
- Regex passes can eat `||` into `|`; grep for `|'` after any bulk pass.
- Arabic-Indic digits were tried and looked broken at display sizes with the demo data;
  numbers now use Latin digits with Arabic month names and separators.

## Push attempt, 2026-12-20 02:35 (failed)

- No git credential on either box: no ~/.ssh, `gh auth status` says not logged in, no token in
  env, no credential helper. GitHub tools are read-only (get-repo, list-issues, search-code,
  create-issue).
- Cloud browser config-h is signed in as AhmedMohamedGaber and the repo pages load.
- Tried the web upload page (/upload/main) with `file-attachment` + a synthetic DataTransfer
  drop, the same shape the previous agent used on 2026-12-18:
  `input.files = dt.files` takes (length 1) but GitHub's handler resets it to 0 and the
  manifest stays empty, and dispatching dragenter/dragover/drop on `file-attachment` does
  nothing visible. `--script-file` is capped at 262144 bytes, so large files need batching
  anyway (package-lock.json alone is 300KB).
- Not attempted further, per main's instruction not to improvise a third route.
- Fallback that works: `git format-patch 92f90cf --stdout > arabic-rtl.patch` from this
  branch (commits a086978, 2329e8f, 54e543d, plus the UI kit and reports commits).
