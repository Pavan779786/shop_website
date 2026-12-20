import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { salePayments, sales } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { getSaleDTO, parseDateOnly } from "@/lib/ledger";
import { saleInputSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const input = saleInputSchema.parse(await readJson(request));
    const existing = await db.select().from(sales).where(eq(sales.id, id)).limit(1);
    if (!existing[0]) throw new ApiError(404, "Sale not found.");
    const payments = await db
      .select({ amount: salePayments.amount })
      .from(salePayments)
      .where(eq(salePayments.saleId, id));
    const received = payments.reduce((sum, p) => sum + p.amount, 0);
    if (input.totalAmount < received) {
      throw new ApiError(400, "Total amount cannot be less than the amount already received.");
    }
    await db
      .update(sales)
      .set({
        buyerName: input.buyerName,
        buyerMobile: input.buyerMobile,
        items: input.items,
        totalAmount: input.totalAmount,
        notes: input.notes,
        saleDate: parseDateOnly(input.saleDate),
        updatedAt: new Date(),
      })
      .where(eq(sales.id, id));
    return NextResponse.json({ sale: await getSaleDTO(id), message: "Sale updated." });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const existing = await db.select({ id: sales.id }).from(sales).where(eq(sales.id, id)).limit(1);
    if (!existing[0]) throw new ApiError(404, "Sale not found.");
    await db.delete(sales).where(eq(sales.id, id));
    return NextResponse.json({ ok: true, message: "Sale deleted." });
  } catch (error) {
    return apiError(error);
  }
}
