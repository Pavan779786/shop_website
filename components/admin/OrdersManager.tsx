"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Download, Eye, RefreshCw, Search } from "lucide-react";
import { apiRequest } from "@/lib/client";
import { formatDateTime, formatINR, ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES, statusLabel } from "@/lib/format";
import type { OrderDTO } from "@/lib/types";

type Filters = { q: string; status: string; from: string; to: string };

function badgeFor(status: string): string {
  if (status === "DELIVERED") return "green";
  if (status === "CANCELLED") return "red";
  if (status === "NEW") return "blue";
  return "gold";
}

export function OrdersManager({ initialStatus = "" }: { initialStatus?: string }) {
  const [filters, setFilters] = useState<Filters>({ q: "", status: initialStatus, from: "", to: "" });
  const [applied, setApplied] = useState<Filters>({ q: "", status: initialStatus, from: "", to: "" });
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const queryString = useCallback((f: Filters) => {
    const params = new URLSearchParams();
    if (f.q.trim()) params.set("q", f.q.trim());
    if (f.status) params.set("status", f.status);
    if (f.from) params.set("from", f.from);
    if (f.to) params.set("to", f.to);
    return params.toString();
  }, []);

  const load = useCallback(
    async (f: Filters, quiet = false) => {
      if (!quiet) setLoading(true);
      setError("");
      try {
        const qs = queryString(f);
        const data = await apiRequest<{ orders: OrderDTO[] }>(`/api/admin/orders${qs ? `?${qs}` : ""}`);
        setOrders(data.orders ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load orders.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [queryString],
  );

  useEffect(() => {
    void load(applied);
  }, [applied, load]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load(applied, true);
    }, 20000);
    return () => window.clearInterval(timer);
  }, [applied, load]);

  const apply = (event: React.FormEvent) => {
    event.preventDefault();
    setApplied({ ...filters });
  };

  const reset = () => {
    const empty = { q: "", status: "", from: "", to: "" };
    setFilters(empty);
    setApplied(empty);
  };

  const exportHref = `/api/admin/orders/export${queryString(applied) ? `?${queryString(applied)}` : ""}`;
  const totalValue = orders.filter((o) => o.status !== "CANCELLED").reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1>Orders</h1>
          <p>Confirm new orders, move them through fulfilment, and record payments only after you verify them.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => { setRefreshing(true); void load(applied, true); }} disabled={refreshing}>
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} /> Refresh
          </button>
          <a href={exportHref} className="btn btn-gold btn-sm">
            <Download size={14} /> Export CSV
          </a>
        </div>
      </div>

      {error ? <div className="form-error mb-4" role="alert">{error}</div> : null}

      <div className="admin-card mb-5">
        <form onSubmit={apply} className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto] md:items-end">
          <div>
            <label className="label" htmlFor="o-q">Search</label>
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-royal/70" />
              <input id="o-q" className="input !pl-9" placeholder="Order ID, name, mobile or product" value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="o-status">Order Status</label>
            <select id="o-status" className="select" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
              <option value="">All statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="o-from">From Date</label>
            <input id="o-from" type="date" className="input" value={filters.from} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} />
          </div>
          <div>
            <label className="label" htmlFor="o-to">To Date</label>
            <input id="o-to" type="date" className="input" value={filters.to} onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn btn-gold btn-sm">Apply</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>Reset</button>
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-ivory/60">
          <span>
            Showing <strong className="text-cream">{orders.length}</strong> order{orders.length === 1 ? "" : "s"}
          </span>
          <span>
            Total value (non-cancelled): <strong className="text-premium">{formatINR(totalValue)}</strong>
          </span>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-ivory/50">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="empty-state !py-10">
            <h3>No orders found</h3>
            <p>{applied.q || applied.status || applied.from || applied.to ? "No orders match these filters. Try resetting them." : "Orders placed on the storefront will appear here."}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table !min-w-[980px]">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date &amp; Time</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="!text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link href={`/admin/orders/${order.id}`} className="font-semibold text-premium hover:underline">
                        #{order.orderNumber}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap text-xs text-ivory/60">{formatDateTime(order.createdAt)}</td>
                    <td>
                      <div className="font-medium text-cream">{order.customerName}</div>
                      <div className="text-xs text-ivory/45">{order.mobile}</div>
                    </td>
                    <td>{order.items.reduce((n, i) => n + i.quantity, 0)}</td>
                    <td className="whitespace-nowrap font-semibold text-premium">{formatINR(order.total)}</td>
                    <td>
                      <div className="text-xs text-ivory/70">{PAYMENT_METHODS[order.paymentMethod] ?? order.paymentMethod}</div>
                      <span className={`badge mt-1 ${order.paymentStatus === "PAID" ? "badge-green" : order.paymentStatus === "REFUNDED" ? "badge-gray" : "badge-amber"}`}>
                        {PAYMENT_STATUSES.find((p) => p.value === order.paymentStatus)?.label ?? order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${badgeFor(order.status)}`}>{statusLabel(order.status)}</span>
                    </td>
                    <td className="!text-right">
                      <Link href={`/admin/orders/${order.id}`} className="btn btn-outline btn-sm">
                        <Eye size={14} /> Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
