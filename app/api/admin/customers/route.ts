import { NextResponse } from "next/server";
import { desc, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders } from "@/db/schema";
import { apiError, requireAdmin } from "@/lib/api";
import { toCustomerDTO } from "@/lib/customers";

export async function GET() {
  try {
    await requireAdmin();
    const customerRows = await db.select().from(customers).orderBy(desc(customers.createdAt));
    const orderRows = await db
      .select({
        customerId: orders.customerId,
        total: orders.total,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(isNotNull(orders.customerId));

    const stats = new Map<string, { totalOrders: number; totalSpent: number; lastOrderAt: Date | null }>();
    for (const order of orderRows) {
      if (!order.customerId) continue;
      const current = stats.get(order.customerId) ?? { totalOrders: 0, totalSpent: 0, lastOrderAt: null };
      current.totalOrders += 1;
      if (order.status !== "CANCELLED") current.totalSpent += order.total;
      if (!current.lastOrderAt || order.createdAt > current.lastOrderAt) current.lastOrderAt = order.createdAt;
      stats.set(order.customerId, current);
    }

    return NextResponse.json({
      customers: customerRows.map((customer) => {
        const s = stats.get(customer.id);
        return {
          ...toCustomerDTO(customer),
          createdAt: customer.createdAt.toISOString(),
          totalOrders: s?.totalOrders ?? 0,
          totalSpent: s?.totalSpent ?? 0,
          lastOrderAt: s?.lastOrderAt ? s.lastOrderAt.toISOString() : null,
        };
      }),
    });
  } catch (error) {
    return apiError(error);
  }
}
