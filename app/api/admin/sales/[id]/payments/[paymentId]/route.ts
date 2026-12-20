import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { salePayments } from "@/db/schema";
import { ApiError, apiError, requireAdmin } from "@/lib/api";
import { getSaleDTO } from "@/lib/ledger";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; paymentId: string }> },
) {
  try {
    await requireAdmin();
    const { id, paymentId } = await params;
    const rows = await db
      .select({ id: salePayments.id })
      .from(salePayments)
      .where(and(eq(salePayments.id, paymentId), eq(salePayments.saleId, id)))
      .limit(1);
    if (!rows[0]) throw new ApiError(404, "Receipt not found.");
    await db.delete(salePayments).where(eq(salePayments.id, paymentId));
    return NextResponse.json({ sale: await getSaleDTO(id), message: "Receipt removed." });
  } catch (error) {
    return apiError(error);
  }
}
