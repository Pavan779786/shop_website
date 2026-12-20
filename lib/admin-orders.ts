import { and, desc, eq, gte, inArray, lte, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { ORDER_STATUS_VALUES } from "@/lib/format";
import { toOrderDTO } from "@/lib/orders";
import type { OrderDTO } from "@/lib/types";

export type AdminOrderFilters = {
  q?: string;
  status?: string;
  from?: string;
  to?: string;
  limit?: number;
};

function validDate(value: string | undefined): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return Number.isNaN(new Date(`${value}T00:00:00+05:30`).getTime()) ? null : value;
}

export async function listAdminOrders(filters: AdminOrderFilters): Promise<OrderDTO[]> {
  const conditions: SQL[] = [];
  if (filters.status && (ORDER_STATUS_VALUES as readonly string[]).includes(filters.status)) {
    conditions.push(eq(orders.status, filters.status));
  }
  const from = validDate(filters.from);
  const to = validDate(filters.to);
  if (from) conditions.push(gte(orders.createdAt, new Date(`${from}T00:00:00+05:30`)));
  if (to) conditions.push(lte(orders.createdAt, new Date(`${to}T23:59:59.999+05:30`)));

  const orderRows = await db
    .select()
    .from(orders)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(orders.createdAt))
    .limit(filters.limit ?? 1000);
  if (orderRows.length === 0) return [];

  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderRows.map((o) => o.id)));
  const grouped = new Map<string, typeof items>();
  for (const item of items) {
    const list = grouped.get(item.orderId) ?? [];
    list.push(item);
    grouped.set(item.orderId, list);
  }

  const q = filters.q?.trim().toLowerCase();
  const dtos = orderRows.map((order) => toOrderDTO(order, grouped.get(order.id) ?? []));
  if (!q) return dtos;
  return dtos.filter((order) => {
    const haystack = [
      order.orderNumber,
      order.customerName,
      order.mobile,
      order.email,
      ...order.items.map((item) => item.productName),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}
