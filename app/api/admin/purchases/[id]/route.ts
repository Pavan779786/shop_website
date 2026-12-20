import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { purchasePayments, purchases } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { getPurchaseDTO, parseDateOnly } from "@/lib/ledger";
import { purchaseInputSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const input = purchaseInputSchema.parse(await readJson(request));
    const existing = await db.select().from(purchases).where(eq(purchases.id, id)).limit(1);
    if (!existing[0]) throw new ApiError(404, "Purchase not found.");
    const payments = await db
      .select({ amount: purchasePayments.amount })
      .from(purchasePayments)
      .where(eq(purchasePayments.purchaseId, id));
    const paid = payments.reduce((sum, p) => sum + p.amount, 0);
    if (input.totalAmount < paid) {
      throw new ApiError(400, "Total amount cannot be less than the amount already paid.");
    }
    await db
      .update(purchases)
      .set({
        supplierName: input.supplierName,
        supplierMobile: input.supplierMobile,
        items: input.items,
        totalAmount: input.totalAmount,
        notes: input.notes,
        purchaseDate: parseDateOnly(input.purchaseDate),
        updatedAt: new Date(),
      })
      .where(eq(purchases.id, id));
    return NextResponse.json({ purchase: await getPurchaseDTO(id), message: "Purchase updated." });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const existing = await db.select({ id: purchases.id }).from(purchases).where(eq(purchases.id, id)).limit(1);
    if (!existing[0]) throw new ApiError(404, "Purchase not found.");
    await db.delete(purchases).where(eq(purchases.id, id));
    return NextResponse.json({ ok: true, message: "Purchase deleted." });
  } catch (error) {
    return apiError(error);
  }
}
