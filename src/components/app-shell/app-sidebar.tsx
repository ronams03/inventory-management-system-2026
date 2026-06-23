'use client'

import * as React from 'react'
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Boxes,
  ShoppingCart,
  Truck,
  Building2,
  ChevronUp,
  User,
  Settings,
  LogOut,
} from 'lucide-react'

import {
  Avatar,
  AvatarFallback,
} from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { useSection, type Section } from '@/lib/store'
import { useProfile, avatarColorClasses, initialsFromName } from '@/lib/profile-store'
import { cn } from '@/lib/utils'

type NavItem = {
  key: Section
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const overviewNav: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
]

const catalogNav: NavItem[] = [
  { key: 'products', label: 'Products', icon: Package },
  { key: 'categories', label: 'Categories', icon: FolderTree },
  { key: 'inventory', label: 'Inventory', icon: Boxes },
]

const operationsNav: NavItem[] = [
  { key: 'orders', label: 'Orders', icon: ShoppingCart },
  { key: 'suppliers', label: 'Suppliers', icon: Truck },
  { key: 'warehouses', label: 'Warehouses', icon: Building2 },
]

function BrandHeader() {
  const { state } = useSidebar()
  const collapsed = state === 'collapsed'

  return (
    <div className="flex items-center gap-2.5 px-2 py-2">
      <div
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl',
          'bg-gradient-to-br from-primary to-chart-2 text-primary-foreground',
          'shadow-sm ring-1 ring-primary/20'
        )}
      >
        <Boxes className="size-5" />
      </div>
      {!collapsed && (
        <div className="flex min-w-0 flex-col leading-tight group-data-[collapsible=icon]:hidden">
          <span className="truncate text-sm font-semibold text-sidebar-foreground">
            StockPilot
          </span>
          <span className="truncate text-[11px] text-muted-foreground">
            Inventory
          </span>
        </div>
      )}
    </div>
  )
}

function NavGroup({
  label,
  items,
}: {
  label: string
  items: NavItem[]
}) {
  const { section, setSection } = useSection()

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const Icon = item.icon
          const active = section === item.key
          return (
            <SidebarMenuItem key={item.key}>
              <SidebarMenuButton
                isActive={active}
                tooltip={item.label}
                onClick={() => setSection(item.key)}
                className={cn(
                  'h-9 rounded-md transition-colors',
                  active
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                    : 'text-sidebar-foreground/80 hover:text-sidebar-foreground'
                )}
              >
                <Icon
                  className={cn(
                    'size-4 shrink-0',
                    active ? 'text-primary' : 'text-muted-foreground'
                  )}
                />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}

function UserCard() {
  const { state } = useSidebar()
  const collapsed = state === 'collapsed'
  const { setSection } = useSection()
  const { profile } = useProfile()
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  const name = mounted ? profile.name : 'Admin User'
  const email = mounted ? profile.email : 'admin@stockpilot.io'
  const color = mounted ? profile.avatarColor : 'primary'

  const go = (s: Section) => () => setSection(s)

  return (
    <SidebarFooter className="pb-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              'flex w-full items-center gap-2.5 rounded-md p-2 text-left outline-none transition-colors',
              'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              'focus-visible:ring-2 focus-visible:ring-sidebar-ring',
              collapsed && 'justify-center'
            )}
          >
            <Avatar className="size-7 shrink-0 ring-1 ring-border">
              <AvatarFallback
                className={cn(
                  'bg-primary/15 text-[11px] font-semibold text-primary',
                  avatarColorClasses(color)
                )}
              >
                {initialsFromName(name) || 'AD'}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex min-w-0 flex-1 flex-col leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-xs font-medium text-sidebar-foreground">
                  {name}
                </span>
                <span className="truncate text-[10px] text-muted-foreground">
                  {email}
                </span>
              </div>
            )}
            {!collapsed && (
              <ChevronUp className="ml-auto size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" className="w-60">
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">{name}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {email}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={go('profile')}>
            <User className="size-4" />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={go('settings')}>
            <Settings className="size-4" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={() => {
              // Demo sign-out
            }}
          >
            <LogOut className="size-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarFooter>
  )
}

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader>
        <BrandHeader />
      </SidebarHeader>
      <SidebarContent>
        <NavGroup label="Overview" items={overviewNav} />
        <NavGroup label="Catalog" items={catalogNav} />
        <NavGroup label="Operations" items={operationsNav} />
      </SidebarContent>
      <UserCard />
    </Sidebar>
  )
}
