# 📦 StockPilot — Inventory Management System

A modern, premium **Inventory Management System** built with a cold blueish dark/white aesthetic. Features a collapsible sidebar, breadcrumb navbar, full dark mode, borderless "no edge color" cards, and fully functional modals across every section.

<p align="center">
  <img src="./public/readme-collage.png" alt="StockPilot — All screens collage" width="100%" />
</p>

<p align="center"><em>A 3×3 collage of all nine sections — Dashboard, Products, Inventory, Categories, Suppliers, Warehouses, Orders, Profile, and Settings.</em></p>

---

## 📖 Table of Contents

- [What Is It](#-what-is-it)
- [Screenshots](#-screenshots)
- [Key Features](#-key-features)
- [Tech Stack & Languages](#-tech-stack--languages)
- [How It Works](#-how-it-works)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [How to Run](#-how-to-run)
- [Database & Seeding](#-database--seeding)
- [API Reference](#-api-reference)
- [Keyboard Shortcuts](#-keyboard-shortcuts)
- [Screens & Sections](#-screens--sections)
- [Styling & Theming](#-styling--theming)

---

## 🎯 What Is It

**StockPilot** is a full-stack web application for managing warehouse inventory. It lets a small operations team:

- Track **products** across multiple **warehouses**, **categories**, and **suppliers**
- Monitor **stock levels** with automatic **low-stock** and **out-of-stock** status derivation
- Record **orders** (purchases from suppliers, sales to customers, inter-warehouse transfers)
- See a live **dashboard** with stock value, alerts, sales-vs-purchases trends, and category breakdowns
- Adjust stock in seconds with a dedicated quick-adjust modal

It ships with a seeded demo dataset (5 categories, 5 suppliers, 4 warehouses, 17 products, and ~42 orders spread over the last 60 days) so you can explore every screen immediately.

---

## 📸 Screenshots

The hero collage above shows all nine sections at a glance. Below is the full set of individual screenshots — each one a live capture from the running app in dark mode.

| # | Screen | What's shown |
|---|--------|--------------|
| 1 | **Dashboard** | KPI stat cards, sales-vs-purchases area chart, inventory-by-category donut, low-stock table, recent orders |
| 2 | **Products** | Filterable product table with category/status badges, stock levels, and Add/Edit/Delete modals |
| 3 | **Inventory** | Stock-health progress bars, low-stock toggle, and quick-adjust stock modal (±1/±5/±10) |
| 4 | **Categories** | Grid view of category cards with color swatches and product counts (plus a Table view tab) |
| 5 | **Suppliers** | Contact directory with avatars, mailto links, and product counts per supplier |
| 6 | **Warehouses** | Capacity and utilization bars for each warehouse facility |
| 7 | **Orders** | Purchase/Sale/Transfer orders with type/status badges, auto-calculated totals, and filters |
| 8 | **Profile** | Editable personal info, avatar color picker, password/security section, and activity stats |
| 9 | **Settings** | Tabbed preferences — Appearance (theme), Notifications, Inventory defaults, and Account danger zone |

### Full-resolution individual screenshots

<details>
<summary>Click to expand the full image gallery</summary>

#### 1. Dashboard
![Dashboard](./screenshots/01-dashboard.png)

#### 2. Products
![Products](./screenshots/02-products.png)

#### 3. Inventory
![Inventory](./screenshots/03-inventory.png)

#### 4. Categories
![Categories](./screenshots/04-categories.png)

#### 5. Suppliers
![Suppliers](./screenshots/05-suppliers.png)

#### 6. Warehouses
![Warehouses](./screenshots/06-warehouses.png)

#### 7. Orders
![Orders](./screenshots/07-orders.png)

#### 8. Profile
![Profile](./screenshots/08-profile.png)

#### 9. Settings
![Settings](./screenshots/09-settings.png)

</details>

> 💡 All screenshots captured at 1440×900 in dark mode (the default theme). The same screens adapt automatically to light mode and to mobile widths (where the sidebar becomes a slide-out sheet).

---

## ✨ Key Features

| Area | Feature |
|------|---------|
| **UI Shell** | Collapsible sidebar (icon-rail mode + mobile sheet), sticky breadcrumb navbar, sticky footer |
| **Theme** | Cold blueish palette, full **dark / light mode** with animated toggle, defaults to dark |
| **Cards** | Borderless ("no edge color") cards with subtle glow/shadow — premium aesthetic |
| **Dashboard** | 4 stat cards, Sales-vs-Purchases area chart, inventory-by-category donut, low-stock table, recent orders |
| **Products** | Searchable/filterable table, full Add/Edit/Delete modals, auto status derivation |
| **Inventory** | Stock-health progress bars, "Low stock only" toggle, quick ±1/±5/±10 stock adjust modal |
| **Categories** | Grid + Table views, color swatch picker, product counts |
| **Suppliers** | Contact directory with avatars, mailto links |
| **Warehouses** | Capacity & utilization bars |
| **Orders** | Purchase / Sale / Transfer types, auto-calculated totals, type/status filters |
| **Feedback** | Sonner toasts on every create/update/delete, loading spinners, empty states, skeleton loaders |
| **Responsive** | Mobile-first; sidebar becomes a slide-out sheet on small screens |
| **Transitions** | Framer Motion page transitions, hover lifts, animated theme icon swap |

---

## 🛠 Tech Stack & Languages

| Layer | Technology |
|-------|-----------|
| **Language** | **TypeScript 5** (strict) end-to-end |
| **Framework** | **Next.js 16** (App Router) |
| **Runtime** | Node.js (via [Bun](https://bun.sh)) |
| **UI Library** | React 19 |
| **Styling** | Tailwind CSS 4 + **shadcn/ui** (New York style) |
| **Icons** | lucide-react |
| **Charts** | Recharts |
| **Animations** | Framer Motion |
| **State (client)** | Zustand (UI/section state) + React `useState`/`useEffect` (server state) |
| **Forms** | Controlled React inputs (no form library) |
| **Toasts** | Sonner |
| **Database** | **SQLite** (file-based, zero-config) |
| **ORM** | **Prisma 6** |
| **Theming** | next-themes (class-based dark mode) |
| **Date utils** | date-fns |
| **Package manager** | Bun |

> 100% TypeScript — both the frontend components and the API route handlers are fully typed.

---

## ⚙️ How It Works

### Architecture

```
Browser (React client)
   │  fetch() to relative /api/* paths
   ▼
Next.js App Router API routes  (src/app/api/**/route.ts)
   │  Prisma Client
   ▼
SQLite database  (db/custom.db)
```

- **Single user-visible route**: the entire app lives at `/` (`src/app/page.tsx`). Section switching (Dashboard, Products, Inventory, …) is handled by a small **Zustand** store (`src/lib/store.ts`) that swaps the active view component — no page reload, no client-side router.
- **API**: every CRUD operation hits a RESTful JSON endpoint under `/api/*`. All handlers are async App Router route handlers using `NextRequest` / `NextResponse`.
- **Data model**: 5 Prisma models — `Category`, `Supplier`, `Warehouse`, `Product`, `Order` — with relations. See `prisma/schema.prisma`.
- **Auto status derivation**: whenever a product's `quantity` or `reorderLevel` changes (create or update), the backend automatically sets `status`:
  - `quantity === 0` → `OUT_OF_STOCK`
  - `quantity <= reorderLevel` → `LOW_STOCK`
  - otherwise → `ACTIVE`
- **Dashboard aggregation**: `GET /api/dashboard/stats` runs ~13 Prisma queries in parallel via `Promise.all` and returns a single `DashboardStats` payload (totals, 14-day orders trend, category breakdown, top products, recent orders, low-stock list).
- **Theming**: `next-themes` toggles a `class="dark"` on `<html>`. All colors are defined as OKLCH CSS variables in `src/app/globals.css` and consumed via Tailwind tokens (`bg-background`, `text-primary`, …), so every component adapts to light/dark automatically.

---

## 📁 Project Structure

```
my-project/
├── prisma/
│   ├── schema.prisma          # 5 models: Category, Supplier, Warehouse, Product, Order
│   └── seed.ts                # Seeds demo data (run manually, see below)
├── db/
│   └── custom.db              # SQLite database file (auto-created on db:push)
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout: ThemeProvider + Toaster + fonts
│   │   ├── page.tsx           # The whole app shell (sidebar + navbar + active view)
│   │   ├── globals.css        # Cold-blueish theme (light + dark) + utility classes
│   │   └── api/               # 11 route files, full CRUD + dashboard stats
│   │       ├── categories/{route.ts, [id]/route.ts}
│   │       ├── suppliers/{route.ts, [id]/route.ts}
│   │       ├── warehouses/{route.ts, [id]/route.ts}
│   │       ├── products/{route.ts, [id]/route.ts}
│   │       ├── orders/{route.ts, [id]/route.ts}
│   │       └── dashboard/stats/route.ts
│   ├── components/
│   │   ├── ui/                # shadcn/ui component set (button, card, dialog, …)
│   │   ├── app-shell/         # app-sidebar, top-navbar, theme-toggle
│   │   ├── inventory/         # dashboard-view + 6 list views (products, inventory, …)
│   │   └── theme-provider.tsx
│   ├── lib/
│   │   ├── db.ts              # Prisma client singleton
│   │   ├── store.ts           # Zustand section store + SECTION_LABELS
│   │   ├── types.ts           # Shared API types (Product, Order, DashboardStats, …)
│   │   └── utils.ts           # cn() classname merge helper
│   └── hooks/                 # use-mobile, use-toast
├── next.config.ts             # devIndicators:false hides the floating Next.js icon
├── package.json
└── README.md                  # ← you are here
```

---

## ✅ Prerequisites

- **Node.js 18+** (recommended 20+)
- **[Bun](https://bun.sh)** — used as the package manager and script runner
  - Install: `curl -fsSL https://bun.sh/install | bash`
- That's it. SQLite is file-based, so there's **no separate database server** to install or configure.

---

## 🚀 How to Run

### 1. Install dependencies

```bash
bun install
```

### 2. Set up the database

The Prisma schema is already defined. Push it to the SQLite file and generate the client:

```bash
bun run db:push
```

### 3. (Optional) Seed demo data

This populates 5 categories, 5 suppliers, 4 warehouses, 17 products, and ~42 orders so you can explore immediately:

```bash
bun run prisma/seed.ts
```

> Skip this step if you want to start with an empty database.

### 4. Start the dev server

```bash
bun run dev
```

The app runs on **http://localhost:3000**. Open it in your browser (or use the **Preview Panel** if you're in the Z.ai sandbox).

### 5. Lint (optional)

```bash
bun run lint
```

### Production build (optional)

```bash
bun run build
bun run start
```

> ℹ️ In the Z.ai cloud sandbox, only `bun run dev` is used — do not run `bun run build`.

---

## 🗄 Database & Seeding

- **Engine**: SQLite (file at `db/custom.db`)
- **Schema**: `prisma/schema.prisma` — 5 models with relations
- **Seed script**: `prisma/seed.ts`

### Re-seed from scratch

If you want a fresh demo dataset (this wipes all existing data first):

```bash
bun run prisma/seed.ts
```

### Reset the schema

```bash
bun run db:push --force-reset
bun run prisma/seed.ts
```

### Prisma Studio (browse the DB in a GUI)

```bash
bunx prisma studio
```

---

## 📡 API Reference

All endpoints return JSON. Base URL: `/api`.

### Products
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/products` | List products. Query: `?search=&category=&status=&supplier=&warehouse=` |
| `POST` | `/api/products` | Create a product (auto-derives `status`) |
| `GET` | `/api/products/[id]` | Get one product (with relations) |
| `PUT` | `/api/products/[id]` | Update a product (re-derives `status` on qty/reorder change) |
| `DELETE` | `/api/products/[id]` | Delete a product |

### Categories
| Method | Path |
|--------|------|
| `GET` / `POST` | `/api/categories` |
| `GET` / `PUT` / `DELETE` | `/api/categories/[id]` |

### Suppliers
| Method | Path |
|--------|------|
| `GET` / `POST` | `/api/suppliers` |
| `GET` / `PUT` / `DELETE` | `/api/suppliers/[id]` |

### Warehouses
| Method | Path |
|--------|------|
| `GET` / `POST` | `/api/warehouses` |
| `GET` / `PUT` / `DELETE` | `/api/warehouses/[id]` |

### Orders
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/orders` | List orders. Query: `?type=&status=&search=` |
| `POST` | `/api/orders` | Create (auto-generates `orderNumber` + `totalAmount`) |
| `GET` / `PUT` / `DELETE` | `/api/orders/[id]` | Read / update / delete |

### Dashboard
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/dashboard/stats` | Aggregated `DashboardStats` payload for the dashboard |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + B` | Toggle the sidebar (expand ↔ collapse to icon rail) |

---

## 🖥 Screens & Sections

| Section | What you can do |
|---------|-----------------|
| **Dashboard** | View KPIs, 14-day sales-vs-purchases trend, category donut, low-stock alerts, recent orders |
| **Products** | Full CRUD with search + category/status filters |
| **Inventory** | Stock overview, health bars, quick-adjust stock modal (±1/±5/±10) |
| **Categories** | Grid/Table views, color picker, CRUD |
| **Suppliers** | Contact directory, CRUD |
| **Warehouses** | Capacity & utilization, CRUD |
| **Orders** | Purchase/Sale/Transfer orders, type/status filters, auto-calculated totals, CRUD |

---

## 🎨 Styling & Theming

- **Palette**: cold blueish — defined as OKLCH CSS variables in `src/app/globals.css` for both `:root` (light) and `.dark` (dark).
- **Borderless cards**: every `<Card>` uses `className="border-0 shadow-sm"` (stat cards additionally use the `.card-glow` utility for a subtle blue glow).
- **Dark mode**: class-based via `next-themes` (`attribute="class"`, `defaultTheme="dark"`, `enableSystem`). Toggle in the navbar.
- **Custom utilities** (in `globals.css`):
  - `.scrollbar-thin` — slim, themed scrollbars
  - `.card-glow` — premium shadow for stat cards
  - `.panel-cool` — radial gradient background for hero panels
- **Never** use raw `blue-600`-style colors — always theme tokens (`bg-primary`, `text-muted-foreground`, …) so the UI adapts to dark/light automatically.

---

<p align="center"><strong>StockPilot Inventory © 2025 · Crafted with precision</strong></p>
