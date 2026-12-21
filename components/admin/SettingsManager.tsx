"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ImagePlus, Pencil, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { apiRequest, uploadImage } from "@/lib/client";
import type { BannerDTO, SettingsDTO } from "@/lib/types";

type BannerForm = {
  id?: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  sortOrder: string;
  isActive: boolean;
};

const EMPTY_BANNER: BannerForm = { title: "", subtitle: "", imageUrl: "", linkUrl: "/shop", sortOrder: "0", isActive: true };

function ImageField({
  id,
  label,
  value,
  onChange,
  onError,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  onError: (message: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="flex gap-2">
        <input id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} placeholder="/images/... or https://..." />
        <label className="btn btn-outline btn-sm shrink-0">
          <Upload size={14} /> {uploading ? "..." : "Upload"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            className="sr-only"
            disabled={uploading}
            onChange={async (e) => {
              const file = e.target.files?.[0] ?? null;
              e.target.value = "";
              if (!file) return;
              setUploading(true);
              try {
                onChange(await uploadImage(file));
              } catch (err) {
                onError(err instanceof Error ? err.message : "Image upload failed.");
              } finally {
                setUploading(false);
              }
            }}
          />
        </label>
      </div>
      {value ? <img src={value} alt={`${label} preview`} className="mt-3 h-28 w-full rounded-xl border border-royal/20 object-cover" /> : null}
    </div>
  );
}

type AdminAccount = { id: string; name: string; email: string; username: string } | null;

export function SettingsManager({ initialSettings, initialBanners, initialAdmin }: { initialSettings: SettingsDTO; initialBanners: BannerDTO[]; initialAdmin: AdminAccount }) {
  const router = useRouter();
  const [settings, setSettings] = useState<SettingsDTO>(initialSettings);
  const [banners, setBanners] = useState<BannerDTO[]>(initialBanners);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [bannerModal, setBannerModal] = useState(false);
  const [bannerForm, setBannerForm] = useState<BannerForm>(EMPTY_BANNER);
  const [bannerError, setBannerError] = useState("");
  const [bannerSaving, setBannerSaving] = useState(false);
  const [busyBannerId, setBusyBannerId] = useState<string | null>(null);

  const [adminAccount, setAdminAccount] = useState<AdminAccount>(initialAdmin);
  const [accountForm, setAccountForm] = useState({ currentPassword: "", newUsername: "", newPassword: "", confirmPassword: "" });
  const [accountSaving, setAccountSaving] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [accountNotice, setAccountNotice] = useState("");

  const saveAccount = async (event: React.FormEvent) => {
    event.preventDefault();
    setAccountError("");
    setAccountNotice("");
    setAccountSaving(true);
    try {
      const data = await apiRequest<{ admin: AdminAccount; message: string }>("/api/admin/auth/account", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: accountForm.currentPassword,
          newUsername: accountForm.newUsername.trim(),
          newPassword: accountForm.newPassword,
          confirmPassword: accountForm.confirmPassword,
        }),
      });
      setAdminAccount(data.admin);
      setAccountForm({ currentPassword: "", newUsername: "", newPassword: "", confirmPassword: "" });
      setAccountNotice(data.message || "Admin account updated.");
      router.refresh();
    } catch (err) {
      setAccountError(err instanceof Error ? err.message : "Could not update the admin account.");
    } finally {
      setAccountSaving(false);
    }
  };

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const update = <K extends keyof SettingsDTO>(field: K, value: SettingsDTO[K]) => setSettings((prev) => ({ ...prev, [field]: value }));

  const saveSettings = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const { id: _id, ...payload } = settings;
      const data = await apiRequest<{ settings: SettingsDTO; message: string }>("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setSettings(data.settings);
      setNotice(data.message || "Shop settings saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  const openBannerCreate = () => {
    setBannerForm(EMPTY_BANNER);
    setBannerError("");
    setBannerModal(true);
  };

  const openBannerEdit = (banner: BannerDTO) => {
    setBannerForm({
      id: banner.id,
      title: banner.title,
      subtitle: banner.subtitle,
      imageUrl: banner.imageUrl,
      linkUrl: banner.linkUrl,
      sortOrder: String(banner.sortOrder),
      isActive: banner.isActive,
    });
    setBannerError("");
    setBannerModal(true);
  };

  const saveBanner = async (event: React.FormEvent) => {
    event.preventDefault();
    setBannerError("");
    setBannerSaving(true);
    try {
      const payload = {
        title: bannerForm.title.trim(),
        subtitle: bannerForm.subtitle.trim(),
        imageUrl: bannerForm.imageUrl.trim(),
        linkUrl: bannerForm.linkUrl.trim() || "/shop",
        sortOrder: Number(bannerForm.sortOrder) || 0,
        isActive: bannerForm.isActive,
      };
      const data = await apiRequest<{ banner: BannerDTO; message: string }>(
        bannerForm.id ? `/api/admin/banners/${bannerForm.id}` : "/api/admin/banners",
        { method: bannerForm.id ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      if (bannerForm.id) {
        setBanners((prev) => prev.map((b) => (b.id === bannerForm.id ? data.banner : b)));
      } else {
        setBanners((prev) => [...prev, data.banner]);
      }
      setNotice(data.message || "Banner saved.");
      setBannerModal(false);
      router.refresh();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Could not save the banner.");
    } finally {
      setBannerSaving(false);
    }
  };

  const deleteBanner = async (banner: BannerDTO) => {
    if (!window.confirm(`Delete the banner "${banner.title}"?`)) return;
    setBusyBannerId(banner.id);
    setError("");
    try {
      const data = await apiRequest<{ message: string }>(`/api/admin/banners/${banner.id}`, { method: "DELETE" });
      setBanners((prev) => prev.filter((b) => b.id !== banner.id));
      setNotice(data.message || "Banner deleted.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the banner.");
    } finally {
      setBusyBannerId(null);
    }
  };

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1>Settings &amp; Banners</h1>
          <p>Change shop details, homepage text, images and promotional banners without editing code.</p>
        </div>
      </div>

      {notice ? <div className="form-success mb-4">{notice}</div> : null}
      {error ? <div className="form-error mb-4" role="alert">{error}</div> : null}

      <form onSubmit={saveSettings} className="space-y-6" noValidate>
        <div className="admin-grid-2">
          <div className="space-y-6">
            <div className="admin-card">
              <h2>Shop Information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="s-shopName">Shop Name *</label>
                  <input id="s-shopName" className="input" value={settings.shopName} onChange={(e) => update("shopName", e.target.value)} required />
                </div>
                <div>
                  <label className="label" htmlFor="s-tagline">Tagline *</label>
                  <input id="s-tagline" className="input" value={settings.tagline} onChange={(e) => update("tagline", e.target.value)} required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="s-description">Short Description *</label>
                  <textarea id="s-description" className="textarea !min-h-[80px]" value={settings.description} onChange={(e) => update("description", e.target.value)} required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="s-address">Store Address *</label>
                  <textarea id="s-address" className="textarea !min-h-[80px]" value={settings.address} onChange={(e) => update("address", e.target.value)} required />
                </div>
                <div>
                  <label className="label" htmlFor="s-phone">Phone Number *</label>
                  <input id="s-phone" className="input" value={settings.phone} onChange={(e) => update("phone", e.target.value)} required />
                </div>
                <div>
                  <label className="label" htmlFor="s-whatsapp">WhatsApp Number (with country code) *</label>
                  <input id="s-whatsapp" className="input" value={settings.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} required placeholder="919505017797" />
                </div>
                <div>
                  <label className="label" htmlFor="s-email">Email (optional)</label>
                  <input id="s-email" type="email" className="input" value={settings.email} onChange={(e) => update("email", e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="s-hours">Opening Hours *</label>
                  <input id="s-hours" className="input" value={settings.openingHours} onChange={(e) => update("openingHours", e.target.value)} required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="s-footer">Footer Text</label>
                  <textarea id="s-footer" className="textarea !min-h-[70px]" value={settings.footerText} onChange={(e) => update("footerText", e.target.value)} />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h2>Homepage Hero</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="s-heroBadge">Hero Badge Text</label>
                  <input id="s-heroBadge" className="input" value={settings.heroBadge} onChange={(e) => update("heroBadge", e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="s-heroTitle">Hero Title *</label>
                  <input id="s-heroTitle" className="input" value={settings.heroTitle} onChange={(e) => update("heroTitle", e.target.value)} required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="s-heroSubtitle">Hero Subtitle *</label>
                  <textarea id="s-heroSubtitle" className="textarea !min-h-[70px]" value={settings.heroSubtitle} onChange={(e) => update("heroSubtitle", e.target.value)} required />
                </div>
                <div className="sm:col-span-2">
                  <ImageField id="s-heroImage" label="Hero Image *" value={settings.heroImage} onChange={(url) => update("heroImage", url)} onError={setError} />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h2>About Section</h2>
              <div className="grid gap-4">
                <div>
                  <label className="label" htmlFor="s-aboutTitle">About Title *</label>
                  <input id="s-aboutTitle" className="input" value={settings.aboutTitle} onChange={(e) => update("aboutTitle", e.target.value)} required />
                </div>
                <div>
                  <label className="label" htmlFor="s-aboutText">About Text *</label>
                  <textarea id="s-aboutText" className="textarea" value={settings.aboutText} onChange={(e) => update("aboutText", e.target.value)} required rows={5} />
                </div>
                <ImageField id="s-aboutImage" label="About Image *" value={settings.aboutImage} onChange={(url) => update("aboutImage", url)} onError={setError} />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="admin-card">
              <h2>Announcement &amp; Promotion</h2>
              <div className="space-y-4">
                <div>
                  <label className="label" htmlFor="s-announcement">Top Announcement Bar</label>
                  <input id="s-announcement" className="input" value={settings.announcement} onChange={(e) => update("announcement", e.target.value)} placeholder="Leave empty to hide the bar" />
                </div>
                <div>
                  <label className="label" htmlFor="s-promoTitle">Promotion Title</label>
                  <input id="s-promoTitle" className="input" value={settings.promoTitle} onChange={(e) => update("promoTitle", e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="s-promoText">Promotion Text</label>
                  <textarea id="s-promoText" className="textarea !min-h-[80px]" value={settings.promoText} onChange={(e) => update("promoText", e.target.value)} />
                </div>
                <label className="flex cursor-pointer items-center gap-3 text-sm text-ivory/80">
                  <input type="checkbox" className="h-4 w-4 accent-[#d4af37]" checked={settings.promoActive} onChange={(e) => update("promoActive", e.target.checked)} />
                  Show the promotion panel on the homepage
                </label>
              </div>
            </div>

            <div className="admin-card">
              <h2>Social Links &amp; Logo</h2>
              <div className="space-y-4">
                <div>
                  <label className="label" htmlFor="s-instagram">Instagram Link</label>
                  <input id="s-instagram" className="input" value={settings.instagram} onChange={(e) => update("instagram", e.target.value)} placeholder="https://instagram.com/..." />
                </div>
                <div>
                  <label className="label" htmlFor="s-facebook">Facebook Link</label>
                  <input id="s-facebook" className="input" value={settings.facebook} onChange={(e) => update("facebook", e.target.value)} placeholder="https://facebook.com/..." />
                </div>
                <div>
                  <label className="label" htmlFor="s-youtube">YouTube Link</label>
                  <input id="s-youtube" className="input" value={settings.youtube} onChange={(e) => update("youtube", e.target.value)} placeholder="https://youtube.com/..." />
                </div>
                <ImageField id="s-logoUrl" label="Custom Logo Image (optional)" value={settings.logoUrl} onChange={(url) => update("logoUrl", url)} onError={setError} />
              </div>
            </div>

            <div className="admin-card">
              <button type="submit" className="btn btn-gold btn-block btn-lg" disabled={saving}>
                <Save size={16} /> {saving ? "Saving..." : "Save Shop Settings"}
              </button>
              <p className="mt-3 text-center text-xs leading-5 text-ivory/40">Saved changes show on the storefront after a refresh.</p>
            </div>
          </div>
        </div>
      </form>

      <div className="admin-card mt-6">
        <h2>Admin Account</h2>
        <p className="mb-4 text-xs text-ivory/50">Change the admin username or password. You must enter the current password.</p>
        {accountNotice ? <div className="form-success mb-4">{accountNotice}</div> : null}
        {accountError ? <div className="form-error mb-4" role="alert">{accountError}</div> : null}
        {adminAccount ? <p className="mb-4 text-sm text-ivory/70">Signed in as <strong className="text-premium">{adminAccount.username}</strong> ({adminAccount.email})</p> : null}
        <form onSubmit={saveAccount} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="a-current">Current Password *</label>
            <input id="a-current" type="password" className="input" value={accountForm.currentPassword} onChange={(e) => setAccountForm((f) => ({ ...f, currentPassword: e.target.value }))} required />
          </div>
          <div>
            <label className="label" htmlFor="a-username">New Username (optional)</label>
            <input id="a-username" className="input" value={accountForm.newUsername} onChange={(e) => setAccountForm((f) => ({ ...f, newUsername: e.target.value }))} placeholder={adminAccount?.username ?? ""} />
          </div>
          <div>
            <label className="label" htmlFor="a-password">New Password (optional)</label>
            <input id="a-password" type="password" className="input" value={accountForm.newPassword} onChange={(e) => setAccountForm((f) => ({ ...f, newPassword: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="a-confirm">Confirm New Password</label>
            <input id="a-confirm" type="password" className="input" value={accountForm.confirmPassword} onChange={(e) => setAccountForm((f) => ({ ...f, confirmPassword: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn btn-gold btn-block" disabled={accountSaving}>
              {accountSaving ? "Saving..." : "Update Account"}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-card mt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="!mb-0">Homepage Banners</h2>
            <p className="mt-1 text-xs text-ivory/50">Active banners appear in the promotional strip on the homepage.</p>
          </div>
          <button type="button" className="btn btn-gold btn-sm" onClick={openBannerCreate}>
            <Plus size={15} /> Add Banner
          </button>
        </div>

        {banners.length === 0 ? (
          <div className="empty-state !py-8">
            <div className="empty-icon">
              <ImagePlus size={24} />
            </div>
            <h3>No banners yet</h3>
            <p>Add a banner to highlight a season, offer or collection on the homepage.</p>
            <button type="button" className="btn btn-gold btn-sm" onClick={openBannerCreate}>
              <Plus size={15} /> Add Banner
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {banners.map((banner) => (
              <div key={banner.id} className="overflow-hidden rounded-2xl border border-royal/15 bg-ink/35">
                <div className="relative h-36 bg-ink/60">
                  {banner.imageUrl ? <img src={banner.imageUrl} alt="" className="h-full w-full object-cover" /> : null}
                  <span className={`badge absolute left-3 top-3 ${banner.isActive ? "badge-green" : "badge-gray"}`}>{banner.isActive ? "Active" : "Hidden"}</span>
                  <span className="badge badge-gold absolute right-3 top-3">Order {banner.sortOrder}</span>
                </div>
                <div className="p-4">
                  <h3 className="!mb-1 font-playfair text-lg text-cream">{banner.title}</h3>
                  <p className="line-clamp-2 text-xs leading-5 text-ivory/55">{banner.subtitle || "No subtitle"}</p>
                  <p className="mt-1 truncate text-xs text-royal/80">Links to: {banner.linkUrl}</p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openBannerEdit(banner)}>
                      <Pencil size={13} /> Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteBanner(banner)} disabled={busyBannerId === banner.id}>
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {bannerModal ? (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => setBannerModal(false)}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-label={bannerForm.id ? "Edit banner" : "Add banner"} onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="!m-0 font-playfair text-xl text-cream">{bannerForm.id ? "Edit Banner" : "Add Banner"}</h2>
              <button type="button" className="icon-btn !h-9 !w-9" aria-label="Close" onClick={() => setBannerModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={saveBanner} className="space-y-4" noValidate>
              <div>
                <label className="label" htmlFor="b-title">Title *</label>
                <input id="b-title" className="input" value={bannerForm.title} onChange={(e) => setBannerForm((f) => ({ ...f, title: e.target.value }))} required maxLength={120} />
              </div>
              <div>
                <label className="label" htmlFor="b-subtitle">Subtitle</label>
                <textarea id="b-subtitle" className="textarea !min-h-[70px]" value={bannerForm.subtitle} onChange={(e) => setBannerForm((f) => ({ ...f, subtitle: e.target.value }))} maxLength={300} />
              </div>
              <ImageField
                id="b-image"
                label="Banner Image"
                value={bannerForm.imageUrl}
                onChange={(url) => setBannerForm((f) => ({ ...f, imageUrl: url }))}
                onError={setBannerError}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="b-link">Link</label>
                  <input id="b-link" className="input" value={bannerForm.linkUrl} onChange={(e) => setBannerForm((f) => ({ ...f, linkUrl: e.target.value }))} placeholder="/shop or /shop?category=..." />
                </div>
                <div>
                  <label className="label" htmlFor="b-order">Sort Order</label>
                  <input id="b-order" className="input" value={bannerForm.sortOrder} onChange={(e) => setBannerForm((f) => ({ ...f, sortOrder: e.target.value }))} inputMode="numeric" />
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-3 text-sm text-ivory/80">
                <input type="checkbox" className="h-4 w-4 accent-[#d4af37]" checked={bannerForm.isActive} onChange={(e) => setBannerForm((f) => ({ ...f, isActive: e.target.checked }))} />
                Show this banner on the homepage
              </label>
              {bannerError ? <div className="form-error" role="alert">{bannerError}</div> : null}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setBannerModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-gold btn-sm" disabled={bannerSaving}>{bannerSaving ? "Saving..." : bannerForm.id ? "Save Changes" : "Create Banner"}</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
