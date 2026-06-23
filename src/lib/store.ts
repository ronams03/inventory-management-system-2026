import { create } from "zustand";

export type Section =
  | "dashboard"
  | "products"
  | "inventory"
  | "categories"
  | "suppliers"
  | "warehouses"
  | "orders"
  | "profile"
  | "settings";

interface SectionState {
  section: Section;
  setSection: (s: Section) => void;
}

export const useSection = create<SectionState>((set) => ({
  section: "dashboard",
  setSection: (section) => set({ section }),
}));

export const SECTION_LABELS: Record<Section, string> = {
  dashboard: "Dashboard",
  products: "Products",
  inventory: "Inventory",
  categories: "Categories",
  suppliers: "Suppliers",
  warehouses: "Warehouses",
  orders: "Orders",
  profile: "Profile",
  settings: "Settings",
};
