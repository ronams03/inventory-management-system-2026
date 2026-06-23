'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  Phone,
  MapPin,
  Clock,
  Shield,
  Check,
  Loader2,
  RefreshCw,
  Camera,
  KeyRound,
  UserCircle,
  Activity,
  Package,
  ShoppingCart,
  CalendarDays,
} from 'lucide-react'
import { motion } from 'framer-motion'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  useProfile,
  AVATAR_COLORS,
  avatarColorClasses,
  initialsFromName,
} from '@/lib/profile-store'
import { TIMEZONES } from '@/lib/settings-store'
import { cn } from '@/lib/utils'

/* ---------- Activity stat card ---------- */
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  delay,
  loading,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  sub?: string
  delay: number
  loading?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: 'easeOut' }}
    >
      <Card className="border-0 shadow-sm card-glow p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{label}</p>
            {loading ? (
              <Skeleton className="mt-1 h-6 w-20" />
            ) : (
              <p className="truncate text-xl font-semibold text-foreground">
                {value}
              </p>
            )}
            {sub && <p className="truncate text-[11px] text-muted-foreground">{sub}</p>}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

/* ---------- Avatar preview ---------- */
function AvatarPreview({
  name,
  color,
  size = 'lg',
}: {
  name: string
  color: string
  size?: 'lg' | 'md'
}) {
  const dims = size === 'lg' ? 'size-20' : 'size-10'
  const text = size === 'lg' ? 'text-2xl' : 'text-xs'
  return (
    <Avatar className={cn(dims, 'ring-2 ring-border/60 shadow-sm')}>
      <AvatarFallback
        className={cn('font-semibold', text, avatarColorClasses(color))}
      >
        {initialsFromName(name) || 'U'}
      </AvatarFallback>
    </Avatar>
  )
}

