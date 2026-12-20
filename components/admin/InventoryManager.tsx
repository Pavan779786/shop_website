"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Boxes, PackageX, Save, TriangleAlert } from "lucide-react";
import { apiRequest } from "@/lib/client";
import { formatDateTime } from "@/lib/format";

export type InventoryProduct = {
  id: string;
  name: string;
  stockQuantity: number;
  lowStockThreshold: number;
  isActive: boolean;
  categoryName: string;
};

export type InventoryLog = {
  id: string;
  productName: string;
  change: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdBy: string;
  createdAt: string;
};

export function InventoryManager({ products, logs }: { products: InventoryProduct[]; logs: InventoryLog[] }) {
  const router = useRouter();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [mode, setMode] = useState<"ADJUST" | "SET">("ADJUST");
  const [value, setValue] = useState("");
  const [reason, setReason] = useState("");
  const [threshold, setThreshold] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selected = products.find((p) => p.id === productId);

  useEffect(() => {
    if (!selected) return;
    setThreshold(String(selected.lowStockThreshold));
  }, [selected]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const totalUnits = products.reduce((sum, p) => sum + p.stockQuantity, 0);
  const lowStock = products.filter((p) => p.isActive && p.stockQuantity <= p.lowStockThreshold);
  const outOfStock = products.filter((p) => p.isActive && p.stockQuantity <= 0);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!productId) {
      setError("Choose a product.");
      return;
    }
    const numeric = Number(value);
    if (value.trim() === "" || !Number.isFinite(numeric) || !Number.isInteger(numeric)) {
      setError(mode === "SET" ? "Enter the new stock quantity as a whole number." : "Enter a whole number change, for example 20 or -5.");
      return;
    }
    if (mode === "SET" && numeric < 0) {
      setError("Stock cannot be negative.");
      return;
    }
    if (reason.trim().length < 2) {
      setError("Add a short reason, for example 'New stock received'.");
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        productId,
        mode,
        value: numeric,
        reason: reason.trim(),
      };
      if (threshold.trim() !== "" && Number.isFinite(Number(threshold))) payload.lowStockThreshold = Number(threshold);
      const data = await apiRequest<{ message: string }>("/api/admin/inventory", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setNotice(data.message || "Stock updated.");
      setValue("");
      setReason("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update stock.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1>Inventory</h1>
          <p>Adjust stock when new supply arrives or items are damaged. Every change is recorded in the stock history.</p>
        </div>
      </div>

      {notice ? <div className="form-success mb-4">{notice}</div> : null}
      {error ? <div className="form-error mb-4" role="alert">{error}</div> : null}

      <div className="stat-grid !mb-5">
        <div className="stat-card gold">
          <span className="stat-label"><Boxes size={15} /> Total Units in Stock</span>
          <div className="stat-value">{totalUnits}</div>
          <p className="stat-note">Across {products.length} product{products.length === 1 ? "" : "s"}</p>
        </div>
        <div className="stat-card">
          <span className="stat-label"><TriangleAlert size={15} /> Low Stock</span>
          <div className="stat-value">{lowStock.length}</div>
          <p className="stat-note">At or below the alert level</p>
        </div>
        <div className="stat-card">
          <span className="stat-label"><PackageX size={15} /> Out of Stock</span>
          <div className="stat-value">{outOfStock.length}</div>
          <p className="stat-note">Active products with zero stock</p>
        </div>
        <div className="stat-card">
          <span className="stat-label"><Boxes size={15} /> Stock Records</span>
          <div className="stat-value">{logs.length}</div>
          <p className="stat-note">Recent adjustments shown below</p>
        </div>
      </div>

      <div className="admin-grid-2 mb-6">
        <div className="admin-card">
          <h2>Stock Levels</h2>
          {products.length === 0 ? (
            <p className="text-sm text-ivory/50">No products yet. Add products first.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Alert At</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const out = product.stockQuantity <= 0;
                    const low = !out && product.stockQuantity <= product.lowStockThreshold;
                    return (
                      <tr key={product.id}>
                        <td>
                          <button type="button" className="text-left font-medium text-cream hover:text-premium" onClick={() => setProductId(product.id)}>
                            {product.name}
                          </button>
                          {!product.isActive ? <span className="ml-2 text-xs text-ivory/40">(hidden)</span> : null}
                        </td>
                        <td>{product.categoryName}</td>
                        <td className={`font-semibold ${out ? "text-[#ffadad]" : low ? "text-[#ffd08a]" : "text-[#9fe4ad]"}`}>{product.stockQuantity}</td>
                        <td>{product.lowStockThreshold}</td>
                        <td>
                          <span className={`badge ${out ? "badge-red" : low ? "badge-amber" : "badge-green"}`}>{out ? "Out of Stock" : low ? "Low Stock" : "Healthy"}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <form onSubmit={submit} className="admin-card">
          <h2>Adjust Stock</h2>
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="inv-product">Product</label>
              <select id="inv-product" className="select" value={productId} onChange={(e) => setProductId(e.target.value)}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — current stock {p.stockQuantity}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="label">Change Type</span>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={`variant-btn !text-center ${mode === "ADJUST" ? "active" : ""}`} onClick={() => setMode("ADJUST")}>
                  <strong>Add / Remove</strong>
                  <span>+20 or −5</span>
                </button>
                <button type="button" className={`variant-btn !text-center ${mode === "SET" ? "active" : ""}`} onClick={() => setMode("SET")}>
                  <strong>Set Exact Stock</strong>
                  <span>Counted total</span>
                </button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="inv-value">{mode === "SET" ? "New Stock Quantity" : "Change (+/−)"}</label>
                <input id="inv-value" className="input" value={value} onChange={(e) => setValue(e.target.value)} inputMode="numeric" placeholder={mode === "SET" ? "e.g. 40" : "e.g. 20 or -5"} />
              </div>
              <div>
                <label className="label" htmlFor="inv-threshold">Low Stock Alert At</label>
                <input id="inv-threshold" className="input" value={threshold} onChange={(e) => setThreshold(e.target.value)} inputMode="numeric" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="inv-reason">Reason *</label>
              <input id="inv-reason" className="input" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} placeholder="e.g. New stock received from supplier" />
            </div>
            {selected ? (
              <p className="rounded-xl border border-royal/15 bg-ink/40 p-3 text-xs leading-5 text-ivory/60">
                {selected.name}: current stock is <strong className="text-cream">{selected.stockQuantity}</strong>.
                {value.trim() !== "" && Number.isFinite(Number(value)) ? (
                  <>
                    {" "}After saving it will be{" "}
                    <strong className="text-premium">{mode === "SET" ? Number(value) : selected.stockQuantity + Number(value)}</strong>.
                  </>
                ) : null}
              </p>
            ) : null}
            <button type="submit" className="btn btn-gold btn-block" disabled={saving || products.length === 0}>
              <Save size={15} /> {saving ? "Updating..." : "Update Stock"}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h2>Stock History</h2>
        {logs.length === 0 ? (
          <p className="text-sm leading-6 text-ivory/50">No stock changes recorded yet. Adjustments and confirmed orders will appear here.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table !min-w-[820px]">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Product</th>
                  <th>Change</th>
                  <th>Before → After</th>
                  <th>Reason</th>
                  <th>By</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap text-xs text-ivory/60">{formatDateTime(log.createdAt)}</td>
                    <td>{log.productName}</td>
                    <td className={`font-semibold ${log.change > 0 ? "text-[#9fe4ad]" : log.change < 0 ? "text-[#ffadad]" : "text-ivory/60"}`}>
                      {log.change > 0 ? `+${log.change}` : log.change}
                    </td>
                    <td className="whitespace-nowrap">{log.previousStock} → {log.newStock}</td>
                    <td className="text-ivory/70">{log.reason}</td>
                    <td className="text-xs text-ivory/50">{log.createdBy}</td>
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
