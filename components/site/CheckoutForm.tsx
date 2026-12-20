"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banknote, Lock, MessageCircle, ShoppingBag, Store } from "lucide-react";
import { useCart } from "@/components/site/CartProvider";
import { formatINR } from "@/lib/format";

type SavedCustomer = {
  name: string;
  email: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export function CheckoutForm() {
  const { items, ready, total, clearCart } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    email: "",
    address: "",
    notes: "",
    paymentMethod: "CASH_ON_DELIVERY" as "CASH_ON_DELIVERY" | "PAY_AT_STORE",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { customer: null }))
      .then((data: { customer?: SavedCustomer | null }) => {
        if (!active || !data.customer) return;
        const c = data.customer;
        const fullAddress = [c.address, c.city, c.state, c.pincode].filter(Boolean).join(", ");
        setForm((prev) => ({
          ...prev,
          customerName: prev.customerName || c.name,
          mobile: prev.mobile || c.mobile,
          email: prev.email || c.email,
          address: prev.address || fullAddress,
        }));
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoadingProfile(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const update = (field: keyof typeof form, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (items.length === 0) {
      setError("Your cart is empty. Add products before placing an order.");
      return;
    }
    setSubmitting(true);

    // Open the WhatsApp tab during the click so mobile browsers do not block it.
    let waWindow: Window | null = null;
    try {
      waWindow = window.open("", "_blank");
    } catch {
      waWindow = null;
    }

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName,
          mobile: form.mobile,
          email: form.email,
          address: form.address,
          notes: form.notes,
          paymentMethod: form.paymentMethod,
          items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        order?: { orderNumber: string; publicToken?: string };
        whatsappUrl?: string;
      };
      if (!res.ok || !data.order) {
        if (waWindow) waWindow.close();
        setError(data.error || "We could not place your order. Please try again.");
        setSubmitting(false);
        return;
      }

      let whatsappOpened = false;
      if (waWindow && !waWindow.closed && data.whatsappUrl) {
        waWindow.opener = null;
        waWindow.location.href = data.whatsappUrl;
        whatsappOpened = true;
      } else if (data.whatsappUrl) {
        try {
          waWindow?.close();
        } catch {
          // Ignore popup close errors.
        }
      }

      clearCart();
      const token = data.order.publicToken ?? "";
      router.push(
        `/order-success/${encodeURIComponent(data.order.orderNumber)}?token=${encodeURIComponent(token)}&wa=${whatsappOpened ? "1" : "0"}`,
      );
    } catch {
      if (waWindow) waWindow.close();
      setError("Network problem. Check your connection and try again.");
      setSubmitting(false);
    }
  };

  if (!ready) {
    return <div className="empty-state"><p>Loading checkout...</p></div>;
  }

  if (items.length === 0) {
    return (
      <div className="empty-state mx-auto max-w-2xl">
        <div className="empty-icon">
          <ShoppingBag size={28} />
        </div>
        <h3>Your cart is empty</h3>
        <p>Add products to your cart first, then return to checkout.</p>
        <Link href="/shop" className="btn btn-gold btn-sm">
          Go to Shop
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="cart-layout" noValidate>
      <div className="space-y-6">
        <div className="admin-card !p-6">
          <h2 className="mb-5 font-playfair text-xl text-cream">Delivery Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="customerName">Full Name *</label>
              <input
                id="customerName"
                className="input"
                value={form.customerName}
                onChange={(e) => update("customerName", e.target.value)}
                placeholder="Your full name"
                autoComplete="name"
                required
                maxLength={80}
              />
            </div>
            <div>
              <label className="label" htmlFor="mobile">Mobile Number *</label>
              <input
                id="mobile"
                className="input"
                value={form.mobile}
                onChange={(e) => update("mobile", e.target.value)}
                placeholder="10-digit mobile number"
                inputMode="tel"
                autoComplete="tel"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="email">Email (optional)</label>
              <input
                id="email"
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="address">Full Delivery Address *</label>
              <textarea
                id="address"
                className="textarea"
                value={form.address}
                onChange={(e) => update("address", e.target.value)}
                placeholder="House number, street, area, town, district, pincode"
                autoComplete="street-address"
                required
                maxLength={600}
              />
              <p className="mt-2 text-xs text-ivory/45">
                {loadingProfile ? "Checking your saved address..." : "We use this address to confirm delivery on WhatsApp."}
              </p>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="notes">Order Notes (optional)</label>
              <textarea
                id="notes"
                className="textarea !min-h-[80px]"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Any special request, preferred delivery time, or landmark"
                maxLength={500}
              />
            </div>
          </div>
        </div>

        <div className="admin-card !p-6">
          <h2 className="mb-2 font-playfair text-xl text-cream">Payment Method</h2>
          <p className="mb-5 text-sm text-ivory/55">
            Online payment is not collected on this website. Payment is marked paid only after the shop verifies it.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={`variant-btn !flex cursor-pointer items-start gap-3 !p-4 ${form.paymentMethod === "CASH_ON_DELIVERY" ? "active" : ""}`}>
              <input
                type="radio"
                name="paymentMethod"
                value="CASH_ON_DELIVERY"
                className="mt-1 accent-[#d4af37]"
                checked={form.paymentMethod === "CASH_ON_DELIVERY"}
                onChange={() => update("paymentMethod", "CASH_ON_DELIVERY")}
              />
              <span>
                <strong className="!inline-flex items-center gap-2"><Banknote size={16} /> Cash on Delivery</strong>
                <span className="!mt-2 whitespace-normal leading-5">Pay in cash when your order is delivered.</span>
              </span>
            </label>
            <label className={`variant-btn !flex cursor-pointer items-start gap-3 !p-4 ${form.paymentMethod === "PAY_AT_STORE" ? "active" : ""}`}>
              <input
                type="radio"
                name="paymentMethod"
                value="PAY_AT_STORE"
                className="mt-1 accent-[#d4af37]"
                checked={form.paymentMethod === "PAY_AT_STORE"}
                onChange={() => update("paymentMethod", "PAY_AT_STORE")}
              />
              <span>
                <strong className="!inline-flex items-center gap-2"><Store size={16} /> Pay at Store</strong>
                <span className="!mt-2 whitespace-normal leading-5">Pick up and pay at our Tadipatri store.</span>
              </span>
            </label>
          </div>
        </div>
      </div>

      <aside className="summary-card">
        <h2 className="mb-4 font-playfair text-2xl text-cream">Your Order</h2>
        <div className="mb-3 max-h-64 space-y-3 overflow-y-auto pr-1">
          {items.map((item) => (
            <div key={item.variantId} className="flex justify-between gap-3 text-sm">
              <span className="text-ivory/75">
                {item.productName} <span className="text-ivory/45">({item.weightLabel}) × {item.quantity}</span>
              </span>
              <span className="whitespace-nowrap text-cream">{formatINR(item.unitPrice * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="summary-row total">
          <span>Total</span>
          <span className="amount">{formatINR(total)}</span>
        </div>
        <p className="mb-4 mt-2 text-xs leading-5 text-ivory/45">
          The final amount is recalculated from current shop prices when you place the order.
        </p>

        {error ? <div className="form-error mb-4" role="alert">{error}</div> : null}

        <button type="submit" className="btn btn-gold btn-block btn-lg" disabled={submitting}>
          {submitting ? "Placing Order..." : "Place Order"} <MessageCircle size={16} />
        </button>
        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-ivory/50">
          <Lock size={13} className="mt-0.5 shrink-0 text-royal" />
          Your order is saved to the shop first. WhatsApp then opens on your device with a ready message for you to review and send.
        </p>
      </aside>
    </form>
  );
}
