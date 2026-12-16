# Pages

The running page list for the admin dashboard. Status is `live` for what ships on main today, `planned` for the next stages. Stage A is in, B to D follow.

Route convention: hash routing, so every page is reachable as `#/<route>`.

## Live

| Page | Route | Stage | What it has |
| --- | --- | --- | --- |
| Overview | `#/overview` | base | KPI cards with sparklines and a 7/30/90 range, revenue chart with hover, traffic and plan donuts, activity feed |
| Analytics | `#/analytics` | base | range and metric switches, line chart, bars, funnel, channel mix, retention cohorts |
| Customers | `#/customers` | base + B | 96 seeded accounts on the shared data table: search, status filter, sortable columns, column visibility, density, CSV export, row selection, pagination; rows open the customer profile |
| Orders | `#/orders` | base + B | create, edit, delete with validation and confirm, search, filter, pagination, loading, empty and error states; rows open the order detail with a printable invoice |
| Settings | `#/settings` | A | five tabs: Account, Security, Billing, Notifications, Connections |
| Notifications | `#/notifications` | A | all / unread / read, mark all read, relative timestamps |
| Activity | `#/activity` | A | timeline with kind chips and a by-type summary |
| Profile | `#/profile` | A | four tabs: Profile, Teams, Projects, Connections |
| Blank page | `#/blank` | A | the shell and tokens with no content, a template for new pages |
| Not found | any unknown hash | A | 404 with routes back into the app |
| Sign in | `#/signin` | A | demo sign-in, validation, language switch |
| Sign up | `#/signup` | A | name, email, password with validation |
| Forgot password | `#/forgot` | A | email capture with a demo confirmation |
| Reset password | `#/reset` | A | new password and confirmation |
| Verify email | `#/verify` | A | six-digit code |

## Planned

| Page | Stage | Notes |
| --- | --- | --- |
| Customer detail | `#/customer/<id>` | B | live | header with plan and status, four stat cards, tabs: overview, orders, billing, notes with notes saved locally |
| Order detail | `#/order/<id>` | B | live | status progress, invoice with subtotal, 5% tax and total, print and email actions, customer and payment cards |
| Order detail and invoice | B | printable invoice layout |
| Products, categories | B | list, detail, category tree |
| Invoices | B | list, preview, edit, add |
| Users and roles | B | list, role matrix, permissions |
| Reports | B | sales, performance, top products |
| Inbox | C | three-pane email |
| Chat | C | conversation list and thread |
| Calendar | C | month, week, day |
| Kanban | C | columns with drag and drop |
| Tickets | C | queue and detail |
| Files | C | grid and list with preview |
| UI kit | C | every component in one page |
| Forms | C | validation, layouts, wizards |
| Charts | C | chart types beyond the current four |
| Tables advanced | B | column visibility, CSV export, row selection |
| 500, maintenance, coming soon | D | system pages |
