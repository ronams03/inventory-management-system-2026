'use client'

import * as React from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  DollarSign,
  Package,
  RefreshCw,
  ShoppingCart,
  XCircle,
} from 'lucide-react'
import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatDistanceToNow } from 'date-fns'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { DashboardStats, OrderType, OrderStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const orderTypeBadge: Record<OrderType, { label: string; className: string }> =
  {
    PURCHASE: {
      label: 'Purchase',
      className:
        'border-transparent bg-chart-2/15 text-chart-2',
    },
    SALE: {
      label: 'Sale',
      className: 'border-transparent bg-primary/15 text-primary',
    },
    TRANSFER: {
      label: 'Transfer',
      className:
        'border-transparent bg-muted text-muted-foreground',
    },
  }

const orderStatusBadge: Record<OrderStatus, { label: string; className: string }> =
  {
    PENDING: {
      label: 'Pending',
      className: 'border-transparent bg-amber-500/15 text-amber-600 dark:text-amber-400',
    },
    COMPLETED: {
      label: 'Completed',
      className:
        'border-transparent bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    },
    CANCELLED: {
      label: 'Cancelled',
      className: 'border-transparent bg-destructive/15 text-destructive',
    },
  }

function useDashboardStats() {
  const [data, setData] = React.useState<DashboardStats | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/dashboard/stats', { cache: 'no-store' })
      if (!res.ok) throw new Error(`Failed (${res.status})`)
      const json = (await res.json()) as DashboardStats
      setData(json)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load stats')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  return { data, loading, error, reload: load }
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

function formatDateShort(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function StatCardSkeleton() {
  return (
    <Card className="border-0 card-glow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="size-11 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  )
}

interface StatCardProps {
  label: string
  value: string
  subtitle?: string
  icon: React.ComponentType<{ className?: string }>
  accent: 'primary' | 'amber' | 'red' | 'teal'
  trend?: { direction: 'up' | 'down'; value: string }
  index?: number
}

function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  accent,
  trend,
  index = 0,
}: StatCardProps) {
  const accentMap = {
    primary: 'bg-primary/10 text-primary',
    amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    red: 'bg-destructive/10 text-destructive',
    teal: 'bg-chart-2/10 text-chart-2',
  } as const

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06, ease: 'easeOut' }}
    >
      <Card className="border-0 card-glow transition-transform duration-200 hover:-translate-y-0.5">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <p className="truncate text-sm text-muted-foreground">{label}</p>
              <p className="text-2xl font-semibold tracking-tight text-foreground">
                {value}
              </p>
              {subtitle && (
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              )}
              {trend && (
                <div
                  className={cn(
                    'inline-flex items-center gap-1 text-xs font-medium',
                    trend.direction === 'up'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-destructive'
                  )}
                >
                  {trend.direction === 'up' ? (
                    <ArrowUpRight className="size-3" />
                  ) : (
                    <ArrowDownRight className="size-3" />
                  )}
                  {trend.value}
                </div>
              )}
            </div>
            <div
              className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-xl',
                accentMap[accent]
              )}
            >
              <Icon className="size-5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

function ChartCardSkeleton() {
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-3 w-56" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[280px] w-full rounded-md" />
      </CardContent>
    </Card>
  )
}

function SalesVsPurchasesChart({
  data,
}: {
  data: { date: string; purchase: number; sale: number }[]
}) {
  const chartData = React.useMemo(
    () =>
      (data ?? []).map((d) => ({
        ...d,
        label: formatDateShort(d.date),
      })),
    [data]
  )

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Sales vs Purchases
        </CardTitle>
        <CardDescription>14-day order activity</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart
            data={chartData}
            margin={{ top: 4, right: 8, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="gradSale" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-primary)"
                  stopOpacity={0.35}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-primary)"
                  stopOpacity={0}
                />
              </linearGradient>
              <linearGradient id="gradPurchase" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-chart-2)"
                  stopOpacity={0.35}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-chart-2)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--color-border)"
              strokeOpacity={0.6}
            />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }}
              minTickGap={16}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={40}
              tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }}
              allowDecimals={false}
            />
            <RechartsTooltip
              cursor={{ stroke: 'var(--color-border)', strokeWidth: 1 }}
              contentStyle={{
                background: 'var(--color-popover)',
                border: '1px solid var(--color-border)',
                borderRadius: 10,
                fontSize: 12,
                color: 'var(--color-popover-foreground)',
                boxShadow: '0 8px 24px -10px rgba(0,0,0,0.2)',
              }}
              labelStyle={{ color: 'var(--color-muted-foreground)' }}
            />
            <Area
              type="monotone"
              dataKey="purchase"
              stroke="var(--color-chart-2)"
              strokeWidth={2}
              fill="url(#gradPurchase)"
              name="Purchases"
            />
            <Area
              type="monotone"
              dataKey="sale"
              stroke="var(--color-primary)"
              strokeWidth={2}
              fill="url(#gradSale)"
              name="Sales"
            />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

