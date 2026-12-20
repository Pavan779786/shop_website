"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ImagePlus, Plus, Save, Trash2, Upload } from "lucide-react";
import { apiRequest, toPaise, toRupees, uploadImage } from "@/lib/client";
import { formatINR } from "@/lib/format";
import type { CategoryDTO, ProductDTO } from "@/lib/types";

type VariantForm = {
  key: string;
  weightLabel: string;
  weightGrams: string;
  price: string;
  salePrice: string;
};

const DEFAULT_VARIANTS: VariantForm[] = [
  { key: "v1", weightLabel: "100g", weightGrams: "100", price: "", salePrice: "" },
  { key: "v2", weightLabel: "250g", weightGrams: "250", price: "", salePrice: "" },
  { key: "v3", weightLabel: "500g", weightGrams: "500", price: "", salePrice: "" },
  { key: "v4", weightLabel: "1kg", weightGrams: "1000", price: "", salePrice: "" },
];

function newKey() {
  return `v-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(productId);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [stockQuantity, setStockQuantity] = useState("10");
  const [lowStockThreshold, setLowStockThreshold] = useState("5");
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [variants, setVariants] = useState<VariantForm[]>(DEFAULT_VARIANTS);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const catData = await apiRequest<{ categories: CategoryDTO[] }>("/api/admin/categories");
        if (!active) return;
        setCategories(catData.categories ?? []);
        setCategoryId((prev) => prev || catData.categories?.[0]?.id || "");

        if (productId) {
          const data = await apiRequest<{ product: ProductDTO }>(`/api/admin/products/${productId}`);
          if (!active || !data.product) return;
          const p = data.product;
          setName(p.name);
          setSlug(p.slug);
          setCategoryId(p.categoryId);
          setDescription(p.description);
          setImageUrl(p.imageUrl);
          setStockQuantity(String(p.stockQuantity));
          setLowStockThreshold(String(p.lowStockThreshold));
          setIsActive(p.isActive);
          setIsFeatured(p.isFeatured);
          setVariants(
            p.variants.map((v) => ({
              key: v.id,
              weightLabel: v.weightLabel,
              weightGrams: String(v.weightGrams),
              price: toRupees(v.price),
              salePrice: v.salePrice !== null ? toRupees(v.salePrice) : "",
            })),
          );
        }
      } catch (err) {
        if (active) setLoadError(err instanceof Error ? err.message : "Could not load the product form.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [productId]);

  const updateVariant = (key: string, field: keyof VariantForm, value: string) => {
    setVariants((prev) => prev.map((v) => (v.key === key ? { ...v, [field]: value } : v)));
  };

  const addVariant = () => {
    setVariants((prev) => [...prev, { key: newKey(), weightLabel: "", weightGrams: "", price: "", salePrice: "" }]);
  };

  const removeVariant = (key: string) => {
    setVariants((prev) => (prev.length > 1 ? prev.filter((v) => v.key !== key) : prev));
  };

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImageUrl(url);
      setNotice("Image uploaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!categoryId) {
      setError("Choose a category. If no category exists, create one first.");
      return;
    }
    if (!imageUrl) {
      setError("Upload a product image or paste an image link.");
      return;
    }
    const payloadVariants = variants.map((v) => ({
      weightLabel: v.weightLabel.trim(),
      weightGrams: Number(v.weightGrams),
      price: toPaise(v.price),
      salePrice: v.salePrice.trim() === "" ? null : toPaise(v.salePrice),
    }));
    if (payloadVariants.some((v) => !v.weightLabel || !Number.isFinite(v.weightGrams) || v.weightGrams <= 0)) {
      setError("Every pack needs a weight label (for example 250g) and weight in grams.");
      return;
    }
    if (payloadVariants.some((v) => v.price < 100)) {
      setError("Every pack needs a regular price of at least ₹1.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        categoryId,
        imageUrl,
        stockQuantity: Number(stockQuantity) || 0,
        lowStockThreshold: Number(lowStockThreshold) || 0,
        isActive,
        isFeatured,
        variants: payloadVariants,
      };
      const data = await apiRequest<{ message: string }>(isEdit ? `/api/admin/products/${productId}` : "/api/admin/products", {
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      router.push("/admin/products");
      router.refresh();
      setNotice(data.message || "Saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the product.");
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="py-12 text-center text-sm text-ivory/50">Loading...</p>;
  }

  if (loadError) {
    return (
      <div className="admin-card">
        <div className="form-error" role="alert">{loadError}</div>
        <Link href="/admin/products" className="btn btn-outline btn-sm mt-4">
          <ArrowLeft size={14} /> Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <Link href="/admin/products" className="mb-3 inline-flex items-center gap-2 text-sm text-royal hover:text-premium">
            <ArrowLeft size={15} /> Back to Products
          </Link>
          <h1>{isEdit ? "Edit Product" : "Add New Product"}</h1>
          <p>{isEdit ? "Update packs, prices, images and stock. Customers see the changes at once." : "Create a product with its own pack sizes and prices."}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {notice ? <div className="form-success">{notice}</div> : null}
        {error ? <div className="form-error" role="alert">{error}</div> : null}

        <div className="admin-grid-2">
          <div className="space-y-6">
            <div className="admin-card">
              <h2>Product Information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="p-name">Product Name *</label>
                  <input id="p-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} placeholder="e.g. Premium California Almonds" />
                </div>
                <div>
                  <label className="label" htmlFor="p-category">Category *</label>
                  <select id="p-category" className="select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                    {categories.length === 0 ? <option value="">No categories yet</option> : null}
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}{c.isActive ? "" : " (hidden)"}
                      </option>
                    ))}
                  </select>
                  {categories.length === 0 ? (
                    <p className="mt-2 text-xs text-[#ffd08a]">
                      Create a category first in{" "}
                      <Link href="/admin/categories" className="underline">Categories</Link>.
                    </p>
                  ) : null}
                </div>
                <div>
                  <label className="label" htmlFor="p-slug">URL Slug (optional)</label>
                  <input id="p-slug" className="input" value={slug} onChange={(e) => setSlug(e.target.value)} maxLength={90} placeholder="Generated from the name if left empty" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="p-description">Description *</label>
                  <textarea id="p-description" className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} required maxLength={4000} placeholder="Describe the product, its taste, origin and quality." rows={5} />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="!mb-0">Pack Sizes &amp; Prices</h2>
                  <p className="mt-1 text-xs text-ivory/50">Each pack has its own regular price and optional discount price. Enter prices in rupees (₹).</p>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={addVariant}>
                  <Plus size={14} /> Add Pack
                </button>
              </div>

              <div className="space-y-3">
                {variants.map((variant, index) => {
                  const price = toPaise(variant.price);
                  const sale = variant.salePrice.trim() === "" ? null : toPaise(variant.salePrice);
                  const effective = sale !== null && sale < price ? sale : price;
                  const discount = sale !== null && sale < price && price > 0 ? Math.round(((price - sale) / price) * 100) : 0;
                  return (
                    <div key={variant.key} className="rounded-2xl border border-royal/15 bg-ink/35 p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-royal">Pack {index + 1}</span>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 text-xs text-ivory/50 hover:text-[#ffadad] disabled:opacity-30"
                          onClick={() => removeVariant(variant.key)}
                          disabled={variants.length <= 1}
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-4">
                        <div>
                          <label className="label" htmlFor={`w-${variant.key}`}>Label *</label>
                          <input id={`w-${variant.key}`} className="input" value={variant.weightLabel} onChange={(e) => updateVariant(variant.key, "weightLabel", e.target.value)} placeholder="250g" maxLength={20} />
                        </div>
                        <div>
                          <label className="label" htmlFor={`g-${variant.key}`}>Weight (grams) *</label>
                          <input id={`g-${variant.key}`} className="input" value={variant.weightGrams} onChange={(e) => updateVariant(variant.key, "weightGrams", e.target.value)} inputMode="numeric" placeholder="250" />
                        </div>
                        <div>
                          <label className="label" htmlFor={`pr-${variant.key}`}>Regular Price (₹) *</label>
                          <input id={`pr-${variant.key}`} className="input" value={variant.price} onChange={(e) => updateVariant(variant.key, "price", e.target.value)} inputMode="decimal" placeholder="499" />
                        </div>
                        <div>
                          <label className="label" htmlFor={`sp-${variant.key}`}>Offer Price (₹)</label>
                          <input id={`sp-${variant.key}`} className="input" value={variant.salePrice} onChange={(e) => updateVariant(variant.key, "salePrice", e.target.value)} inputMode="decimal" placeholder="Optional" />
                        </div>
                      </div>
                      {price > 0 ? (
                        <p className="mt-3 text-xs text-ivory/50">
                          Customer pays <strong className="text-premium">{formatINR(effective)}</strong>
                          {discount > 0 ? <span className="ml-2 text-[#9fe4ad]">{discount}% off ({formatINR(price)} regular)</span> : " (no discount)"}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="admin-card">
              <h2>Product Image</h2>
              <div className="mb-4 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-royal/30 bg-ink/50">
                {imageUrl ? (
                  <img src={imageUrl} alt="Product preview" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex flex-col items-center gap-2 text-xs text-ivory/40">
                    <ImagePlus size={26} /> No image yet
                  </span>
                )}
              </div>
              <label className={`btn btn-outline btn-sm btn-block ${uploading ? "opacity-60" : ""}`}>
                <Upload size={14} /> {uploading ? "Uploading..." : "Upload Image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => {
                    void handleUpload(e.target.files?.[0] ?? null);
                    e.target.value = "";
                  }}
                />
              </label>
              <p className="mt-2 text-xs leading-5 text-ivory/40">JPG, PNG, WebP, GIF or AVIF up to 6 MB. Images are resized automatically.</p>
              <div className="mt-4">
                <label className="label" htmlFor="p-image">Or Image URL</label>
                <input id="p-image" className="input" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/images/almonds.jpg or https://..." />
              </div>
            </div>

            <div className="admin-card">
              <h2>Stock &amp; Visibility</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="p-stock">Stock Quantity *</label>
                  <input id="p-stock" className="input" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} inputMode="numeric" />
                </div>
                <div>
                  <label className="label" htmlFor="p-low">Low Stock Alert At</label>
                  <input id="p-low" className="input" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} inputMode="numeric" />
                </div>
              </div>
              <p className="mt-2 text-xs leading-5 text-ivory/40">
                Stock is one count for the whole product. It goes down when an order is confirmed and comes back if the order is cancelled.
              </p>
              <div className="mt-5 space-y-3">
                <label className="flex cursor-pointer items-center gap-3 text-sm text-ivory/80">
                  <input type="checkbox" className="h-4 w-4 accent-[#d4af37]" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                  <span><strong className="text-cream">Active</strong> – show this product in the shop</span>
                </label>
                <label className="flex cursor-pointer items-center gap-3 text-sm text-ivory/80">
                  <input type="checkbox" className="h-4 w-4 accent-[#d4af37]" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                  <span><strong className="text-cream">Featured</strong> – show in Royal Picks on the homepage</span>
                </label>
              </div>
            </div>

            <div className="admin-card">
              <button type="submit" className="btn btn-gold btn-block btn-lg" disabled={saving || uploading}>
                <Save size={16} /> {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
              </button>
              <Link href="/admin/products" className="btn btn-ghost btn-sm btn-block mt-3">
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
