"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/client";
import { formatINR } from "@/lib/format";
import type { ProductDTO } from "@/lib/types";

function togglePayload(product: ProductDTO, isActive: boolean) {
  return {
    name: product.name,
    slug: product.slug,
    description: product.description,
    categoryId: product.categoryId,
    imageUrl: product.imageUrl,
    stockQuantity: product.stockQuantity,
    lowStockThreshold: product.lowStockThreshold,
    isActive,
    isFeatured: product.isFeatured,
    variants: product.variants.map((v) => ({
      weightLabel: v.weightLabel,
      weightGrams: v.weightGrams,
      price: v.price,
      salePrice: v.salePrice,
    })),
  };
}

export function ProductsManager() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setError("");
    try {
      const data = await apiRequest<{ products: ProductDTO[] }>("/api/admin/products");
      setProducts(data.products ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) map.set(p.categoryId, p.category.name);
    return [...map.entries()];
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.categoryId !== categoryFilter) return false;
      if (!q) return true;
      return `${p.name} ${p.slug} ${p.category.name}`.toLowerCase().includes(q);
    });
  }, [products, query, categoryFilter]);

  const toggleActive = async (product: ProductDTO) => {
    setBusyId(product.id);
    setError("");
    try {
      const data = await apiRequest<{ product: ProductDTO; message: string }>(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        body: JSON.stringify(togglePayload(product, !product.isActive)),
      });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product : p)));
      setNotice(data.message || "Product updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the product.");
    } finally {
      setBusyId(null);
    }
  };

  const toggleFeatured = async (product: ProductDTO) => {
    setBusyId(product.id);
    setError("");
    try {
      const payload = { ...togglePayload(product, product.isActive), isFeatured: !product.isFeatured };
      const data = await apiRequest<{ product: ProductDTO; message: string }>(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product : p)));
      setNotice(data.message || "Product updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the product.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (product: ProductDTO) => {
    if (!window.confirm(`Delete "${product.name}" permanently? This also removes its pack options. This cannot be undone.`)) return;
    setBusyId(product.id);
    setError("");
    try {
      const data = await apiRequest<{ message: string }>(`/api/admin/products/${product.id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setNotice(data.message || "Product deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the product.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1>Products</h1>
          <p>{products.length} product{products.length === 1 ? "" : "s"} in your catalogue. Changes appear on the storefront immediately.</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-gold btn-sm">
          <Plus size={15} /> Add Product
        </Link>
      </div>

      {notice ? <div className="form-success mb-4">{notice}</div> : null}
      {error ? <div className="form-error mb-4" role="alert">{error}</div> : null}

      <div className="admin-card">
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-royal/70" />
            <input
              className="input !pl-10"
              placeholder="Search by product name, slug or category"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search products"
            />
          </div>
          <select className="select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter by category">
            <option value="all">All categories</option>
            {categories.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-ivory/50">Loading products...</p>
        ) : filtered.length === 0 ? (
          <div className="empty-state !py-10">
            <h3>No products found</h3>
            <p>{products.length === 0 ? "Add your first product to start selling." : "Try a different search or category filter."}</p>
            {products.length === 0 ? (
              <Link href="/admin/products/new" className="btn btn-gold btn-sm">
                <Plus size={15} /> Add Product
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table !min-w-[900px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Packs &amp; Prices</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th className="!text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => {
                  const busy = busyId === product.id;
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <img src={product.imageUrl} alt="" className="h-12 w-12 rounded-lg border border-royal/20 object-cover" />
                          <div>
                            <Link href={`/admin/products/${product.id}`} className="font-medium text-cream hover:text-premium">
                              {product.name}
                            </Link>
                            <div className="text-xs text-ivory/40">/{product.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td>{product.category.name}</td>
                      <td>
                        <div className="flex flex-wrap gap-1.5">
                          {product.variants.map((v) => (
                            <span key={v.id} className="rounded-md border border-royal/15 bg-ink/40 px-2 py-0.5 text-xs text-ivory/70">
                              {v.weightLabel}: <span className="text-premium">{formatINR(v.effectivePrice)}</span>
                              {v.salePrice !== null ? <span className="ml-1 text-ivory/35 line-through">{formatINR(v.price)}</span> : null}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span className={`font-semibold ${product.stockQuantity <= 0 ? "text-[#ffadad]" : product.stockQuantity <= product.lowStockThreshold ? "text-[#ffd08a]" : "text-[#9fe4ad]"}`}>
                          {product.stockQuantity}
                        </span>
                        <div className="text-xs text-ivory/40">Low at {product.lowStockThreshold}</div>
                      </td>
                      <td>
                        <div className="flex flex-col items-start gap-1">
                          <span className={`badge ${product.isActive ? "badge-green" : "badge-gray"}`}>{product.isActive ? "Active" : "Hidden"}</span>
                          {product.isFeatured ? <span className="badge badge-gold">Featured</span> : null}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            className="icon-btn !h-8 !w-8"
                            title={product.isActive ? "Hide from shop" : "Show in shop"}
                            aria-label={product.isActive ? `Hide ${product.name}` : `Show ${product.name}`}
                            onClick={() => toggleActive(product)}
                            disabled={busy}
                          >
                            {product.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                          </button>
                          <button
                            type="button"
                            className="icon-btn !h-8 !w-8"
                            title={product.isFeatured ? "Remove from featured" : "Mark as featured"}
                            aria-label={`Toggle featured for ${product.name}`}
                            onClick={() => toggleFeatured(product)}
                            disabled={busy}
                          >
                            <span className="text-xs">★</span>
                          </button>
                          <Link href={`/admin/products/${product.id}`} className="icon-btn !h-8 !w-8" title="Edit product" aria-label={`Edit ${product.name}`}>
                            <Pencil size={14} />
                          </Link>
                          <button
                            type="button"
                            className="icon-btn !h-8 !w-8 !text-[#ffadad]"
                            title="Delete product"
                            aria-label={`Delete ${product.name}`}
                            onClick={() => remove(product)}
                            disabled={busy}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
