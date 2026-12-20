import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers, inventoryLogs, products } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { inventoryAdjustSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const session = await requireAdmin();
    const input = inventoryAdjustSchema.parse(await readJson(request));
    const productRows = await db.select().from(products).where(eq(products.id, input.productId)).limit(1);
    const product = productRows[0];
    if (!product) throw new ApiError(404, "Product not found.");

    let newStock: number;
    if (input.mode === "SET") {
      if (input.value < 0) throw new ApiError(400, "Stock cannot be negative.");
      newStock = input.value;
    } else {
      newStock = product.stockQuantity + input.value;
      if (newStock < 0) {
        throw new ApiError(400, `Stock cannot go below zero. Current stock is ${product.stockQuantity}.`);
      }
    }

    const adminRows = await db.select({ name: adminUsers.name }).from(adminUsers).where(eq(adminUsers.id, session.id)).limit(1);
    const actor = adminRows[0]?.name ?? "admin";
    const change = newStock - product.stockQuantity;
    const now = new Date();
    const threshold = input.lowStockThreshold ?? product.lowStockThreshold;

    const updated = await db.transaction(async (tx) => {
      const rows = await tx
        .update(products)
        .set({ stockQuantity: newStock, lowStockThreshold: threshold, updatedAt: now })
        .where(eq(products.id, input.productId))
        .returning();
      await tx.insert(inventoryLogs).values({
        id: crypto.randomUUID(),
        productId: input.productId,
        change,
        previousStock: product.stockQuantity,
        newStock,
        reason: input.reason,
        createdBy: actor,
        createdAt: now,
      });
      return rows[0];
    });

    return NextResponse.json({
      product: updated,
      message: `${product.name}: stock is now ${newStock}.`,
    });
  } catch (error) {
    return apiError(error);
  }
}
