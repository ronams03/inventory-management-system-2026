'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { useTheme } from 'next-themes'
import { motion } from 'framer-motion'
import {
  Sun,
  Moon,
  Monitor,
  Check,
  Bell,
  Palette,
  Boxes,
  UserCog,
  AlertTriangle,
  Loader2,
  RotateCcw,
  Trash2,
  LogOut,
  Mail,
  ShoppingCart,
  TrendingDown,
  FileText,
  BellRing,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  useSettings,
  CURRENCIES,
} from '@/lib/settings-store'
import { useProfile } from '@/lib/profile-store'
import { useSection } from '@/lib/store'
import { cn } from '@/lib/utils'

/* ---------- Theme option card ---------- */
function ThemeOption({
  value,
  label,
  description,
  icon: Icon,
  active,
  onClick,
}: {
  value: string
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group relative flex flex-col items-start gap-3 rounded-xl p-4 text-left transition-all',
        'border-0 bg-muted hover:bg-muted/70',
        active && 'ring-2 ring-primary bg-primary/5'
      )}
    >
      <div
        className={cn(
          'flex size-10 items-center justify-center rounded-lg transition-colors',
          active ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground'
        )}
      >
        <Icon className="size-5" />
      </div>
      <div className="space-y-0.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">{label}</span>
          {active && (
            <Check className="size-3.5 text-primary" />
          )}
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </button>
  )
}

/* ---------- Notification row ---------- */
function NotifRow({
  icon: Icon,
  title,
  description,
  checked,
  onToggle,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  checked: boolean
  onToggle: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onToggle} />
    </div>
  )
}

