import { NextResponse } from "next/server";
import { db } from "@/db";
import { salePayments, sales } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { getSaleDTO, listSales, parseDateOnly } from "@/lib/ledger";
import { saleInputSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ sales: await listSales() });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const input = saleInputSchema.parse(await readJson(request));
    if (input.receivedNow > input.totalAmount) {
      throw new ApiError(400, "Received amount cannot be more than the total amount.");
    }
    const id = crypto.randomUUID();
    const now = new Date();
    await db.insert(sales).values({
      id,
      buyerName: input.buyerName,
      buyerMobile: input.buyerMobile,
      items: input.items,
      totalAmount: input.totalAmount,
      notes: input.notes,
      saleDate: parseDateOnly(input.saleDate),
      createdAt: now,
      updatedAt: now,
    });
    if (input.receivedNow > 0) {
      await db.insert(salePayments).values({
        id: crypto.randomUUID(),
        saleId: id,
        amount: input.receivedNow,
        receivedAt: now,
        note: "First receipt",
        createdAt: now,
      });
    }
    return NextResponse.json({ sale: await getSaleDTO(id), message: "Sale saved." }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
