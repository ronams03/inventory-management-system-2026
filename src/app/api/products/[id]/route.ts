import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

type ProductStatus = "ACTIVE" | "LOW_STOCK" | "OUT_OF_STOCK" | "INACTIVE";

function deriveStatus(quantity: number, reorderLevel: number): ProductStatus {
  if (quantity === 0) return "OUT_OF_STOCK";
  if (quantity <= reorderLevel) return "LOW_STOCK";
  return "ACTIVE";
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await db.product.findUnique({
      where: { id },
      include: {
        category: true,
        supplier: true,
        warehouse: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch product" },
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

    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    const {
      name,
      sku,
      description,
      categoryId,
      supplierId,
      warehouseId,
      cost,
      price,
      unit,
      quantity,
      reorderLevel,
      status,
      imageUrl,
    } = body ?? {};

    const data: Prisma.ProductUpdateInput = {};

    if (name !== undefined) data.name = String(name).trim();
    if (sku !== undefined) data.sku = String(sku).trim();
    if (description !== undefined) data.description = description ?? null;
    if (categoryId !== undefined) {
      data.category = categoryId
        ? { connect: { id: categoryId } }
        : { disconnect: true };
    }
    if (supplierId !== undefined) {
      data.supplier = supplierId
        ? { connect: { id: supplierId } }
        : { disconnect: true };
    }
    if (warehouseId !== undefined) {
      data.warehouse = warehouseId
        ? { connect: { id: warehouseId } }
        : { disconnect: true };
    }
    if (cost !== undefined) data.cost = Number(cost);
    if (price !== undefined) data.price = Number(price);
    if (unit !== undefined) data.unit = unit;
    if (quantity !== undefined) data.quantity = Number(quantity);
    if (reorderLevel !== undefined) data.reorderLevel = Number(reorderLevel);
    if (imageUrl !== undefined) data.imageUrl = imageUrl ?? null;

    // Auto-derive status when status not explicitly provided AND
    // quantity/reorderLevel changed
    const statusProvided =
      status !== undefined && status !== null && status !== "";
    if (!statusProvided && (quantity !== undefined || reorderLevel !== undefined)) {
      const qty = quantity !== undefined ? Number(quantity) : existing.quantity;
      const reorder =
        reorderLevel !== undefined
          ? Number(reorderLevel)
          : existing.reorderLevel;
      data.status = deriveStatus(qty, reorder);
    } else if (statusProvided) {
      data.status = status as ProductStatus;
    }

    const updated = await db.product.update({
      where: { id },
      data,
      include: {
        category: true,
        supplier: true,
        warehouse: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/products/[id] error:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json(
          { error: "Product not found" },
          { status: 404 }
        );
      }
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "Product with this SKU already exists" },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { error: "Failed to update product" },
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

    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    await db.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json(
          { error: "Product not found" },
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
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
