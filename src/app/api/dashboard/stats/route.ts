import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const DEFAULT_CATEGORY_COLOR = "#3b82f6"; // blue

function formatDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export async function GET() {
  try {
    // Run independent count queries in parallel
    const [
      totalProducts,
      lowStockCount,
      outOfStockCount,
      totalOrders,
      pendingOrders,
      totalSuppliers,
      totalWarehouses,
      products,
      categories,
      orders,
      statusCounts,
      recentOrders,
      lowStockProducts,
    ] = await Promise.all([
      db.product.count(),
      db.product.count({ where: { status: "LOW_STOCK" } }),
      db.product.count({ where: { status: "OUT_OF_STOCK" } }),
      db.order.count(),
      db.order.count({ where: { status: "PENDING" } }),
      db.supplier.count(),
      db.warehouse.count(),
      db.product.findMany({
        select: {
          quantity: true,
          cost: true,
          categoryId: true,
          name: true,
          status: true,
        },
      }),
      db.category.findMany({
        select: { id: true, name: true, color: true },
      }),
      db.order.findMany({
        select: {
          createdAt: true,
          type: true,
          totalAmount: true,
          quantity: true,
          productId: true,
        },
      }),
      db.product.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
      db.order.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { product: true },
      }),
      db.product.findMany({
        where: {
          status: { in: ["LOW_STOCK", "OUT_OF_STOCK"] },
        },
        orderBy: { quantity: "asc" },
        take: 8,
        include: {
          category: true,
          supplier: true,
          warehouse: true,
        },
      }),
    ]);

    // totalStockValue
    const totalStockValue = products.reduce(
      (sum, p) => sum + p.quantity * p.cost,
      0
    );

    // inventoryByCategory
    const categoryMap = new Map<
      string,
      { name: string; value: number; color: string }
    >();
    for (const c of categories) {
      categoryMap.set(c.id, {
        name: c.name,
        value: 0,
        color: c.color ?? DEFAULT_CATEGORY_COLOR,
      });
    }
    let uncategorizedValue = 0;
    for (const p of products) {
      if (p.categoryId && categoryMap.has(p.categoryId)) {
        const entry = categoryMap.get(p.categoryId)!;
        entry.value += p.quantity;
      } else {
        uncategorizedValue += p.quantity;
      }
    }
    const inventoryByCategory = Array.from(categoryMap.values());
    if (uncategorizedValue > 0) {
      inventoryByCategory.push({
        name: "Uncategorized",
        value: uncategorizedValue,
        color: DEFAULT_CATEGORY_COLOR,
      });
    }

    // inventoryByStatus
    const statusMap = new Map<string, number>();
    for (const s of statusCounts) {
      statusMap.set(s.status, s._count.status);
    }
    const inventoryByStatus = (
      ["ACTIVE", "LOW_STOCK", "OUT_OF_STOCK", "INACTIVE"] as const
    ).map((name) => ({
      name,
      value: statusMap.get(name) ?? 0,
    }));

    // ordersTrend — last 14 calendar days
    const today = new Date();
    const days: Date[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - i
      );
      days.push(d);
    }
    const ordersTrend = days.map((day) => {
      let purchase = 0;
      let sale = 0;
      for (const o of orders) {
        if (isSameDay(day, o.createdAt)) {
          if (o.type === "PURCHASE") purchase += o.totalAmount;
          else if (o.type === "SALE") sale += o.totalAmount;
        }
      }
      return { date: formatDateString(day), purchase, sale };
    });

    // topProducts — top 5 by sum of SALE order quantity
    const productAgg = new Map<
      string,
      { quantity: number; revenue: number }
    >();
    const productNameMap = new Map<string, string>();
    for (const p of products) productNameMap.set(p.name, p.name);
    // fetch product names for orders that reference products
    const productIdsInOrders = new Set<string>();
    for (const o of orders) {
      if (o.type === "SALE" && o.productId) productIdsInOrders.add(o.productId);
    }
    const saleProducts = await db.product.findMany({
      where: { id: { in: Array.from(productIdsInOrders) } },
      select: { id: true, name: true },
    });
    for (const p of saleProducts) productNameMap.set(p.id, p.name);

    for (const o of orders) {
      if (o.type !== "SALE" || !o.productId) continue;
      const existing = productAgg.get(o.productId) ?? {
        quantity: 0,
        revenue: 0,
      };
      existing.quantity += o.quantity;
      existing.revenue += o.totalAmount;
      productAgg.set(o.productId, existing);
    }
    const topProducts = Array.from(productAgg.entries())
      .map(([pid, agg]) => ({
        name: productNameMap.get(pid) ?? "Unknown",
        quantity: agg.quantity,
        revenue: agg.revenue,
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const stats = {
      totalProducts,
      totalStockValue,
      lowStockCount,
      outOfStockCount,
      totalOrders,
      pendingOrders,
      totalSuppliers,
      totalWarehouses,
      inventoryByCategory,
      inventoryByStatus,
      ordersTrend,
      topProducts,
      recentOrders,
      lowStockProducts,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("GET /api/dashboard/stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
