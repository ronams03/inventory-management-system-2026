import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await db.order.findUnique({
      where: { id },
      include: {
        product: true,
        supplier: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("GET /api/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const existing = await db.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    const data: Prisma.OrderUpdateInput = {};

    if (orderNumber !== undefined) data.orderNumber = String(orderNumber).trim();
    if (type !== undefined) data.type = type;
    if (supplierId !== undefined) {
      data.supplier = supplierId
        ? { connect: { id: supplierId } }
        : { disconnect: true };
    }
    if (productId !== undefined) {
      data.product = productId
        ? { connect: { id: productId } }
        : { disconnect: true };
    }
    if (quantity !== undefined) data.quantity = Number(quantity);
    if (unitPrice !== undefined) data.unitPrice = Number(unitPrice);
    if (status !== undefined) data.status = status;
    if (note !== undefined) data.note = note ?? null;

    // Recalculate total if quantity/unitPrice changed and totalAmount not
    // explicitly provided
    if (
      totalAmount === undefined &&
      (quantity !== undefined || unitPrice !== undefined)
    ) {
      const qty = quantity !== undefined ? Number(quantity) : existing.quantity;
      const price =
        unitPrice !== undefined ? Number(unitPrice) : existing.unitPrice;
      data.totalAmount = qty * price;
    } else if (totalAmount !== undefined) {
      data.totalAmount = Number(totalAmount);
    }

    const updated = await db.order.update({
      where: { id },
      data,
      include: {
        product: true,
        supplier: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/orders/[id] error:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json(
          { error: "Order not found" },
          { status: 404 }
        );
      }
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "Order with this order number already exists" },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    await db.order.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/orders/[id] error:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json(
          { error: "Order not found" },
          { status: 404 }
        );
      }
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "Constraint violation" },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { error: "Failed to delete order" },
      { status: 500 }
    );
  }
}
