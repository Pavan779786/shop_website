import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { purchasePayments } from "@/db/schema";
import { ApiError, apiError, requireAdmin } from "@/lib/api";
import { getPurchaseDTO } from "@/lib/ledger";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; paymentId: string }> },
) {
  try {
    await requireAdmin();
    const { id, paymentId } = await params;
    const rows = await db
      .select({ id: purchasePayments.id })
      .from(purchasePayments)
      .where(and(eq(purchasePayments.id, paymentId), eq(purchasePayments.purchaseId, id)))
      .limit(1);
    if (!rows[0]) throw new ApiError(404, "Payment not found.");
    await db.delete(purchasePayments).where(eq(purchasePayments.id, paymentId));
    return NextResponse.json({ purchase: await getPurchaseDTO(id), message: "Payment removed." });
  } catch (error) {
    return apiError(error);
  }
}
