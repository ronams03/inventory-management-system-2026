// Shared API types used across frontend views

export type ProductStatus = "ACTIVE" | "LOW_STOCK" | "OUT_OF_STOCK" | "INACTIVE";
export type OrderType = "PURCHASE" | "SALE" | "TRANSFER";
export type OrderStatus = "PENDING" | "COMPLETED" | "CANCELLED";

export interface Category {
  id: string;
  name: string;
  description?: string | null;
  color?: string | null;
  createdAt: string;
  _count?: { products: number };
}

export interface Supplier {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  createdAt: string;
  _count?: { products: number };
}

export interface Warehouse {
  id: string;
  name: string;
  location?: string | null;
  capacity: number;
  createdAt: string;
  _count?: { products: number };
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description?: string | null;
  categoryId?: string | null;
  category?: Category | null;
  supplierId?: string | null;
  supplier?: Supplier | null;
  warehouseId?: string | null;
  warehouse?: Warehouse | null;
  cost: number;
  price: number;
  unit: string;
  quantity: number;
  reorderLevel: number;
  status: ProductStatus;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  type: OrderType;
  supplierId?: string | null;
  supplier?: Supplier | null;
  productId?: string | null;
  product?: Product | null;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: OrderStatus;
  note?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProducts: number;
  totalStockValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalOrders: number;
  pendingOrders: number;
  totalSuppliers: number;
  totalWarehouses: number;
  inventoryByCategory: { name: string; value: number; color: string }[];
  inventoryByStatus: { name: string; value: number }[];
  ordersTrend: { date: string; purchase: number; sale: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
  recentOrders: (Order & { product?: Product | null })[];
  lowStockProducts: Product[];
}
