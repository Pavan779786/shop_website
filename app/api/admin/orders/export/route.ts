import { apiError, requireAdmin } from "@/lib/api";
import { listAdminOrders } from "@/lib/admin-orders";
import { formatDateTime, PAYMENT_METHODS, statusLabel } from "@/lib/format";

function csvCell(value: unknown): string {
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const url = new URL(request.url);
    const orderList = await listAdminOrders({
      q: url.searchParams.get("q") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
      limit: 5000,
    });
    const header = [
      "Order ID",
      "Order Date",
      "Customer Name",
      "Mobile",
      "Email",
      "Delivery Address",
      "Products",
      "Subtotal (INR)",
      "Discount (INR)",
      "Grand Total (INR)",
      "Payment Method",
      "Payment Status",
      "Order Status",
    ];
    const lines = [header.map(csvCell).join(",")];
    for (const order of orderList) {
      const products = order.items
        .map((item) => `${item.productName} - ${item.weightLabel} x ${item.quantity}`)
        .join("; ");
      lines.push(
        [
          order.orderNumber,
          formatDateTime(order.createdAt),
          order.customerName,
          order.mobile,
          order.email,
          order.address,
          products,
          (order.subtotal / 100).toFixed(2),
          (order.discount / 100).toFixed(2),
          (order.total / 100).toFixed(2),
          PAYMENT_METHODS[order.paymentMethod] ?? order.paymentMethod,
          order.paymentStatus,
          statusLabel(order.status),
        ]
          .map(csvCell)
          .join(","),
      );
    }
    const csv = `\uFEFF${lines.join("\r\n")}`;
    const date = new Date().toISOString().slice(0, 10);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="orders-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
