import Link from "next/link";
import { and, eq, gte, ne, sql } from "drizzle-orm";
import { ArrowRight, IndianRupee, Package, ShoppingCart, TriangleAlert, Users } from "lucide-react";
import { db } from "@/db";
import { categories, customers, orders, products } from "@/db/schema";
import { listAdminOrders } from "@/lib/admin-orders";
import { formatINR, statusLabel } from "@/lib/format";
import { getBestSellers, getProductPopularity } from "@/lib/products";

export const dynamic = "force-dynamic";

function istDayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function istWeekday(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short" }).format(date);
}

export default async function AdminDashboardPage() {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [revenueRows, allOrders, newCountRows, customerCountRows, productRows, weekOrders, recentOrders, popularity, bestSellers] =
    await Promise.all([
      db
        .select({ revenue: sql<number>`coalesce(sum(${orders.total}), 0)`, count: sql<number>`count(*)` })
        .from(orders)
        .where(ne(orders.status, "CANCELLED")),
      db.select({ count: sql<number>`count(*)` }).from(orders),
      db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, "NEW")),
      db.select({ count: sql<number>`count(*)` }).from(customers),
      db
        .select({
          id: products.id,
          name: products.name,
          stockQuantity: products.stockQuantity,
          lowStockThreshold: products.lowStockThreshold,
          isActive: products.isActive,
          categoryName: categories.name,
        })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id)),
      db
        .select({ total: orders.total, createdAt: orders.createdAt })
        .from(orders)
        .where(and(gte(orders.createdAt, weekAgo), ne(orders.status, "CANCELLED"))),
      listAdminOrders({ limit: 6 }),
      getProductPopularity(),
      getBestSellers(5),
    ]);

  const totalRevenue = Number(revenueRows[0]?.revenue ?? 0);
  const totalOrders = Number(allOrders[0]?.count ?? 0);
  const newOrders = Number(newCountRows[0]?.count ?? 0);
  const totalCustomers = Number(customerCountRows[0]?.count ?? 0);
  const activeProducts = productRows.filter((p) => p.isActive).length;
  const lowStock = productRows.filter((p) => p.isActive && p.stockQuantity <= p.lowStockThreshold);
  const outOfStock = productRows.filter((p) => p.isActive && p.stockQuantity <= 0);

  const buckets: Array<{ key: string; label: string; total: number; count: number }> = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    buckets.push({ key: istDayKey(day), label: istWeekday(day), total: 0, count: 0 });
  }
  const bucketMap = new Map(buckets.map((b) => [b.key, b]));
  for (const order of weekOrders) {
    const bucket = bucketMap.get(istDayKey(order.createdAt));
    if (bucket) {
      bucket.total += order.total;
      bucket.count += 1;
    }
  }
  const maxDayTotal = Math.max(1, ...buckets.map((b) => b.total));
  const weekTotal = buckets.reduce((sum, b) => sum + b.total, 0);

  const topProducts = Object.entries(popularity)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, sold]) => ({ id, sold, name: productRows.find((p) => p.id === id)?.name ?? "Removed product" }));

  return (
    <div className="page-enter">
      <div className="stat-grid">
        <div className="stat-card gold">
          <span className="stat-label">
            <IndianRupee size={15} /> Total Sales Value
          </span>
          <div className="stat-value">{formatINR(totalRevenue)}</div>
          <p className="stat-note">All non-cancelled orders</p>
        </div>
        <div className="stat-card">
          <span className="stat-label">
            <ShoppingCart size={15} /> Total Orders
          </span>
          <div className="stat-value">{totalOrders}</div>
          <p className="stat-note">
            {newOrders > 0 ? (
              <Link href="/admin/orders?status=NEW" className="text-premium hover:underline">
                {newOrders} new order{newOrders === 1 ? "" : "s"} to confirm
              </Link>
            ) : (
              "No new orders waiting"
            )}
          </p>
        </div>
        <div className="stat-card">
          <span className="stat-label">
            <Users size={15} /> Customers
          </span>
          <div className="stat-value">{totalCustomers}</div>
          <p className="stat-note">Registered customer accounts</p>
        </div>
        <div className="stat-card">
          <span className="stat-label">
            <Package size={15} /> Products
          </span>
          <div className="stat-value">{activeProducts}</div>
          <p className="stat-note">Active of {productRows.length} total products</p>
        </div>
      </div>

      {lowStock.length > 0 ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dc9632]/40 bg-[#dc9632]/10 px-5 py-4">
          <p className="flex items-center gap-3 text-sm text-[#ffd08a]">
            <TriangleAlert size={17} /> {lowStock.length} product{lowStock.length === 1 ? " is" : "s are"} low on stock
            {outOfStock.length > 0 ? ` (${outOfStock.length} out of stock)` : ""}:{" "}
            <span className="text-ivory/70">{lowStock.slice(0, 3).map((p) => p.name).join(", ")}{lowStock.length > 3 ? "…" : ""}</span>
          </p>
          <Link href="/admin/inventory" className="btn btn-outline btn-sm">
            Update Stock
          </Link>
        </div>
      ) : null}

      <div className="admin-grid-2 mb-6">
        <div className="admin-card">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="!mb-0">Sales – Last 7 Days</h2>
            <span className="text-sm text-ivory/55">
              Week total: <strong className="text-premium">{formatINR(weekTotal)}</strong>
            </span>
          </div>
          <div className="chart-bars" role="img" aria-label="Bar chart of sales over the last 7 days">
            {buckets.map((bucket, index) => (
              <div className="chart-bar-col" key={bucket.key} title={`${bucket.label}: ${formatINR(bucket.total)} from ${bucket.count} order(s)`}>
                <span className="chart-bar-value">{bucket.total > 0 ? formatINR(bucket.total) : "–"}</span>
                <div
                  className="chart-bar"
                  style={{ height: `${Math.max(3, Math.round((bucket.total / maxDayTotal) * 100))}%`, animationDelay: `${index * 70}ms` }}
                />
                <span className="chart-bar-label">{bucket.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-card">
          <h2>Top Selling Products</h2>
          {topProducts.length === 0 ? (
            <p className="text-sm leading-6 text-ivory/50">
              No product sales yet. Top sellers will appear here once orders start coming in.
            </p>
          ) : (
            <div className="space-y-1">
              {topProducts.map((item, index) => (
                <div key={item.id} className="flex items-center justify-between gap-3 border-b border-royal/10 py-3 last:border-0">
                  <span className="flex min-w-0 items-center gap-3 text-sm text-ivory/80">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-royal/15 text-xs font-bold text-premium">
                      {index + 1}
                    </span>
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="whitespace-nowrap text-sm font-semibold text-premium">{item.sold} sold</span>
                </div>
              ))}
            </div>
          )}
          {bestSellers.length > 0 ? (
            <p className="mt-4 text-xs leading-5 text-ivory/40">
              Based on all non-cancelled orders. Bestsellers also appear on the storefront.
            </p>
          ) : null}
        </div>
      </div>

      <div className="admin-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="!mb-0">Recent Orders</h2>
          <Link href="/admin/orders" className="btn btn-outline btn-sm">
            View All Orders <ArrowRight size={14} />
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <div className="empty-state !py-10">
            <div className="empty-icon">
              <ShoppingCart size={26} />
            </div>
            <h3>No orders yet</h3>
            <p>New customer orders will appear here as soon as they are placed on the storefront.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="font-semibold text-cream">#{order.orderNumber}</td>
                    <td>
                      {order.customerName}
                      <div className="text-xs text-ivory/45">{order.mobile}</div>
                    </td>
                    <td>{order.items.reduce((n, i) => n + i.quantity, 0)}</td>
                    <td className="text-premium">{formatINR(order.total)}</td>
                    <td>
                      <span className={`badge badge-${order.status === "DELIVERED" ? "green" : order.status === "CANCELLED" ? "red" : order.status === "NEW" ? "blue" : "gold"}`}>
                        {statusLabel(order.status)}
                      </span>
                    </td>
                    <td className="!text-right">
                      <Link href={`/admin/orders/${order.id}`} className="btn btn-ghost btn-sm">
                        Manage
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
