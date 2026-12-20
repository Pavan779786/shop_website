import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { salePayments, sales } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { getSaleDTO, parseDateOnly } from "@/lib/ledger";
import { ledgerPaymentSchema } from "@/lib/validation";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const input = ledgerPaymentSchema.parse(await readJson(request));
    const rows = await db.select().from(sales).where(eq(sales.id, id)).limit(1);
    const sale = rows[0];
    if (!sale) throw new ApiError(404, "Sale not found.");
    const payments = await db
      .select({ amount: salePayments.amount })
      .from(salePayments)
      .where(eq(salePayments.saleId, id));
    const received = payments.reduce((sum, p) => sum + p.amount, 0);
    const balance = Math.max(sale.totalAmount - received, 0);
    if (balance === 0) throw new ApiError(400, "This sale is already fully received.");
    if (input.amount > balance) {
      throw new ApiError(400, `Amount is more than the balance (${formatINR(balance)}).`);
    }
    const now = new Date();
    await db.insert(salePayments).values({
      id: crypto.randomUUID(),
      saleId: id,
      amount: input.amount,
      receivedAt: parseDateOnly(input.date),
      note: input.note,
      createdAt: now,
    });
    return NextResponse.json({ sale: await getSaleDTO(id), message: "Receipt recorded." }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
