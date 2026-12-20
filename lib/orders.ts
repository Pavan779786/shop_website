import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  cartItems,
  categories,
  customers,
  inventoryLogs,
  orderItems,
  orderSequence,
  orders,
  productVariants,
  products,
  type OrderItemRow,
  type OrderRow,
} from "@/db/schema";
import { ApiError } from "@/lib/api";
import { formatINR, PAYMENT_METHODS, STOCK_DEDUCT_STATUSES, whatsappNumber } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import type { OrderDTO } from "@/lib/types";
import type { OrderInput } from "@/lib/validation";

export function toOrderDTO(order: OrderRow, items: OrderItemRow[], includeToken = false): OrderDTO {
  const dto: OrderDTO = {
    id: order.id,
    orderNumber: order.orderNumber,
    customerId: order.customerId,
    customerName: order.customerName,
    mobile: order.mobile,
    email: order.email,
    address: order.address,
    notes: order.notes,
    subtotal: order.subtotal,
    discount: order.discount,
    total: order.total,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    stockDeducted: order.stockDeducted,
    whatsappMessage: order.whatsappMessage,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: items
      .slice()
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        weightLabel: i.weightLabel,
        unitPrice: i.unitPrice,
        quantity: i.quantity,
        lineTotal: i.lineTotal,
      })),
  };
  if (includeToken) dto.publicToken = order.publicToken;
  return dto;
}

export function buildWhatsAppMessage(
  orderNumber: string,
  customer: { customerName: string; mobile: string; address: string },
  lines: Array<{ productName: string; weightLabel: string; quantity: number; lineTotal: number }>,
  totals: { subtotal: number; discount: number; total: number },
  paymentMethod: string,
): string {
  const itemLines = lines
    .map((line, index) => {
      const qty = line.quantity > 1 ? ` × ${line.quantity}` : "";
      return `${index + 1}. ${line.productName} – ${line.weightLabel}${qty} – ${formatINR(line.lineTotal)}`;
    })
    .join("\n");
  return [
    "YASHWANTH DRY FRUITS AND SPICES",
    "",
    "New Customer Order!",
    "",
    `Order ID: #${orderNumber}`,
    "",
    "Customer Details:",
    `Name: ${customer.customerName}`,
    `Mobile: ${customer.mobile}`,
    `Address: ${customer.address}`,
    "",
    "ORDER DETAILS:",
    "",
    itemLines,
    "",
    `Subtotal: ${formatINR(totals.subtotal)}`,
    `Discount: ${formatINR(totals.discount)}`,
    `Grand Total: ${formatINR(totals.total)}`,
    `Payment: ${PAYMENT_METHODS[paymentMethod] ?? paymentMethod}`,
    "",
    "Thank you for shopping with Yashwanth Dry Fruits and Spices!",
  ].join("\n");
}

