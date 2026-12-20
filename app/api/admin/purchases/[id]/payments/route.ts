import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { purchasePayments, purchases } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { getPurchaseDTO, parseDateOnly } from "@/lib/ledger";
import { ledgerPaymentSchema } from "@/lib/validation";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const input = ledgerPaymentSchema.parse(await readJson(request));
    const rows = await db.select().from(purchases).where(eq(purchases.id, id)).limit(1);
    const purchase = rows[0];
    if (!purchase) throw new ApiError(404, "Purchase not found.");
    const payments = await db
      .select({ amount: purchasePayments.amount })
      .from(purchasePayments)
      .where(eq(purchasePayments.purchaseId, id));
    const paid = payments.reduce((sum, p) => sum + p.amount, 0);
    const pending = Math.max(purchase.totalAmount - paid, 0);
    if (pending === 0) throw new ApiError(400, "This purchase is already fully paid.");
    if (input.amount > pending) {
      throw new ApiError(400, `Amount is more than the pending balance (${formatINR(pending)}).`);
    }
    const now = new Date();
    await db.insert(purchasePayments).values({
      id: crypto.randomUUID(),
      purchaseId: id,
      amount: input.amount,
      paidAt: parseDateOnly(input.date),
      note: input.note,
      createdAt: now,
    });
    return NextResponse.json({ purchase: await getPurchaseDTO(id), message: "Payment recorded." }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
