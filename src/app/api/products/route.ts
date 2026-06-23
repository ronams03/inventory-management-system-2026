import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

type ProductStatus = "ACTIVE" | "LOW_STOCK" | "OUT_OF_STOCK" | "INACTIVE";

function deriveStatus(quantity: number, reorderLevel: number): ProductStatus {
  if (quantity === 0) return "OUT_OF_STOCK";
  if (quantity <= reorderLevel) return "LOW_STOCK";
  return "ACTIVE";
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";
    const supplier = searchParams.get("supplier")?.trim() || "";
    const warehouse = searchParams.get("warehouse")?.trim() || "";

    const where: Prisma.ProductWhereInput = {};

    if (search) {
      // Note: SQLite's LIKE (used by Prisma `contains`) is case-insensitive
      // for ASCII by default, so `mode: "insensitive"` is not required here.
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
      ];
    }
    if (category) where.categoryId = category;
    if (status) where.status = status;
    if (supplier) where.supplierId = supplier;
    if (warehouse) where.warehouseId = warehouse;

    const products = await db.product.findMany({
      where,
      include: {
        category: true,
        supplier: true,
        warehouse: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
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

    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }
    if (!sku || typeof sku !== "string" || sku.trim() === "") {
      return NextResponse.json(
        { error: "SKU is required" },
        { status: 400 }
      );
    }

    const qty = quantity !== undefined ? Number(quantity) : 0;
    const reorder = reorderLevel !== undefined ? Number(reorderLevel) : 10;
    const finalStatus: ProductStatus =
      status && typeof status === "string"
        ? (status as ProductStatus)
        : deriveStatus(qty, reorder);

    const product = await db.product.create({
      data: {
        name: name.trim(),
        sku: sku.trim(),
        description: description ?? null,
        categoryId: categoryId || null,
        supplierId: supplierId || null,
        warehouseId: warehouseId || null,
        cost: cost !== undefined ? Number(cost) : 0,
        price: price !== undefined ? Number(price) : 0,
        unit: unit ?? "pcs",
        quantity: qty,
        reorderLevel: reorder,
        status: finalStatus,
        imageUrl: imageUrl ?? null,
      },
      include: {
        category: true,
        supplier: true,
        warehouse: true,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "Product with this SKU already exists" },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
