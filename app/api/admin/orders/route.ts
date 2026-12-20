import { NextResponse } from "next/server";
import { apiError, requireAdmin } from "@/lib/api";
import { listAdminOrders } from "@/lib/admin-orders";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const url = new URL(request.url);
    const orders = await listAdminOrders({
      q: url.searchParams.get("q") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
    });
    return NextResponse.json({ orders });
  } catch (error) {
    return apiError(error);
  }
}
