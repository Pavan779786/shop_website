"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { apiRequest, uploadImage } from "@/lib/client";
import type { CategoryDTO } from "@/lib/types";

type FormState = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: string;
  isActive: boolean;
};

const EMPTY: FormState = { name: "", slug: "", description: "", imageUrl: "", sortOrder: "0", isActive: true };

export function CategoriesManager() {
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    try {
      const data = await apiRequest<{ categories: CategoryDTO[] }>("/api/admin/categories");
      setCategories(data.categories ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load categories.");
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

  const openCreate = () => {
    setForm(EMPTY);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (category: CategoryDTO) => {
    setForm({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageUrl: category.imageUrl,
      sortOrder: String(category.sortOrder),
      isActive: category.isActive,
    });
    setFormError("");
    setModalOpen(true);
  };

  const update = (field: keyof FormState, value: string | boolean) => setForm((prev) => ({ ...prev, [field]: value }));

  const upload = async (file: File | null) => {
    if (!file) return;
    setFormError("");
    setUploading(true);
    try {
      const url = await uploadImage(file);
      update("imageUrl", url);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        sortOrder: Number(form.sortOrder) || 0,
        isActive: form.isActive,
      };
      const data = await apiRequest<{ category: CategoryDTO; message: string }>(
        form.id ? `/api/admin/categories/${form.id}` : "/api/admin/categories",
        { method: form.id ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      if (form.id) {
        setCategories((prev) => prev.map((c) => (c.id === form.id ? data.category : c)));
      } else {
        setCategories((prev) => [...prev, data.category]);
      }
      setNotice(data.message || "Category saved.");
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save the category.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category: CategoryDTO) => {
    if (!window.confirm(`Delete the category "${category.name}"? Categories with products cannot be deleted.`)) return;
    setBusyId(category.id);
    setError("");
    try {
      const data = await apiRequest<{ message: string }>(`/api/admin/categories/${category.id}`, { method: "DELETE" });
      setCategories((prev) => prev.filter((c) => c.id !== category.id));
      setNotice(data.message || "Category deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the category.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1>Categories</h1>
          <p>Categories organise your products in the shop menu and homepage.</p>
        </div>
        <button type="button" className="btn btn-gold btn-sm" onClick={openCreate}>
          <Plus size={15} /> Add Category
        </button>
      </div>

      {notice ? <div className="form-success mb-4">{notice}</div> : null}
      {error ? <div className="form-error mb-4" role="alert">{error}</div> : null}

      <div className="admin-card">
        {loading ? (
          <p className="py-10 text-center text-sm text-ivory/50">Loading categories...</p>
        ) : categories.length === 0 ? (
          <div className="empty-state !py-10">
            <h3>No categories yet</h3>
            <p>Create a category such as Dry Fruits, Nuts, Seeds or Spices to start adding products.</p>
            <button type="button" className="btn btn-gold btn-sm" onClick={openCreate}>
              <Plus size={15} /> Add Category
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Slug</th>
                  <th>Products</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th className="!text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {category.imageUrl ? (
                          <img src={category.imageUrl} alt="" className="h-11 w-11 rounded-lg border border-royal/20 object-cover" />
                        ) : (
                          <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-dashed border-royal/25 text-[0.6rem] text-ivory/35">No image</span>
                        )}
                        <div>
                          <div className="font-medium text-cream">{category.name}</div>
                          {category.description ? <div className="max-w-xs truncate text-xs text-ivory/45">{category.description}</div> : null}
                        </div>
                      </div>
                    </td>
                    <td className="text-ivory/60">/{category.slug}</td>
                    <td>{category.productCount ?? 0}</td>
                    <td>{category.sortOrder}</td>
                    <td>
                      <span className={`badge ${category.isActive ? "badge-green" : "badge-gray"}`}>{category.isActive ? "Active" : "Hidden"}</span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" className="icon-btn !h-8 !w-8" title="Edit category" aria-label={`Edit ${category.name}`} onClick={() => openEdit(category)}>
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn !h-8 !w-8 !text-[#ffadad]"
                          title="Delete category"
                          aria-label={`Delete ${category.name}`}
                          onClick={() => remove(category)}
                          disabled={busyId === category.id}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen ? (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => setModalOpen(false)}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-label={form.id ? "Edit category" : "Add category"} onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="!m-0 font-playfair text-xl text-cream">{form.id ? "Edit Category" : "Add Category"}</h2>
              <button type="button" className="icon-btn !h-9 !w-9" aria-label="Close" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={save} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="c-name">Name *</label>
                  <input id="c-name" className="input" value={form.name} onChange={(e) => update("name", e.target.value)} required maxLength={80} placeholder="e.g. Dry Fruits" />
                </div>
                <div>
                  <label className="label" htmlFor="c-slug">Slug (optional)</label>
                  <input id="c-slug" className="input" value={form.slug} onChange={(e) => update("slug", e.target.value)} maxLength={90} placeholder="Auto from name" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="c-desc">Description</label>
                  <textarea id="c-desc" className="textarea !min-h-[80px]" value={form.description} onChange={(e) => update("description", e.target.value)} maxLength={600} />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="c-image">Image URL</label>
                  <div className="flex gap-2">
                    <input id="c-image" className="input" value={form.imageUrl} onChange={(e) => update("imageUrl", e.target.value)} placeholder="/images/almonds.jpg or upload" />
                    <label className="btn btn-outline btn-sm shrink-0">
                      <Upload size={14} /> {uploading ? "..." : "Upload"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                        className="sr-only"
                        disabled={uploading}
                        onChange={(e) => {
                          void upload(e.target.files?.[0] ?? null);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                  {form.imageUrl ? <img src={form.imageUrl} alt="Category preview" className="mt-3 h-28 w-full rounded-xl border border-royal/20 object-cover" /> : null}
                </div>
                <div>
                  <label className="label" htmlFor="c-order">Sort Order</label>
                  <input id="c-order" className="input" value={form.sortOrder} onChange={(e) => update("sortOrder", e.target.value)} inputMode="numeric" />
                  <p className="mt-1 text-xs text-ivory/40">Lower numbers appear first.</p>
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex cursor-pointer items-center gap-3 text-sm text-ivory/80">
                    <input type="checkbox" className="h-4 w-4 accent-[#d4af37]" checked={form.isActive} onChange={(e) => update("isActive", e.target.checked)} />
                    Show this category in the shop
                  </label>
                </div>
              </div>
              {formError ? <div className="form-error" role="alert">{formError}</div> : null}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold btn-sm" disabled={saving || uploading}>
                  {saving ? "Saving..." : form.id ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
