# Pages

The running page list for the admin dashboard. Status is `live` for what ships on main today, `planned` for the next stages. Stage A is in, B to D follow.

Route convention: hash routing, so every page is reachable as `#/<route>`.

## Live

| Page | Route | Stage | What it has |
| --- | --- | --- | --- |
| Overview | `#/overview` | base | KPI cards with sparklines and a 7/30/90 range, revenue chart with hover, traffic and plan donuts, activity feed |
| Analytics | `#/analytics` | base | range and metric switches, line chart, bars, funnel, channel mix, retention cohorts |
| Customers | `#/customers` | base + B | 96 seeded accounts on the shared data table: search, status filter, sortable columns, column visibility, density, CSV export, row selection, pagination; rows open the customer profile |
| Products | `#/products` | B | catalogue on the shared data table: search, status filter, low-stock and out-of-stock totals, bulk move to draft |
| Orders | `#/orders` | base + B | create, edit, delete with validation and confirm, search, filter, pagination, loading, empty and error states; rows open the order detail with a printable invoice |
| Users and roles | `#/team` | B | team table with role filter, seats and invite counts, and a role summary card per role |
| Invoices | `#/invoices` | B | 140 invoices derived from orders, collected / awaiting / refunded totals, opens the order and its printable invoice |
| UI kit | `#/uikit` | C | buttons, chips, stat cards, tabs, form fields, table, empty state and loading, built from the shared primitives |
| Settings | `#/settings` | A | five tabs: Account, Security, Billing, Notifications, Connections |
| Notifications | `#/notifications` | A | all / unread / read, mark all read, relative timestamps |
| Activity | `#/activity` | A | timeline with kind chips and a by-type summary |
| Profile | `#/profile` | A | four tabs: Profile, Teams, Projects, Connections |
| Blank page | `#/blank` | A | the shell and tokens with no content, a template for new pages |
| 500 error | `#/error` | D | what broke, what to do next, reload |
| Maintenance | `#/maintenance` | D | short holding page that says data is safe |
| Coming soon | `#/coming-soon` | D | one-field notify form with a real submitted state |
| Not found | any unknown hash | A | 404 with routes back into the app |
| Sign in | `#/signin` | A | demo sign-in, validation, language switch |
| Sign up | `#/signup` | A | name, email, password with validation |
| Forgot password | `#/forgot` | A | email capture with a demo confirmation |
| Reset password | `#/reset` | A | new password and confirmation |
| Verify email | `#/verify` | A | six-digit code |

## Planned

| Page | Stage | Notes |
| --- | --- | --- |
| Product detail | B | images, variants, category tree |
| Reports | B | sales, performance, top products |
| Inbox | C | three-pane email |
| Chat | C | conversation list and thread |
| Calendar | C | month, week, day |
| Kanban | C | columns with drag and drop |
| Tickets | C | queue and detail |
| Files | C | grid and list with preview |
| Forms | C | validation, layouts, wizards |
| Charts | C | chart types beyond the current four |
