import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";
    const search = searchParams.get("search")?.trim() || "";

    const where: Prisma.OrderWhereInput = {};
    if (type) where.type = type;
    if (status) where.status = status;
    if (search) {
      // Note: SQLite's LIKE (used by Prisma `contains`) is case-insensitive
      // for ASCII by default, so `mode: "insensitive"` is not required here.
      where.orderNumber = { contains: search };
    }

    const orders = await db.order.findMany({
      where,
      include: {
        product: true,
        supplier: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      orderNumber,
      type,
      supplierId,
      productId,
      quantity,
      unitPrice,
      totalAmount,
      status,
      note,
    } = body ?? {};

    if (type && typeof type !== "string") {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    const qty = quantity !== undefined ? Number(quantity) : 1;
    const price = unitPrice !== undefined ? Number(unitPrice) : 0;
    const total =
      totalAmount !== undefined && totalAmount !== null
        ? Number(totalAmount)
        : qty * price;

    const finalOrderNumber =
      orderNumber && String(orderNumber).trim().length > 0
        ? String(orderNumber).trim()
        : `ORD-${Date.now()}`;

    const order = await db.order.create({
      data: {
        orderNumber: finalOrderNumber,
        type: type ?? "PURCHASE",
        supplierId: supplierId || null,
        productId: productId || null,
        quantity: qty,
        unitPrice: price,
        totalAmount: total,
        status: status ?? "PENDING",
        note: note ?? null,
      },
      include: {
        product: true,
        supplier: true,
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "Order with this order number already exists" },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
