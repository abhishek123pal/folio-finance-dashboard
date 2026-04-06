# Folio — Finance Dashboard

A clean, production-grade personal finance dashboard built with **React 18 + Vite**.
Fully responsive across mobile, tablet, and desktop with dark/light mode, RBAC, export, and localStorage persistence.

---

## Quick Start

```bash
# 1. Unzip the project folder
cd folio-finance-dashboard

# 2. Install dependencies (requires Node.js >= 18)
npm install

# 3. Start the dev server
npm run dev
# Opens at http://localhost:5173

# 4. Build for production
npm run build

# 5. Preview production build
npm run preview
```

**Requirements:** Node.js >= 18, npm >= 9

---

## Project Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── Sidebar.jsx          # Desktop sidebar (hidden on tablet/mobile)
│   │   ├── Topbar.jsx           # Header with hamburger, search, role pill
│   │   ├── Drawer.jsx           # Tablet/mobile off-canvas slide-in menu
│   │   └── BottomTab.jsx        # Mobile bottom navigation bar
│   ├── dashboard/
│   │   └── OverviewPage.jsx     # Summary cards + 3 charts
│   ├── transactions/
│   │   ├── TransactionsPage.jsx # Table (desktop) + card list (mobile)
│   │   └── AddTransactionForm.jsx
│   ├── insights/
│   │   └── InsightsPage.jsx     # KPI cards + stacked chart + category bars
│   └── ui/
│       └── UI.jsx               # Toast, Modal, Shimmer, EmptyState, tags
├── context/
│   └── AppContext.jsx           # Global state — useReducer + Context
├── hooks/
│   ├── useTransactions.js       # Filter/sort/derive — isolated from UI
│   ├── useExport.js             # CSV + JSON download
│   └── useToast.js              # Toast notification state
├── data/
│   └── transactions.js          # 40 mock transactions + category metadata
├── utils/
│   ├── finance.js               # Pure functions: computeSummary, formatCurrency, etc.
│   └── storage.js               # localStorage wrapper with try/catch
├── styles/
│   └── globals.css              # Design tokens, theme vars, keyframes
├── App.jsx                      # Root — wires layout + page routing
└── main.jsx                     # React entry point
```

---

## Responsive Behaviour

| Breakpoint | Layout | Nav pattern |
|---|---|---|
| >= 900px (Desktop) | Sidebar + main content | Persistent left sidebar, collapsible to icons |
| 480–899px (Tablet) | Full-width main | Hamburger in topbar → off-canvas drawer slides in |
| < 480px (Mobile)   | Full-width + bottom bar | Bottom tab bar (Overview / Transactions / Insights / More) |

### Mobile-specific UX
- Transaction **table is replaced by a swipeable card list** — each card shows icon, description, category, date, amount, and type pill
- Bottom tab bar uses 56px touch targets (thumb-reachable)
- Theme toggle moves from sidebar to topbar on mobile
- Export buttons hidden on mobile (use desktop/tablet)
- Search bar hidden on mobile — use category/month filters in toolbar
- Charts stack to single column, stat cards stay 2-column grid

---

## Features

### Core
- **Overview** — 4 stat cards (balance, income, expenses, savings rate), balance trend line, spending donut, monthly income vs expense bar chart
- **Transactions** — sortable table (date/amount), filterable by type/category/month, live search, empty state
- **Insights** — 4 KPI cards with progress bars, stacked category chart, horizontal spend bars, monthly net table

### Role-Based UI (RBAC)
| Action | Viewer | Admin |
|---|---|---|
| View all pages + data | ✅ | ✅ |
| Add transaction (modal) | ❌ | ✅ |
| Delete transaction (row hover) | ❌ | ✅ |

Switch roles via the sidebar dropdown (desktop) or drawer (tablet/mobile).

### Optional enhancements (all implemented)
- **Dark / Light mode** — CSS custom property token system, persisted to localStorage
- **Data persistence** — all transactions, role, and theme survive page refresh
- **Mock API simulation** — 700ms shimmer skeleton on load
- **Animations** — staggered fadeUp, spring modal, toast slide-up, card hover lift
- **Export CSV / JSON** — exports the current filtered view via Blob download
- **Advanced filtering** — type + category + month + text search, all composable

---

## State Management

Uses `useReducer` + React Context — no Redux, no Zustand.

**Key principle:** derived values (`filteredList`, `summary`, `catTotals`) are never stored in state.
They are computed via `useMemo` inside `useTransactions.js`. This eliminates sync bugs entirely.

All mutations go through the reducer in `AppContext.jsx`:
- `ADD_TRANSACTION` — prepends + saves to localStorage
- `DELETE_TRANSACTION` — filters out + saves
- `SET_ROLE` — updates role + saves
- `SET_THEME` — updates theme + syncs `data-theme` on `<html>`

---

## Design System

- **Fonts:** DM Serif Display (headings), Manrope (UI text), DM Mono (numbers/amounts)
- **Tokens:** All colors, borders, and radii are CSS custom properties in `globals.css`
- **Theme switching:** `[data-theme="dark"]` / `[data-theme="light"]` on `<html>` — no JS color logic in components
- **Responsive tokens:** `--filter-border`, `--btn-alt-*`, `--dropdown-bg`, `--ni-color`, `--cbtn-*`

---

## Edge Cases Handled

| Scenario | Handling |
|---|---|
| No transactions match filters | "No transactions found" empty state |
| Form submitted empty | Per-field inline validation messages |
| localStorage unavailable | `storage.js` wraps all calls in try/catch |
| Chart re-render on theme change | Charts destroyed and recreated with correct colors |
| Admin deletes all transactions | Empty state shown immediately |
| Mobile — no table | Card list renders instead (CSS `display: none` swap) |
| Drawer open on navigation | Auto-closes after page selection |
