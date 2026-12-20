import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { getOrderWithItemsById, updateOrderStatus } from "@/lib/orders";
import { orderUpdateSchema } from "@/lib/validation";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const order = await getOrderWithItemsById(id);
    if (!order) throw new ApiError(404, "Order not found.");
    return NextResponse.json({ order });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const input = orderUpdateSchema.parse(await readJson(request));
    const adminRows = await db.select({ name: adminUsers.name }).from(adminUsers).where(eq(adminUsers.id, session.id)).limit(1);
    const order = await updateOrderStatus(id, input, adminRows[0]?.name ?? "admin");
    return NextResponse.json({ order, message: "Order updated." });
  } catch (error) {
    return apiError(error);
  }
}
