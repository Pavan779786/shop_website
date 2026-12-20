import { Check, Clock, MapPin, Phone, Truck, XCircle } from "lucide-react";
import { formatDateTime, formatINR, PAYMENT_METHODS, PAYMENT_STATUSES, statusLabel } from "@/lib/format";
import type { OrderDTO } from "@/lib/types";

const FLOW = [
  { key: "NEW", label: "Order Placed", hint: "We received your order" },
  { key: "CONFIRMED", label: "Confirmed", hint: "The shop confirmed it" },
  { key: "PREPARING", label: "Preparing", hint: "Your packs are being prepared" },
  { key: "READY_FOR_PICKUP", label: "Ready", hint: "Ready for pickup or dispatch" },
  { key: "OUT_FOR_DELIVERY", label: "On the Way", hint: "Out for delivery" },
  { key: "DELIVERED", label: "Delivered", hint: "Order completed" },
];

function paymentLabel(order: OrderDTO): string {
  return PAYMENT_METHODS[order.paymentMethod] ?? order.paymentMethod;
}

function paymentStatusLabel(order: OrderDTO): string {
  return PAYMENT_STATUSES.find((p) => p.value === order.paymentStatus)?.label ?? order.paymentStatus;
}

export function OrderTracker({ status }: { status: string }) {
  if (status === "CANCELLED") {
    return (
      <div className="order-steps !grid-cols-1">
        <div className="step cancelled">
          <strong>Order Cancelled</strong>
          This order was cancelled. Contact the shop on WhatsApp if you need help.
        </div>
      </div>
    );
  }
  const currentIndex = Math.max(0, FLOW.findIndex((s) => s.key === status));
  return (
    <div className="order-steps">
      {FLOW.map((step, index) => (
        <div
          key={step.key}
          className={`step ${index < currentIndex ? "done" : ""} ${index === currentIndex ? "current done" : ""}`}
        >
          <strong>{step.label}</strong>
          {step.hint}
        </div>
      ))}
    </div>
  );
}

export function OrderSummary({
  order,
  whatsappUrl,
  showWhatsApp = true,
}: {
  order: OrderDTO;
  whatsappUrl?: string;
  showWhatsApp?: boolean;
}) {
  const waLink =
    whatsappUrl ??
    `https://wa.me/919505017797?text=${encodeURIComponent(order.whatsappMessage || `Hello! I have a question about order #${order.orderNumber}.`)}`;

  return (
    <div className="admin-card invoice-print !p-6 sm:!p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-royal/15 pb-5">
        <div>
          <span className="eyebrow !tracking-[0.18em]">Order</span>
          <h2 className="mt-2 font-playfair text-2xl text-cream">#{order.orderNumber}</h2>
          <p className="mt-1 text-sm text-ivory/55">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="text-right">
          <span className={`badge badge-${
            order.status === "DELIVERED" ? "green" : order.status === "CANCELLED" ? "red" : order.status === "NEW" ? "blue" : "gold"
          }`}>
            {statusLabel(order.status)}
          </span>
          <p className="mt-2 text-xs text-ivory/50">
            {paymentLabel(order)} · {paymentStatusLabel(order)}
          </p>
        </div>
      </div>

      <OrderTracker status={order.status} />

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Pack</th>
              <th className="!text-right">Price</th>
              <th className="!text-center">Qty</th>
              <th className="!text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>{item.productName}</td>
                <td>{item.weightLabel}</td>
                <td className="!text-right">{formatINR(item.unitPrice)}</td>
                <td className="!text-center">{item.quantity}</td>
                <td className="!text-right !text-cream">{formatINR(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div className="space-y-3 text-sm leading-6 text-ivory/70">
          <h3 className="!mb-2 flex items-center gap-2 font-playfair text-base !text-cream">
            <MapPin size={15} className="text-royal" /> Customer &amp; Delivery
          </h3>
          <p className="font-medium text-cream">{order.customerName}</p>
          <p className="flex items-center gap-2">
            <Phone size={14} className="text-royal" /> {order.mobile}
            {order.email ? <span className="text-ivory/45">· {order.email}</span> : null}
          </p>
          <p>{order.address}</p>
          {order.notes ? (
            <p className="rounded-xl border border-royal/15 bg-ink/40 p-3 text-xs text-ivory/65">
              <strong className="text-royal">Notes:</strong> {order.notes}
            </p>
          ) : null}
        </div>

        <div className="ml-auto w-full max-w-xs space-y-2 text-sm">
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          {order.discount > 0 ? (
            <div className="summary-row discount">
              <span>Discount</span>
              <span>− {formatINR(order.discount)}</span>
            </div>
          ) : null}
          <div className="summary-row total">
            <span>Grand Total</span>
            <span className="amount">{formatINR(order.total)}</span>
          </div>
          <p className="pt-2 text-xs leading-5 text-ivory/45">
            Payment: {paymentLabel(order)}. Status: {paymentStatusLabel(order)}. Payment is confirmed only by the shop.
          </p>
        </div>
      </div>

      {showWhatsApp ? (
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-royal/15 pt-5 no-print">
          <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn btn-gold btn-sm">
            <span>●</span> Send Order on WhatsApp
          </a>
          <span className="text-xs text-ivory/45">WhatsApp opens for you to review and send. Messages are not sent automatically.</span>
        </div>
      ) : null}
    </div>
  );
}

export function OrderStatusIcon({ status }: { status: string }) {
  if (status === "CANCELLED") return <XCircle size={16} />;
  if (status === "DELIVERED") return <Check size={16} />;
  if (status === "OUT_FOR_DELIVERY") return <Truck size={16} />;
  return <Clock size={16} />;
}
