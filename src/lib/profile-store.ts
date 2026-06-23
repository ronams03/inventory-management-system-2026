import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ProfileData {
  name: string;
  email: string;
  phone: string;
  role: string;
  bio: string;
  location: string;
  timezone: string;
  /** Tailwind-ish accent key used to tint the avatar. */
  avatarColor: string;
  /** ISO date string — when the account was created. */
  memberSince: string;
  /** ISO timestamp — last login. */
  lastLogin: string;
  /** ISO timestamp — when the password was last changed. */
  passwordChangedAt: string | null;
}

const defaultProfile: ProfileData = {
  name: "Admin User",
  email: "admin@stockpilot.io",
  phone: "+1 415 555 0190",
  role: "Inventory Administrator",
  bio: "Overseeing warehouse operations, stock health, and supplier relationships across all StockPilot facilities.",
  location: "San Francisco, CA",
  timezone: "America/Los_Angeles",
  avatarColor: "primary",
  memberSince: "2024-03-12T09:00:00.000Z",
  lastLogin: new Date().toISOString(),
  passwordChangedAt: null,
};

interface ProfileState {
  profile: ProfileData;
  setProfile: (p: Partial<ProfileData>) => void;
  resetProfile: () => void;
  touchLastLogin: () => void;
}

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      profile: defaultProfile,
      setProfile: (p) =>
        set((s) => ({ profile: { ...s.profile, ...p } })),
      resetProfile: () => set({ profile: defaultProfile }),
      touchLastLogin: () =>
        set((s) => ({
          profile: { ...s.profile, lastLogin: new Date().toISOString() },
        })),
    }),
    { name: "stockpilot-profile" }
  )
);

/** Avatar color options — mapped to Tailwind tint classes. */
export const AVATAR_COLORS: { key: string; label: string; classes: string }[] = [
  { key: "primary", label: "Blue", classes: "bg-primary/15 text-primary" },
  { key: "emerald", label: "Emerald", classes: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  { key: "violet", label: "Violet", classes: "bg-violet-500/15 text-violet-600 dark:text-violet-400" },
  { key: "amber", label: "Amber", classes: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  { key: "rose", label: "Rose", classes: "bg-rose-500/15 text-rose-600 dark:text-rose-400" },
  { key: "cyan", label: "Cyan", classes: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400" },
];

export function avatarColorClasses(key: string): string {
  return AVATAR_COLORS.find((c) => c.key === key)?.classes ?? AVATAR_COLORS[0].classes;
}

export function initialsFromName(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
