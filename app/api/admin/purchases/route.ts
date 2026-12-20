import { NextResponse } from "next/server";
import { db } from "@/db";
import { purchasePayments, purchases } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { getPurchaseDTO, listPurchases, parseDateOnly } from "@/lib/ledger";
import { purchaseInputSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ purchases: await listPurchases() });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const input = purchaseInputSchema.parse(await readJson(request));
    if (input.paidNow > input.totalAmount) {
      throw new ApiError(400, "Paid amount cannot be more than the total amount.");
    }
    const id = crypto.randomUUID();
    const now = new Date();
    await db.insert(purchases).values({
      id,
      supplierName: input.supplierName,
      supplierMobile: input.supplierMobile,
      items: input.items,
      totalAmount: input.totalAmount,
      notes: input.notes,
      purchaseDate: parseDateOnly(input.purchaseDate),
      createdAt: now,
      updatedAt: now,
    });
    if (input.paidNow > 0) {
      await db.insert(purchasePayments).values({
        id: crypto.randomUUID(),
        purchaseId: id,
        amount: input.paidNow,
        paidAt: now,
        note: "First payment",
        createdAt: now,
      });
    }
    return NextResponse.json({ purchase: await getPurchaseDTO(id), message: "Purchase saved." }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
