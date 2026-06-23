import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const warehouses = await db.warehouse.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(warehouses);
  } catch (error) {
    console.error("GET /api/warehouses error:", error);
    return NextResponse.json(
      { error: "Failed to fetch warehouses" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, location, capacity } = body ?? {};

    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    const warehouse = await db.warehouse.create({
      data: {
        name: name.trim(),
        location: location ?? null,
        capacity:
          capacity !== undefined && capacity !== null
            ? Number(capacity)
            : 0,
      },
      include: {
        _count: { select: { products: true } },
      },
    });

    return NextResponse.json(warehouse, { status: 201 });
  } catch (error) {
    console.error("POST /api/warehouses error:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "Warehouse already exists" },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { error: "Failed to create warehouse" },
      { status: 500 }
    );
  }
}