export default function SettingsView() {
  const { settings, setSettings, resetSettings } = useSettings()
  const { resetProfile } = useProfile()
  const { setSection } = useSection()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  // Inventory defaults local buffer (saved on button)
  const [inv, setInv] = React.useState({
    defaultReorderLevel: settings.defaultReorderLevel,
    defaultUnit: settings.defaultUnit,
    currency: settings.currency,
    lowStockThreshold: settings.lowStockThreshold,
  })
  const [invSaving, setInvSaving] = React.useState(false)

  React.useEffect(() => {
    setInv({
      defaultReorderLevel: settings.defaultReorderLevel,
      defaultUnit: settings.defaultUnit,
      currency: settings.currency,
      lowStockThreshold: settings.lowStockThreshold,
    })
  }, [settings])

  const invDirty =
    inv.defaultReorderLevel !== settings.defaultReorderLevel ||
    inv.defaultUnit !== settings.defaultUnit ||
    inv.currency !== settings.currency ||
    inv.lowStockThreshold !== settings.lowStockThreshold

  const handleThemeChange = (v: 'light' | 'dark' | 'system') => {
    setTheme(v)
    toast.success(`Theme set to ${v}`, {
      description:
        v === 'system'
          ? 'Follows your system preference.'
          : `Switched to ${v} mode.`,
    })
  }

  const handleNotifToggle = (
    key:
      | 'notifLowStock'
      | 'notifNewOrders'
      | 'notifOrderStatus'
      | 'notifEmailDigest'
      | 'notifWeeklyReport',
    v: boolean
  ) => {
    setSettings({ [key]: v } as any)
  }

  const handleSaveInventory = () => {
    setInvSaving(true)
    setTimeout(() => {
      setSettings({
        defaultReorderLevel: Number(inv.defaultReorderLevel) || 0,
        defaultUnit: inv.defaultUnit.trim() || 'pcs',
        currency: inv.currency,
        lowStockThreshold: Number(inv.lowStockThreshold) || 0,
      })
      setInvSaving(false)
      toast.success('Inventory defaults saved')
    }, 450)
  }

  const handleResetAll = () => {
    resetSettings()
    resetProfile()
    setTheme('dark')
    toast.success('All settings reset to defaults')
  }

  const handleClearLocal = () => {
    try {
      window.localStorage.removeItem('stockpilot-profile')
      window.localStorage.removeItem('stockpilot-settings')
      window.localStorage.removeItem('theme')
    } catch {}
    resetSettings()
    resetProfile()
    toast.success('Local data cleared', {
      description: 'Reloading the app…',
    })
    setTimeout(() => window.location.reload(), 800)
  }

  const activeTheme = mounted ? (theme ?? 'system') : 'dark'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure appearance, notifications, and inventory defaults. Changes are saved locally.
        </p>
      </div>

      <Tabs defaultValue="appearance" className="space-y-6">
        <TabsList className="border-0 bg-muted p-1">
          <TabsTrigger value="appearance" className="gap-1.5">
            <Palette className="size-3.5" />
            <span className="hidden sm:inline">Appearance</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5">
            <Bell className="size-3.5" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="inventory" className="gap-1.5">
            <Boxes className="size-3.5" />
            <span className="hidden sm:inline">Inventory</span>
          </TabsTrigger>
          <TabsTrigger value="account" className="gap-1.5">
            <UserCog className="size-3.5" />
            <span className="hidden sm:inline">Account</span>
          </TabsTrigger>
        </TabsList>

        {/* ============ Appearance ============ */}
        <TabsContent value="appearance" className="space-y-6 mt-0">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Card className="border-0 shadow-sm p-6">
              <div className="mb-5 flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Palette className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Theme</h3>
                  <p className="text-xs text-muted-foreground">
                    Choose how StockPilot looks. Currently{' '}
                    <span className="font-medium text-foreground">{mounted ? resolvedTheme : 'dark'}</span> mode.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <ThemeOption
                  value="light"
                  label="Light"
                  description="Bright and clean"
                  icon={Sun}
                  active={activeTheme === 'light'}
                  onClick={() => handleThemeChange('light')}
                />
                <ThemeOption
                  value="dark"
                  label="Dark"
                  description="Easy on the eyes"
                  icon={Moon}
                  active={activeTheme === 'dark'}
                  onClick={() => handleThemeChange('dark')}
                />
                <ThemeOption
                  value="system"
                  label="System"
                  description="Match your OS"
                  icon={Monitor}
                  active={activeTheme === 'system'}
                  onClick={() => handleThemeChange('system')}
                />
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05 }}
          >
            <Card className="border-0 shadow-sm p-6">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <UserCog className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Layout</h3>
                  <p className="text-xs text-muted-foreground">
                    Control interface density and sidebar behavior.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-border">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Boxes className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Compact density</p>
                      <p className="text-xs text-muted-foreground">
                        Reduce padding for a denser, information-rich layout.
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.density === 'compact'}
                    onCheckedChange={(v) =>
                      setSettings({ density: v ? 'compact' : 'comfortable' })
                    }
                  />
                </div>
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Monitor className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Sidebar open by default</p>
                      <p className="text-xs text-muted-foreground">
                        Expand the sidebar automatically on desktop load.
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.sidebarDefaultOpen}
                    onCheckedChange={(v) => setSettings({ sidebarDefaultOpen: v })}
                  />
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* ============ Notifications ============ */}
        <TabsContent value="notifications" className="mt-0">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Card className="border-0 shadow-sm p-6">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <BellRing className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Notification preferences
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Choose which events trigger in-app and email alerts.
                  </p>
                </div>
              </div>

              <Separator className="mb-2" />

              <div className="divide-y divide-border">
                <NotifRow
                  icon={TrendingDown}
                  title="Low stock alerts"
                  description="Get notified when a product drops below its reorder level."
                  checked={settings.notifLowStock}
                  onToggle={(v) => handleNotifToggle('notifLowStock', v)}
                />
                <NotifRow
                  icon={ShoppingCart}
                  title="New orders"
                  description="Alert me when a new purchase, sale, or transfer is created."
                  checked={settings.notifNewOrders}
                  onToggle={(v) => handleNotifToggle('notifNewOrders', v)}
                />
                <NotifRow
                  icon={Bell}
                  title="Order status changes"
                  description="Notify on order completion or cancellation."
                  checked={settings.notifOrderStatus}
                  onToggle={(v) => handleNotifToggle('notifOrderStatus', v)}
                />
                <NotifRow
                  icon={Mail}
                  title="Email digest"
                  description="A daily summary of inventory activity in your inbox."
                  checked={settings.notifEmailDigest}
                  onToggle={(v) => handleNotifToggle('notifEmailDigest', v)}
                />
                <NotifRow
                  icon={FileText}
                  title="Weekly report"
                  description="A weekly stock health and sales performance report."
                  checked={settings.notifWeeklyReport}
                  onToggle={(v) => handleNotifToggle('notifWeeklyReport', v)}
                />
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                <Bell className="size-3.5 shrink-0" />
                Notification toggles are saved instantly to your local preferences.
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* ============ Inventory ============ */}
        <TabsContent value="inventory" className="mt-0">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Card className="border-0 shadow-sm p-6">
              <div className="mb-5 flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Boxes className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Inventory defaults
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Default values used when creating new products and orders.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="i-reorder" className="text-xs">Default reorder level</Label>
                  <Input
                    id="i-reorder"
                    type="number"
                    min={0}
                    value={inv.defaultReorderLevel}
                    onChange={(e) =>
                      setInv((s) => ({ ...s, defaultReorderLevel: Number(e.target.value) }))
                    }
                    className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="i-unit" className="text-xs">Default unit</Label>
                  <Input
                    id="i-unit"
                    value={inv.defaultUnit}
                    onChange={(e) =>
                      setInv((s) => ({ ...s, defaultUnit: e.target.value }))
                    }
                    className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="i-threshold" className="text-xs">Low stock threshold (%)</Label>
                  <Input
                    id="i-threshold"
                    type="number"
                    min={0}
                    value={inv.lowStockThreshold}
                    onChange={(e) =>
                      setInv((s) => ({ ...s, lowStockThreshold: Number(e.target.value) }))
                    }
                    className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Currency</Label>
                  <Select
                    value={inv.currency}
                    onValueChange={(v) => setInv((s) => ({ ...s, currency: v }))}
                  >
                    <SelectTrigger className="border-0 bg-muted shadow-none focus:ring-1 focus:ring-primary">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Check className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Auto status updates</p>
                    <p className="text-xs text-muted-foreground">
                      Automatically mark products as low/out of stock based on quantity.
                    </p>
                  </div>
                </div>
                <Switch
                  checked={settings.autoStatusUpdate}
                  onCheckedChange={(v) => setSettings({ autoStatusUpdate: v })}
                />
              </div>

              <Separator className="my-5" />

              <div className="flex items-center justify-end gap-3">
                <Button
                  variant="outline"
                  className="border-0 bg-muted hover:bg-muted/70"
                  onClick={() => {
                    setInv({
                      defaultReorderLevel: settings.defaultReorderLevel,
                      defaultUnit: settings.defaultUnit,
                      currency: settings.currency,
                      lowStockThreshold: settings.lowStockThreshold,
                    })
                    toast.info('Reverted')
                  }}
                >
                  <RotateCcw className="size-4" />
                  Revert
                </Button>
                <Button
                  onClick={handleSaveInventory}
                  disabled={invSaving || !invDirty}
                  className="gap-1.5"
                >
                  {invSaving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Check className="size-4" />
                  )}
                  {invSaving ? 'Saving…' : 'Save defaults'}
                </Button>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* ============ Account ============ */}
        <TabsContent value="account" className="mt-0 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Card className="border-0 shadow-sm p-6">
              <div className="mb-5 flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <UserCog className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Account</h3>
                  <p className="text-xs text-muted-foreground">
                    Manage your account details and session.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  onClick={() => setSection('profile')}
                  className="flex items-center gap-3 rounded-xl border-0 bg-muted p-4 text-left transition-colors hover:bg-muted/70"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <UserCog className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Edit profile</p>
                    <p className="text-xs text-muted-foreground">Name, email, avatar</p>
                  </div>
                </button>
                <button
                  onClick={() => {
                    toast.success('Signed out', {
                      description: 'Session cleared (demo).',
                    })
                  }}
                  className="flex items-center gap-3 rounded-xl border-0 bg-muted p-4 text-left transition-colors hover:bg-muted/70"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <LogOut className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Sign out</p>
                    <p className="text-xs text-muted-foreground">End your current session</p>
                  </div>
                </button>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05 }}
          >
            <Card className="border-0 shadow-sm p-6 ring-1 ring-destructive/10">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                  <AlertTriangle className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Danger zone</h3>
                  <p className="text-xs text-muted-foreground">
                    Irreversible actions. Proceed with caution.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4 rounded-xl bg-muted/60 p-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">Reset to defaults</p>
                    <p className="text-xs text-muted-foreground">
                      Restore all settings and profile info to factory defaults.
                    </p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" className="border-0 bg-background hover:bg-muted gap-1.5">
                        <RotateCcw className="size-4" />
                        Reset
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Reset all settings?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This restores your profile and all preferences to their default values. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleResetAll}
                          className="bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          Yes, reset
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl bg-destructive/5 p-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">Clear local data</p>
                    <p className="text-xs text-muted-foreground">
                      Wipe all locally-stored preferences and reload the app.
                    </p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="gap-1.5">
                        <Trash2 className="size-4" />
                        Clear
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Clear all local data?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This removes your profile, settings, and theme from this browser. The database (products, orders, etc.) is not affected. The page will reload afterwards.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleClearLocal}
                          className="bg-destructive text-white hover:bg-destructive/90"
                        >
                          Yes, clear everything
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>

      {/* Footer hint */}
      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <Badge variant="outline" className="border-0 bg-muted">v1.0.0</Badge>
        Preferences stored locally via <code className="rounded bg-muted px-1.5 py-0.5">localStorage</code>
      </div>
    </div>
  )
}
