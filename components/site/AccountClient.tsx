"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Package, Save, ShoppingBag, UserRound } from "lucide-react";
import { OrderStatusIcon } from "@/components/site/OrderDetail";
import { formatDate, formatINR, statusLabel } from "@/lib/format";
import type { OrderDTO } from "@/lib/types";

type Profile = {
  name: string;
  email: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export function AccountClient({ initialProfile, orders }: { initialProfile: Profile; orders: OrderDTO[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "profile">("orders");
  const [profile, setProfile] = useState(initialProfile);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const update = (field: keyof Profile, value: string) => setProfile((prev) => ({ ...prev, [field]: value }));

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not save your profile.");
      } else {
        setMessage("Profile saved.");
        router.refresh();
      }
    } catch {
      setError("Network problem. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.dispatchEvent(new Event("ydf:cart-refresh"));
      router.push("/");
      router.refresh();
    } catch {
      setLoggingOut(false);
      setError("Could not sign out. Please try again.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="admin-card !h-fit !p-5">
        <div className="mb-5 flex items-center gap-3 border-b border-royal/10 pb-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-royal/35 bg-royal/15 font-playfair text-xl text-premium">
            {profile.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate font-playfair text-lg text-cream">{profile.name}</p>
            <p className="truncate text-xs text-ivory/50">{profile.mobile}</p>
          </div>
        </div>
        <button type="button" className={`admin-nav-link w-full ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>
          <Package size={17} /> My Orders
          <span className="ml-auto rounded-full bg-royal/15 px-2 py-0.5 text-xs text-premium">{orders.length}</span>
        </button>
        <button type="button" className={`admin-nav-link w-full ${tab === "profile" ? "active" : ""}`} onClick={() => setTab("profile")}>
          <UserRound size={17} /> Profile &amp; Address
        </button>
        <button type="button" className="admin-nav-link w-full !text-[#ffb4b4]" onClick={logout} disabled={loggingOut}>
          <LogOut size={17} /> {loggingOut ? "Signing out..." : "Sign Out"}
        </button>
        <Link href="/shop" className="btn btn-outline btn-sm mt-5 w-full">
          <ShoppingBag size={14} /> Continue Shopping
        </Link>
      </aside>

      <div className="min-w-0">
        {tab === "orders" ? (
          <div className="admin-card !p-6">
            <h2 className="mb-5 flex items-center gap-2 font-playfair text-xl text-cream">
              <Package size={18} className="text-royal" /> Order History
            </h2>
            {orders.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <ShoppingBag size={26} />
                </div>
                <h3>No orders yet</h3>
                <p>When you place an order while signed in, it will appear here with its latest status.</p>
                <Link href="/shop" className="btn btn-gold btn-sm">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/account/orders/${order.orderNumber}`}
                    className="block rounded-2xl border border-royal/15 bg-ink/35 p-5 transition hover:border-royal/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-playfair text-lg text-cream">#{order.orderNumber}</p>
                        <p className="mt-1 text-xs text-ivory/50">Placed on {formatDate(order.createdAt)}</p>
                      </div>
                      <span className={`badge badge-${order.status === "DELIVERED" ? "green" : order.status === "CANCELLED" ? "red" : order.status === "NEW" ? "blue" : "gold"}`}>
                        <OrderStatusIcon status={order.status} /> {statusLabel(order.status)}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                      <p className="text-sm text-ivory/65">
                        {order.items.map((i) => `${i.productName} (${i.weightLabel}) × ${i.quantity}`).join(", ")}
                      </p>
                      <p className="font-playfair text-xl font-bold text-premium">{formatINR(order.total)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="admin-card !p-6">
            <h2 className="mb-5 flex items-center gap-2 font-playfair text-xl text-cream">
              <UserRound size={18} className="text-royal" /> Profile &amp; Delivery Address
            </h2>
            <form onSubmit={saveProfile} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="acc-name">Full Name</label>
                  <input id="acc-name" className="input" value={profile.name} onChange={(e) => update("name", e.target.value)} required />
                </div>
                <div>
                  <label className="label" htmlFor="acc-mobile">Mobile Number</label>
                  <input id="acc-mobile" className="input" value={profile.mobile} onChange={(e) => update("mobile", e.target.value)} inputMode="tel" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="acc-email">Email</label>
                  <input id="acc-email" type="email" className="input" value={profile.email} onChange={(e) => update("email", e.target.value)} required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="acc-address">Address</label>
                  <textarea id="acc-address" className="textarea !min-h-[80px]" value={profile.address} onChange={(e) => update("address", e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="acc-city">City / Town</label>
                  <input id="acc-city" className="input" value={profile.city} onChange={(e) => update("city", e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="acc-state">State</label>
                  <input id="acc-state" className="input" value={profile.state} onChange={(e) => update("state", e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="acc-pincode">Pincode</label>
                  <input id="acc-pincode" className="input" value={profile.pincode} onChange={(e) => update("pincode", e.target.value)} inputMode="numeric" maxLength={6} />
                </div>
              </div>
              {error ? <div className="form-error" role="alert">{error}</div> : null}
              {message ? <div className="form-success">{message}</div> : null}
              <button type="submit" className="btn btn-gold" disabled={saving}>
                <Save size={15} /> {saving ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
