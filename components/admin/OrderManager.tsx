"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, MessageCircle, Printer, Save } from "lucide-react";
import { OrderSummary } from "@/components/site/OrderDetail";
import { apiRequest } from "@/lib/client";
import { formatINR, ORDER_STATUSES, PAYMENT_STATUSES, statusLabel } from "@/lib/format";
import type { OrderDTO } from "@/lib/types";

function customerWhatsApp(order: OrderDTO, status: string): string {
  let digits = order.mobile.replace(/\D/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  const text =
    status === "CONFIRMED"
      ? `Hello ${order.customerName}, thank you for your order #${order.orderNumber} at Yashwanth Dry Fruits and Spices. Your order is confirmed. Total: ${formatINR(order.total)}.`
      : `Hello ${order.customerName}, an update about your order #${order.orderNumber} at Yashwanth Dry Fruits and Spices: ${statusLabel(status)}.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function OrderManager({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("PENDING");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await apiRequest<{ order: OrderDTO }>(`/api/admin/orders/${orderId}`);
      setOrder(data.order);
      setStatus(data.order.status);
      setPaymentStatus(data.order.paymentStatus);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the order.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!order) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiRequest<{ order: OrderDTO; message: string }>(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, paymentStatus }),
      });
      setOrder(data.order);
      setStatus(data.order.status);
      setPaymentStatus(data.order.paymentStatus);
      setNotice(data.message || "Order updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the order.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="py-12 text-center text-sm text-ivory/50">Loading order...</p>;

  if (!order) {
    return (
      <div className="admin-card">
        <div className="form-error" role="alert">{error || "Order not found."}</div>
        <Link href="/admin/orders" className="btn btn-outline btn-sm mt-4">
          <ArrowLeft size={14} /> Back to Orders
        </Link>
      </div>
    );
  }

  const changed = status !== order.status || paymentStatus !== order.paymentStatus;
  const deductsStock = ["CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY", "DELIVERED"].includes(status);
  const stockHint =
    deductsStock && !order.stockDeducted
      ? "Saving this status will reduce product stock for the ordered items."
      : !deductsStock && order.stockDeducted
        ? "Saving this status will restore product stock for the ordered items."
        : order.stockDeducted
          ? "Stock for this order is already reduced."
          : "Stock will be reduced only when the order is confirmed.";

  return (
    <div className="page-enter">
      <div className="admin-page-head no-print">
        <div>
          <Link href="/admin/orders" className="mb-3 inline-flex items-center gap-2 text-sm text-royal hover:text-premium">
            <ArrowLeft size={15} /> Back to Orders
          </Link>
          <h1>Order #{order.orderNumber}</h1>
          <p>Update fulfilment and payment status. Payment should be marked paid only after you verify it.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={customerWhatsApp(order, order.status)} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            <MessageCircle size={14} /> Message Customer
          </a>
          <button type="button" className="btn btn-gold btn-sm" onClick={() => window.print()}>
            <Printer size={14} /> Print Invoice
          </button>
        </div>
      </div>

      {notice ? <div className="form-success mb-4 no-print">{notice}</div> : null}
      {error ? <div className="form-error mb-4 no-print" role="alert">{error}</div> : null}

      <div className="admin-grid-2 no-print mb-6">
        <form onSubmit={save} className="admin-card">
          <h2>Update Order</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="ord-status">Order Status</label>
              <select id="ord-status" className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                {ORDER_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="ord-payment">Payment Status</label>
              <select id="ord-payment" className="select" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
                {PAYMENT_STATUSES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="mt-4 rounded-xl border border-royal/15 bg-ink/40 p-3 text-xs leading-5 text-ivory/60">
            <strong className="text-royal">Inventory:</strong> {stockHint}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="submit" className="btn btn-gold btn-sm" disabled={saving || !changed}>
              <Save size={14} /> {saving ? "Saving..." : changed ? "Save Changes" : "No Changes to Save"}
            </button>
            {changed ? (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setStatus(order.status);
                  setPaymentStatus(order.paymentStatus);
                }}
              >
                Undo
              </button>
            ) : null}
          </div>
        </form>

        <div className="admin-card">
          <h2>Quick Actions</h2>
          <div className="space-y-2">
            {order.status === "NEW" ? (
              <button
                type="button"
                className="btn btn-gold btn-sm btn-block"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  setError("");
                  try {
                    const data = await apiRequest<{ order: OrderDTO; message: string }>(`/api/admin/orders/${order.id}`, {
                      method: "PATCH",
                      body: JSON.stringify({ status: "CONFIRMED", paymentStatus: order.paymentStatus }),
                    });
                    setOrder(data.order);
                    setStatus(data.order.status);
                    setPaymentStatus(data.order.paymentStatus);
                    setNotice("Order confirmed. Stock has been updated.");
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Could not confirm the order.");
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                Confirm Order
              </button>
            ) : null}
            <a href={`tel:+91${order.mobile.replace(/\D/g, "").slice(-10)}`} className="btn btn-outline btn-sm btn-block">
              Call {order.mobile}
            </a>
            <a href={customerWhatsApp(order, status)} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm btn-block">
              <MessageCircle size={14} /> WhatsApp Status Update
            </a>
          </div>
          <p className="mt-3 text-xs leading-5 text-ivory/40">
            WhatsApp and phone links open on your device. Nothing is sent automatically. The current order status is used in the WhatsApp message.
          </p>
        </div>
      </div>

      <OrderSummary order={order} showWhatsApp={false} />
    </div>
  );
}
