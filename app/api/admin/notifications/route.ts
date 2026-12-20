import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { apiError, requireAdmin } from "@/lib/api";

export async function GET() {
  try {
    await requireAdmin();
    const newRows = await db
      .select({ id: orders.id, orderNumber: orders.orderNumber, createdAt: orders.createdAt })
      .from(orders)
      .where(eq(orders.status, "NEW"))
      .orderBy(desc(orders.createdAt))
      .limit(20);
    const latest = newRows[0] ?? null;
    return NextResponse.json({
      newCount: newRows.length,
      latest: latest
        ? {
            id: latest.id,
            orderNumber: latest.orderNumber,
            createdAt: latest.createdAt.toISOString(),
            total: newRows.length,
          }
        : null,
    });
  } catch (error) {
    return apiError(error);
  }
}
