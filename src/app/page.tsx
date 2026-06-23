'use client'

import * as React from 'react'
import { motion } from 'framer-motion'

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/app-shell/app-sidebar'
import { TopNavbar } from '@/components/app-shell/top-navbar'
import { useSection } from '@/lib/store'

import DashboardView from '@/components/inventory/dashboard-view'
import ProductsView from '@/components/inventory/products-view'
import InventoryView from '@/components/inventory/inventory-view'
import CategoriesView from '@/components/inventory/categories-view'
import SuppliersView from '@/components/inventory/suppliers-view'
import WarehousesView from '@/components/inventory/warehouses-view'
import OrdersView from '@/components/inventory/orders-view'
import ProfileView from '@/components/inventory/profile-view'
import SettingsView from '@/components/inventory/settings-view'

function ActiveView() {
  const { section } = useSection()

  switch (section) {
    case 'dashboard':
      return <DashboardView />
    case 'products':
      return <ProductsView />
    case 'inventory':
      return <InventoryView />
    case 'categories':
      return <CategoriesView />
    case 'suppliers':
      return <SuppliersView />
    case 'warehouses':
      return <WarehousesView />
    case 'orders':
      return <OrdersView />
    case 'profile':
      return <ProfileView />
    case 'settings':
      return <SettingsView />
    default:
      return <DashboardView />
  }
}

export default function Home() {
  const { section } = useSection()

  return (
    <SidebarProvider defaultOpen>
      <AppSidebar />
      <SidebarInset className="flex min-h-svh flex-col">
        <TopNavbar />
        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <ActiveView />
            </motion.div>
          </div>
        </main>
        <footer className="mt-auto border-t border-border py-4 text-center text-xs text-muted-foreground">
          StockPilot Inventory © 2025 · Crafted with precision
        </footer>
      </SidebarInset>
    </SidebarProvider>
  )
}