export async function createOrder(
  input: OrderInput,
  customerId: string | null,
): Promise<{ order: OrderDTO; whatsappUrl: string }> {
  const quantityByVariant = new Map<string, { productId: string; variantId: string; quantity: number }>();
  for (const item of input.items) {
    const existing = quantityByVariant.get(item.variantId);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      quantityByVariant.set(item.variantId, {
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      });
    }
  }
  for (const item of quantityByVariant.values()) {
    if (item.quantity > 50) throw new ApiError(400, "Maximum quantity per item is 50.");
  }

  const variantIds = [...quantityByVariant.keys()];
  const variantRows = await db
    .select({ variant: productVariants, product: products, category: categories })
    .from(productVariants)
    .innerJoin(products, eq(productVariants.productId, products.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(inArray(productVariants.id, variantIds));

  if (variantRows.length !== variantIds.length) {
    throw new ApiError(409, "One or more items in your cart are no longer available. Please refresh your cart.");
  }

  const quantityByProduct = new Map<string, number>();
  for (const item of quantityByVariant.values()) {
    quantityByProduct.set(item.productId, (quantityByProduct.get(item.productId) ?? 0) + item.quantity);
  }

  const lines: Array<{
    productId: string;
    variantId: string;
    productName: string;
    weightLabel: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }> = [];

  for (const row of variantRows) {
    const item = quantityByVariant.get(row.variant.id);
    if (!item) continue;
    if (item.productId !== row.product.id) {
      throw new ApiError(400, "Cart item does not match the selected product.");
    }
    if (!row.product.isActive || !row.category.isActive) {
      throw new ApiError(409, `${row.product.name} is currently unavailable.`);
    }
    if (row.product.stockQuantity <= 0) {
      throw new ApiError(409, `${row.product.name} is out of stock.`);
    }
    const unitPrice =
      row.variant.salePrice !== null && row.variant.salePrice < row.variant.price
        ? row.variant.salePrice
        : row.variant.price;
    lines.push({
      productId: row.product.id,
      variantId: row.variant.id,
      productName: row.product.name,
      weightLabel: row.variant.weightLabel,
      unitPrice,
      quantity: item.quantity,
      lineTotal: unitPrice * item.quantity,
    });
  }

  for (const [productId, wanted] of quantityByProduct) {
    const row = variantRows.find((r) => r.product.id === productId);
    if (row && wanted > row.product.stockQuantity) {
      throw new ApiError(
        409,
        `Only ${row.product.stockQuantity} unit(s) of ${row.product.name} are available. Please reduce the quantity.`,
      );
    }
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const total = subtotal;
  const discount = lines.reduce((sum, line) => {
    const row = variantRows.find((r) => r.variant.id === line.variantId);
    if (!row || row.variant.salePrice === null || row.variant.salePrice >= row.variant.price) return sum;
    return sum + (row.variant.price - row.variant.salePrice) * line.quantity;
  }, 0);
  const totals = { subtotal: subtotal + discount, discount, total };
  const settings = await getSettings();

  const result = await db.transaction(async (tx) => {
    const sequenceRows = await tx
      .insert(orderSequence)
      .values({ id: 1, value: 1001 })
      .onConflictDoUpdate({ target: orderSequence.id, set: { value: sql`${orderSequence.value} + 1` } })
      .returning();
    const orderNumber = `YDF${sequenceRows[0].value}`;

    const message = buildWhatsAppMessage(orderNumber, input, lines, totals, input.paymentMethod);
    const now = new Date();
    const orderId = crypto.randomUUID();
    const inserted = await tx
      .insert(orders)
      .values({
        id: orderId,
        orderNumber,
        publicToken: crypto.randomUUID(),
        customerId,
        customerName: input.customerName,
        mobile: input.mobile,
        email: input.email ?? "",
        address: input.address,
        notes: input.notes ?? "",
        subtotal: totals.subtotal,
        discount: totals.discount,
        total: totals.total,
        status: "NEW",
        paymentMethod: input.paymentMethod,
        paymentStatus: "PENDING",
        stockDeducted: false,
        whatsappMessage: message,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    const order = inserted[0];
    const itemRows = await tx
      .insert(orderItems)
      .values(
        lines.map((line) => ({
          id: crypto.randomUUID(),
          orderId,
          productId: line.productId,
          variantId: line.variantId,
          productName: line.productName,
          weightLabel: line.weightLabel,
          unitPrice: line.unitPrice,
          quantity: line.quantity,
          lineTotal: line.lineTotal,
        })),
      )
      .returning();
    if (customerId) {
      await tx.delete(cartItems).where(eq(cartItems.customerId, customerId));
    }
    return { order, items: itemRows };
  });

  const whatsappUrl = `https://wa.me/${whatsappNumber(settings.whatsapp)}?text=${encodeURIComponent(
    result.order.whatsappMessage,
  )}`;
  return { order: toOrderDTO(result.order, result.items, true), whatsappUrl };
}

export async function getOrderWithItemsById(orderId: string): Promise<OrderDTO | null> {
  const orderRows = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  const order = orderRows[0];
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  return toOrderDTO(order, items);
}

export async function getOrderByNumber(orderNumber: string): Promise<OrderDTO | null> {
  const orderRows = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
  const order = orderRows[0];
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return toOrderDTO(order, items, true);
}

export async function getOrdersForCustomer(customerId: string): Promise<OrderDTO[]> {
  const orderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt));
  if (orderRows.length === 0) return [];
  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderRows.map((o) => o.id)))
    .orderBy(asc(orderItems.id));
  const grouped = new Map<string, OrderItemRow[]>();
  for (const item of items) {
    const list = grouped.get(item.orderId) ?? [];
    list.push(item);
    grouped.set(item.orderId, list);
  }
  return orderRows.map((order) => toOrderDTO(order, grouped.get(order.id) ?? []));
}

