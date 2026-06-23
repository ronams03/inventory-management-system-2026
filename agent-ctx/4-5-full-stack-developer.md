# Task 4-5 — App Shell + Dashboard

Agent: full-stack-developer (app shell + dashboard)
Task: Build collapsible sidebar, breadcrumb navbar, dark mode toggle, and dashboard view

## Files Owned (created/edited)
- `src/components/theme-provider.tsx` — created. Wraps `NextThemesProvider` with `attribute="class"`, `defaultTheme="dark"`, `enableSystem`, `disableTransitionOnChange`.
- `src/app/layout.tsx` — edited. Wrapped children in `<ThemeProvider>`, updated metadata (title "StockPilot — Inventory Management"), kept `<Toaster />` from `@/components/ui/toaster` AND added sonner `<Toaster position="top-right" richColors closeButton />`.
- `src/components/app-shell/theme-toggle.tsx` — created. Hydration-safe (mount-gate placeholder), framer-motion `AnimatePresence` rotate/scale swap between Sun (dark) and Moon (light) icons.
- `src/components/app-shell/app-sidebar.tsx` — created. `Sidebar collapsible="icon"`; gradient logo (Boxes + "StockPilot" + "Inventory" subtitle hiding in icon mode); three nav groups (Overview / Catalog / Operations) wired to `useSection().setSection`; footer user card with Avatar fallback "AD" + dropdown (Profile / Settings / Sign out).
- `src/components/app-shell/top-navbar.tsx` — created. Sticky `bg-background/80 backdrop-blur` + `border-b`; SidebarTrigger + Separator + Breadcrumb (StockPilot home → section label); decorative search Input (md+) + mobile search button + Bell with primary dot + ThemeToggle.
- `src/components/inventory/dashboard-view.tsx` — created. Fetches `GET /api/dashboard/stats` via fetch+useEffect+useState with skeletons and error retry. Header (title + subtitle + Refresh w/ spinning icon). 4 stat cards (`border-0 card-glow`, tinted icon squares, hover-lift, framer-motion stagger). Charts: recharts AreaChart (Sales vs Purchases, gradient fills via CSS vars) + donut PieChart (Inventory by Category). Bottom: Low Stock Products scrollable Table (amber/red badges) + Recent Orders list (type/status badges, formatDistanceToNow). Secondary stats strip. All Cards `border-0 shadow-sm`.
- `src/app/page.tsx` — edited. `'use client'`. `SidebarProvider defaultOpen` wrapping `AppSidebar` + `SidebarInset` (`min-h-svh flex flex-col`) with `TopNavbar`, `<main flex-1 overflow-auto p-4 md:p-6 lg:p-8>` containing `mx-auto max-w-[1600px]` + `motion.div key={section}` fade-up wrapping `ActiveView()` switch, and sticky footer "StockPilot Inventory © 2025 · Crafted with precision".

## Sibling view imports (assumed default exports, no props, `'use client'`)
- `@/components/inventory/products-view` → `ProductsView`
- `@/components/inventory/inventory-view` → `InventoryView`
- `@/components/inventory/categories-view` → `CategoriesView`
- `@/components/inventory/suppliers-view` → `SuppliersView`
- `@/components/inventory/warehouses-view` → `WarehousesView`
- `@/components/inventory/orders-view` → `OrdersView`

These are being built in parallel by another agent; current dev.log "Module not found" errors for them are expected and will resolve when those files land.

## API consumed
- `GET /api/dashboard/stats` → `DashboardStats` (from `src/lib/types.ts`)

## Lint status
`bun run lint` — passes clean (zero errors) for all owned files.

## Key conventions used
- All Cards borderless (`border-0`), stat cards use `card-glow` utility, others `shadow-sm`.
- Theme tokens only (`bg-primary`, `text-muted-foreground`, `var(--color-chart-2)`, etc.) — no literal blue colors.
- shadcn sidebar `collapsible="icon"` → 3rem rail with auto tooltips via `SidebarMenuButton tooltip` prop.
- Theme toggle uses `resolvedTheme` + mount-gate to avoid SSR hydration mismatch.
- framer-motion page transition keyed by `section` for view switching.
