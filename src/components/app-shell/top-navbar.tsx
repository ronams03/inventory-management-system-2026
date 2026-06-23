'use client'

import * as React from 'react'
import { Bell, Search } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  SidebarTrigger,
} from '@/components/ui/sidebar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { ThemeToggle } from '@/components/app-shell/theme-toggle'
import { SECTION_LABELS, useSection } from '@/lib/store'

export function TopNavbar() {
  const { section, setSection } = useSection()
  const [search, setSearch] = React.useState('')
  const label = SECTION_LABELS[section]

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur-md md:px-5">
      <SidebarTrigger className="size-8 shrink-0 rounded-md" />
      <Separator orientation="vertical" className="mx-1 hidden h-5 md:block" />

      <Breadcrumb className="min-w-0">
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem>
            <BreadcrumbLink
              asChild
              className="cursor-pointer text-muted-foreground"
            >
              <button
                type="button"
                onClick={() => setSection('dashboard')}
                className="text-sm"
              >
                StockPilot
              </button>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-sm font-medium text-foreground">
              {label}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-1.5">
        {/* Decorative search input — visible on md+ */}
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, orders…"
            className="h-9 w-56 rounded-full border-0 bg-muted pl-8 pr-3 text-sm text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary lg:w-72"
          />
        </div>

        {/* Search icon button on mobile */}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Search"
          className="size-9 rounded-full text-muted-foreground hover:text-foreground md:hidden"
        >
          <Search className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Notifications"
          className="relative size-9 rounded-full text-muted-foreground hover:text-foreground"
        >
          <Bell className="size-4" />
          <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" />
        </Button>

        <ThemeToggle />
      </div>
    </header>
  )
}