/**
 * Inventory rule: stock is reduced only when an order reaches CONFIRMED (or a later
 * fulfilment stage). Cancelling or moving an order back restores the stock once.
 */
export async function updateOrderStatus(
  orderId: string,
  input: { status: string; paymentStatus?: string },
  actor = "admin",
): Promise<OrderDTO> {
  return db.transaction(async (tx) => {
    const orderRows = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    const order = orderRows[0];
    if (!order) throw new ApiError(404, "Order not found.");

    const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    const qtyByProduct = new Map<string, { quantity: number; name: string }>();
    for (const item of items) {
      if (!item.productId) continue;
      const current = qtyByProduct.get(item.productId) ?? { quantity: 0, name: item.productName };
      current.quantity += item.quantity;
      qtyByProduct.set(item.productId, current);
    }

    const shouldDeduct = STOCK_DEDUCT_STATUSES.includes(input.status);
    const wasDeducted = order.stockDeducted;
    const now = new Date();

    if (shouldDeduct && !wasDeducted) {
      for (const [productId, info] of qtyByProduct) {
        const productRows = await tx.select().from(products).where(eq(products.id, productId)).limit(1);
        const product = productRows[0];
        if (!product) continue;
        if (product.stockQuantity < info.quantity) {
          throw new ApiError(
            409,
            `Not enough stock for ${product.name}. Available: ${product.stockQuantity}, needed: ${info.quantity}. Update inventory first.`,
          );
        }
        const newStock = product.stockQuantity - info.quantity;
        await tx
          .update(products)
          .set({ stockQuantity: newStock, updatedAt: now })
          .where(eq(products.id, productId));
        await tx.insert(inventoryLogs).values({
          id: crypto.randomUUID(),
          productId,
          change: -info.quantity,
          previousStock: product.stockQuantity,
          newStock,
          reason: `Order #${order.orderNumber} → ${input.status}`,
          createdBy: actor,
          createdAt: now,
        });
      }
    } else if (!shouldDeduct && wasDeducted) {
      for (const [productId, info] of qtyByProduct) {
        const productRows = await tx.select().from(products).where(eq(products.id, productId)).limit(1);
        const product = productRows[0];
        if (!product) continue;
        const newStock = product.stockQuantity + info.quantity;
        await tx
          .update(products)
          .set({ stockQuantity: newStock, updatedAt: now })
          .where(eq(products.id, productId));
        await tx.insert(inventoryLogs).values({
          id: crypto.randomUUID(),
          productId,
          change: info.quantity,
          previousStock: product.stockQuantity,
          newStock,
          reason: `Order #${order.orderNumber} → ${input.status} (stock restored)`,
          createdBy: actor,
          createdAt: now,
        });
      }
    }

    const updatedRows = await tx
      .update(orders)
      .set({
        status: input.status,
        stockDeducted: shouldDeduct,
        paymentStatus: input.paymentStatus ?? order.paymentStatus,
        updatedAt: now,
      })
      .where(eq(orders.id, orderId))
      .returning();
    return toOrderDTO(updatedRows[0], items);
  });
}

export async function getCustomerRecord(customerId: string) {
  const rows = await db.select().from(customers).where(eq(customers.id, customerId)).limit(1);
  return rows[0] ?? null;
}