export default function ProfileView() {
  const { profile, setProfile } = useProfile()
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  // Local form state (edit buffer)
  const [form, setForm] = React.useState(profile)
  const [saving, setSaving] = React.useState(false)

  // Password form
  const [pw, setPw] = React.useState({ current: '', next: '', confirm: '' })
  const [pwSaving, setPwSaving] = React.useState(false)

  // Activity stats from dashboard endpoint
  const [stats, setStats] = React.useState<{
    totalProducts: number
    totalOrders: number
  } | null>(null)
  const [statsLoading, setStatsLoading] = React.useState(true)

  React.useEffect(() => {
    // Sync form when profile hydrates
    setForm(profile)
  }, [profile])

  React.useEffect(() => {
    let active = true
    setStatsLoading(true)
    fetch('/api/dashboard/stats')
      .then((r) => r.json())
      .then((d) => {
        if (active)
          setStats({
            totalProducts: d.totalProducts ?? 0,
            totalOrders: d.totalOrders ?? 0,
          })
      })
      .catch(() => {
        if (active) setStats({ totalProducts: 0, totalOrders: 0 })
      })
      .finally(() => active && setStatsLoading(false))
    return () => {
      active = false
    }
  }, [])

  const onField = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v }))

  const handleSavePersonal = () => {
    setSaving(true)
    // Simulate async persistence (zustand persist writes synchronously to localStorage)
    setTimeout(() => {
      setProfile({
        name: form.name.trim() || 'Admin User',
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role.trim(),
        bio: form.bio,
        location: form.location.trim(),
        timezone: form.timezone,
        avatarColor: form.avatarColor,
      })
      setSaving(false)
      toast.success('Profile updated', {
        description: 'Your personal information has been saved.',
      })
    }, 450)
  }

  const handleAvatarColor = (key: string) => {
    setForm((f) => ({ ...f, avatarColor: key }))
    setProfile({ avatarColor: key })
    toast.success('Avatar updated')
  }

  const handlePassword = () => {
    if (!pw.current) {
      toast.error('Enter your current password')
      return
    }
    if (pw.next.length < 8) {
      toast.error('Password too short', {
        description: 'Use at least 8 characters.',
      })
      return
    }
    if (pw.next !== pw.confirm) {
      toast.error('Passwords do not match')
      return
    }
    setPwSaving(true)
    setTimeout(() => {
      setProfile({ passwordChangedAt: new Date().toISOString() })
      setPw({ current: '', next: '', confirm: '' })
      setPwSaving(false)
      toast.success('Password updated', {
        description: 'Your password has been changed successfully.',
      })
    }, 600)
  }

  const dirty =
    JSON.stringify({
      name: form.name,
      email: form.email,
      phone: form.phone,
      role: form.role,
      bio: form.bio,
      location: form.location,
      timezone: form.timezone,
    }) !==
    JSON.stringify({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      role: profile.role,
      bio: profile.bio,
      location: profile.location,
      timezone: profile.timezone,
    })

  const display = mounted ? profile : { ...profile, name: 'Admin User' }
  const memberSince = mounted ? format(new Date(profile.memberSince), 'MMM d, yyyy') : '—'
  const lastLogin = mounted
    ? format(new Date(profile.lastLogin), 'MMM d, yyyy · h:mm a')
    : '—'
  const pwChanged = profile.passwordChangedAt
    ? format(new Date(profile.passwordChangedAt), 'MMM d, yyyy')
    : 'Never'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Profile
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your personal information, avatar, and security settings.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="border-0 bg-muted hover:bg-muted/70"
          onClick={() => {
            setForm(profile)
            toast.info('Changes discarded')
          }}
        >
          <RefreshCw className="size-4" />
          Reset
        </Button>
      </div>

      {/* Activity stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Package}
          label="Products Managed"
          value={stats ? String(stats.totalProducts) : '—'}
          loading={statsLoading}
          delay={0.05}
        />
        <StatCard
          icon={ShoppingCart}
          label="Orders Processed"
          value={stats ? String(stats.totalOrders) : '—'}
          loading={statsLoading}
          delay={0.1}
        />
        <StatCard
          icon={CalendarDays}
          label="Member Since"
          value={memberSince}
          sub="StockPilot team"
          delay={0.15}
        />
        <StatCard
          icon={Activity}
          label="Last Login"
          value={mounted ? format(new Date(profile.lastLogin), 'MMM d') : '—'}
          sub={mounted ? format(new Date(profile.lastLogin), 'h:mm a') : ''}
          delay={0.2}
        />
      </div>

      {/* Main two-column layout */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: profile summary (sticky) */}
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-sm overflow-hidden">
            <div className="panel-cool h-24 w-full" />
            <div className="-mt-12 flex flex-col items-center px-6 pb-6 text-center">
              <div className="rounded-full ring-4 ring-card">
                <AvatarPreview name={display.name} color={profile.avatarColor} />
              </div>
              <h2 className="mt-3 text-lg font-semibold text-foreground">
                {display.name}
              </h2>
              <p className="text-sm text-muted-foreground">{display.email}</p>
              <Badge className="mt-2 border-0 bg-primary/15 text-primary">
                <Shield className="mr-1 size-3" />
                {display.role}
              </Badge>

              <Separator className="my-4" />

              <div className="w-full space-y-2.5 text-left text-sm">
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <Phone className="size-4 shrink-0" />
                  <span className="truncate text-foreground">
                    {display.phone || '—'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <MapPin className="size-4 shrink-0" />
                  <span className="truncate text-foreground">
                    {display.location || '—'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <Clock className="size-4 shrink-0" />
                  <span className="truncate text-foreground">
                    {display.timezone}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right: editable sections */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal information */}
          <Card className="border-0 shadow-sm p-6">
            <div className="mb-5 flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <UserCircle className="size-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Personal Information
                </h3>
                <p className="text-xs text-muted-foreground">
                  Update your account details and contact info.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="p-name" className="text-xs">Full name</Label>
                <Input
                  id="p-name"
                  value={form.name}
                  onChange={(e) => onField('name', e.target.value)}
                  className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-email" className="text-xs">Email address</Label>
                <Input
                  id="p-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => onField('email', e.target.value)}
                  className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-phone" className="text-xs">Phone</Label>
                <Input
                  id="p-phone"
                  value={form.phone}
                  onChange={(e) => onField('phone', e.target.value)}
                  className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-role" className="text-xs">Role</Label>
                <Input
                  id="p-role"
                  value={form.role}
                  onChange={(e) => onField('role', e.target.value)}
                  className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-location" className="text-xs">Location</Label>
                <Input
                  id="p-location"
                  value={form.location}
                  onChange={(e) => onField('location', e.target.value)}
                  className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Timezone</Label>
                <Select
                  value={form.timezone}
                  onValueChange={(v) => onField('timezone', v)}
                >
                  <SelectTrigger className="border-0 bg-muted shadow-none focus:ring-1 focus:ring-primary">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz} value={tz}>
                        {tz.replace(/_/g, ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="p-bio" className="text-xs">Bio</Label>
                <Textarea
                  id="p-bio"
                  rows={3}
                  value={form.bio}
                  onChange={(e) => onField('bio', e.target.value)}
                  className="resize-none border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Changes are saved locally and reflected across the app.
              </p>
              <Button
                onClick={handleSavePersonal}
                disabled={saving || !dirty}
                className="gap-1.5"
              >
                {saving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </Card>

          {/* Avatar customization */}
          <Card className="border-0 shadow-sm p-6">
            <div className="mb-5 flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Camera className="size-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">Avatar</h3>
                <p className="text-xs text-muted-foreground">
                  Pick an accent color for your initials avatar.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 flex-wrap">
              <AvatarPreview name={form.name} color={form.avatarColor} />
              <div className="flex flex-wrap gap-2.5">
                {AVATAR_COLORS.map((c) => {
                  const active = form.avatarColor === c.key
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => handleAvatarColor(c.key)}
                      title={c.label}
                      className={cn(
                        'flex size-10 items-center justify-center rounded-xl text-sm font-semibold transition-all',
                        c.classes,
                        active
                          ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-105'
                          : 'opacity-70 hover:opacity-100 hover:scale-105'
                      )}
                    >
                      {active ? (
                        <Check className="size-4" />
                      ) : (
                        initialsFromName(form.name)
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </Card>

          {/* Security */}
          <Card className="border-0 shadow-sm p-6">
            <div className="mb-5 flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <KeyRound className="size-4" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-foreground">
                  Security
                </h3>
                <p className="text-xs text-muted-foreground">
                  Change your password. Last changed: <span className="font-medium text-foreground">{pwChanged}</span>.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="pw-current" className="text-xs">Current password</Label>
                <Input
                  id="pw-current"
                  type="password"
                  value={pw.current}
                  onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))}
                  className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pw-next" className="text-xs">New password</Label>
                <Input
                  id="pw-next"
                  type="password"
                  value={pw.next}
                  onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))}
                  placeholder="Min. 8 characters"
                  className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pw-confirm" className="text-xs">Confirm password</Label>
                <Input
                  id="pw-confirm"
                  type="password"
                  value={pw.confirm}
                  onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
                  className="border-0 bg-muted shadow-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Use a strong, unique password of at least 8 characters.
              </p>
              <Button
                onClick={handlePassword}
                disabled={pwSaving || (!pw.current && !pw.next && !pw.confirm)}
                variant="outline"
                className="gap-1.5 border-0 bg-muted hover:bg-muted/70"
              >
                {pwSaving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Shield className="size-4" />
                )}
                {pwSaving ? 'Updating…' : 'Update password'}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
