import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Density = "comfortable" | "compact";

export interface SettingsData {
  density: Density;
  /** Sidebar default open on desktop. */
  sidebarDefaultOpen: boolean;
  // Notifications
  notifLowStock: boolean;
  notifNewOrders: boolean;
  notifOrderStatus: boolean;
  notifEmailDigest: boolean;
  notifWeeklyReport: boolean;
  // Inventory defaults
  defaultReorderLevel: number;
  defaultUnit: string;
  currency: string;
  lowStockThreshold: number;
  autoStatusUpdate: boolean;
}

const defaultSettings: SettingsData = {
  density: "comfortable",
  sidebarDefaultOpen: true,
  notifLowStock: true,
  notifNewOrders: true,
  notifOrderStatus: false,
  notifEmailDigest: false,
  notifWeeklyReport: true,
  defaultReorderLevel: 10,
  defaultUnit: "pcs",
  currency: "USD",
  lowStockThreshold: 15,
  autoStatusUpdate: true,
};

interface SettingsState {
  settings: SettingsData;
  setSettings: (s: Partial<SettingsData>) => void;
  resetSettings: () => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      setSettings: (s) =>
        set((state) => ({ settings: { ...state.settings, ...s } })),
      resetSettings: () => set({ settings: defaultSettings }),
    }),
    { name: "stockpilot-settings" }
  )
);

export const CURRENCIES = [
  { code: "USD", label: "US Dollar ($)" },
  { code: "EUR", label: "Euro (€)" },
  { code: "GBP", label: "British Pound (£)" },
  { code: "JPY", label: "Japanese Yen (¥)" },
  { code: "SGD", label: "Singapore Dollar (S$)" },
  { code: "INR", label: "Indian Rupee (₹)" },
];

export const TIMEZONES = [
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Asia/Kolkata",
  "Australia/Sydney",
  "UTC",
];