function CategoryPieChart({
  data,
}: {
  data: { name: string; value: number; color: string }[]
}) {
  const safe = data ?? []
  const hasData = safe.length > 0

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Inventory by Category
        </CardTitle>
        <CardDescription>Distribution of stock units</CardDescription>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={safe}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={2}
                stroke="var(--color-card)"
                strokeWidth={2}
              >
                {safe.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip
                contentStyle={{
                  background: 'var(--color-popover)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 10,
                  fontSize: 12,
                  color: 'var(--color-popover-foreground)',
                }}
                formatter={(value: number, name: string) => [`${value} units`, name]}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
            No category data yet.
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function LowStockTable({
  products,
}: {
  products: DashboardStats['lowStockProducts']
}) {
  const rows = products ?? []

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <AlertTriangle className="size-4 text-amber-500" />
          Low Stock Products
        </CardTitle>
        <CardDescription>Items at or below reorder level</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <div className="max-h-80 overflow-y-auto scrollbar-thin px-6">
          {rows.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              All products are well stocked.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-0">Product</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="pr-0 text-right">Qty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((p) => {
                  const out = p.quantity === 0
                  return (
                    <TableRow key={p.id} className="last:border-b-0">
                      <TableCell className="pl-0 font-medium text-foreground">
                        <span className="line-clamp-1">{p.name}</span>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {p.sku}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {p.category?.name ?? '—'}
                      </TableCell>
                      <TableCell className="pr-0 text-right">
                        <Badge
                          variant="outline"
                          className={
                            out
                              ? 'border-transparent bg-destructive/15 text-destructive'
                              : 'border-transparent bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          }
                        >
                          {p.quantity}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function RecentOrdersList({ orders }: { orders: DashboardStats['recentOrders'] }) {
  const rows = orders ?? []

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <ShoppingCart className="size-4 text-primary" />
          Recent Orders
        </CardTitle>
        <CardDescription>Latest order activity</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <div className="max-h-80 overflow-y-auto scrollbar-thin px-6">
          {rows.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              No orders yet.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {rows.map((o) => {
                const type = orderTypeBadge[o.type]
                const status = orderStatusBadge[o.status]
                return (
                  <li
                    key={o.id}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Activity className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-foreground">
                          {o.orderNumber}
                        </span>
                        <Badge variant="outline" className={cn(type.className)}>
                          {type.label}
                        </Badge>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {o.product?.name ?? '—'} ·{' '}
                        {formatDistanceToNow(new Date(o.createdAt), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm font-semibold text-foreground">
                        {formatCurrency(o.totalAmount)}
                      </span>
                      <Badge variant="outline" className={cn(status.className)}>
                        {status.label}
                      </Badge>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardView() {
  const { data, loading, reload } = useDashboardStats()
  const [spinning, setSpinning] = React.useState(false)

  const handleRefresh = async () => {
    setSpinning(true)
    await reload()
    // Small delay for visual feedback
    setTimeout(() => setSpinning(false), 400)
  }

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Welcome back, here&apos;s what&apos;s happening today.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          className="h-9 gap-2 rounded-full border-0 bg-muted text-foreground shadow-none hover:bg-accent"
        >
          <RefreshCw className={cn('size-4', spinning && 'animate-spin')} />
          Refresh
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : data ? (
          <>
            <StatCard
              index={0}
              label="Total Products"
              value={data.totalProducts.toLocaleString()}
              subtitle={`${data.totalWarehouses} warehouses`}
              icon={Package}
              accent="primary"
              trend={{ direction: 'up', value: '+2.4% this week' }}
            />
            <StatCard
              index={1}
              label="Stock Value"
              value={formatCurrency(data.totalStockValue)}
              subtitle="at cost"
              icon={DollarSign}
              accent="teal"
              trend={{ direction: 'up', value: '+1.1% vs last week' }}
            />
            <StatCard
              index={2}
              label="Low Stock Alerts"
              value={data.lowStockCount.toLocaleString()}
              subtitle="need restocking soon"
              icon={AlertTriangle}
              accent="amber"
            />
            <StatCard
              index={3}
              label="Out of Stock"
              value={data.outOfStockCount.toLocaleString()}
              subtitle="require attention"
              icon={XCircle}
              accent="red"
            />
          </>
        ) : (
          <div className="col-span-full rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Unable to load dashboard stats.{' '}
            <button
              type="button"
              onClick={reload}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Try again
            </button>
          </div>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {loading ? (
          <>
            <ChartCardSkeleton />
            <ChartCardSkeleton />
          </>
        ) : data ? (
          <>
            <SalesVsPurchasesChart data={data.ordersTrend} />
            <CategoryPieChart data={data.inventoryByCategory} />
          </>
        ) : null}
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {loading ? (
          <>
            <ChartCardSkeleton />
            <ChartCardSkeleton />
          </>
        ) : data ? (
          <>
            <LowStockTable products={data.lowStockProducts} />
            <RecentOrdersList orders={data.recentOrders} />
          </>
        ) : null}
      </div>

      {/* Secondary stats strip */}
      {data && !loading && (
        <Card className="border-0 shadow-sm">
          <CardContent className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShoppingCart className="size-3.5" />
                Total Orders
              </div>
              <p className="text-lg font-semibold text-foreground">
                {data.totalOrders.toLocaleString()}
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Activity className="size-3.5" />
                Pending Orders
              </div>
              <p className="text-lg font-semibold text-foreground">
                {data.pendingOrders.toLocaleString()}
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Boxes className="size-3.5" />
                Suppliers
              </div>
              <p className="text-lg font-semibold text-foreground">
                {data.totalSuppliers.toLocaleString()}
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Package className="size-3.5" />
                Warehouses
              </div>
              <p className="text-lg font-semibold text-foreground">
                {data.totalWarehouses.toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
