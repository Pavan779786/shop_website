"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/site/CartProvider";
import { formatINR } from "@/lib/format";
import type { VariantDTO } from "@/lib/types";

export type CartCatalogProduct = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  categoryName: string;
  stockQuantity: number;
  variants: VariantDTO[];
};

type Catalog = Record<string, CartCatalogProduct>;

export function CartView({ catalog }: { catalog: Catalog }) {
  const { items, ready, updateQuantity, removeItem, clearCart, addItem, notify } = useCart();

  if (!ready) {
    return (
      <div className="empty-state">
        <p>Loading your cart...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty-state mx-auto max-w-2xl">
        <div className="empty-icon">
          <ShoppingBag size={28} />
        </div>
        <h3>Your cart is empty</h3>
        <p>Add your favourite dry fruits, nuts and spices to enjoy nature&apos;s goodness.</p>
        <Link href="/shop" className="btn btn-gold btn-sm">
          Explore the Shop
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount = items.reduce(
    (sum, item) =>
      sum + (item.originalPrice && item.originalPrice > item.unitPrice ? (item.originalPrice - item.unitPrice) * item.quantity : 0),
    0,
  );

  const changeVariant = (item: (typeof items)[number], newVariantId: string) => {
    const product = catalog[item.productId];
    const variant = product?.variants.find((v) => v.id === newVariantId);
    if (!product || !variant) return;
    const existing = items.find((i) => i.variantId === newVariantId);
    const mergedQty = Math.min((existing?.quantity ?? 0) + item.quantity, Math.max(1, product.stockQuantity), 50);
    removeItem(item.variantId);
    addItem({
      productId: product.id,
      variantId: variant.id,
      productName: product.name,
      slug: product.slug,
      imageUrl: product.imageUrl,
      weightLabel: variant.weightLabel,
      unitPrice: variant.effectivePrice,
      originalPrice: variant.salePrice !== null ? variant.price : null,
      quantity: mergedQty,
      maxQuantity: Math.max(1, Math.min(product.stockQuantity, 50)),
      categoryName: product.categoryName,
    });
    notify(`Pack changed to ${variant.weightLabel}`);
  };

  return (
    <div className="cart-layout">
      <div className="space-y-4">
        {items.map((item) => {
          const product = catalog[item.productId];
          const max = Math.max(1, Math.min(product?.stockQuantity ?? item.maxQuantity ?? 1, 50));
          return (
            <div className="cart-item" key={item.variantId}>
              <Link href={`/product/${item.slug}`}>
                <img src={item.imageUrl} alt={item.productName} />
              </Link>
              <div className="min-w-0">
                <span className="product-cat">{item.categoryName ?? product?.categoryName ?? "Product"}</span>
                <h3 className="mt-1 font-playfair text-lg text-cream">
                  <Link href={`/product/${item.slug}`} className="hover:text-premium">
                    {item.productName}
                  </Link>
                </h3>
                {product && product.variants.length > 1 ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label htmlFor={`pack-${item.variantId}`} className="text-xs uppercase tracking-wider text-ivory/50">
                      Pack
                    </label>
                    <select
                      id={`pack-${item.variantId}`}
                      className="select !w-auto !py-1.5 !pl-3 !pr-8 !text-xs"
                      value={item.variantId}
                      onChange={(event) => changeVariant(item, event.target.value)}
                    >
                      {product.variants.map((variant) => (
                        <option key={variant.id} value={variant.id}>
                          {variant.weightLabel} — {formatINR(variant.effectivePrice)}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-ivory/50">Pack: {item.weightLabel}</p>
                )}
                <p className="mt-2 text-sm text-ivory/70">
                  {formatINR(item.unitPrice)} <span className="text-ivory/45">each</span>
                  {item.originalPrice && item.originalPrice > item.unitPrice ? (
                    <span className="ml-2 text-xs text-ivory/40 line-through">{formatINR(item.originalPrice)}</span>
                  ) : null}
                </p>
                {product && product.stockQuantity <= 0 ? (
                  <p className="mt-1 text-xs text-[#ffadad]">Currently out of stock. Remove it or check back later.</p>
                ) : null}
              </div>
              <div className="cart-item-end flex flex-col items-end gap-3">
                <div className="qty-box">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.productName}`}
                    onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                  >
                    <Minus size={14} />
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.productName}`}
                    onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                    disabled={item.quantity >= max}
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <div className="font-playfair text-lg font-bold text-premium">{formatINR(item.unitPrice * item.quantity)}</div>
                <button
                  type="button"
                  onClick={() => removeItem(item.variantId)}
                  className="inline-flex items-center gap-1.5 text-xs text-ivory/50 transition hover:text-[#ffadad]"
                  aria-label={`Remove ${item.productName}`}
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            </div>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link href="/shop" className="btn btn-ghost btn-sm">
            ← Continue Shopping
          </Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearCart}>
            Clear Cart
          </button>
        </div>
      </div>

      <aside className="summary-card">
        <h2 className="mb-4 font-playfair text-2xl text-cream">Order Summary</h2>
        <div className="summary-row">
          <span>Subtotal ({items.reduce((n, i) => n + i.quantity, 0)} items)</span>
          <span>{formatINR(subtotal)}</span>
        </div>
        {discount > 0 ? (
          <div className="summary-row discount">
            <span>You save</span>
            <span>− {formatINR(discount)}</span>
          </div>
        ) : null}
        <div className="summary-row">
          <span>Delivery</span>
          <span className="text-right text-xs text-ivory/55">Confirmed by the shop after you order</span>
        </div>
        <div className="summary-row total">
          <span>Total</span>
          <span className="amount">{formatINR(subtotal)}</span>
        </div>
        <Link href="/checkout" className="btn btn-gold btn-block btn-lg mt-5">
          Proceed to Checkout <ArrowRight size={16} />
        </Link>
        <p className="mt-4 text-center text-xs leading-6 text-ivory/50">
          Pay by Cash on Delivery or pay at the store. Final prices are confirmed on the server when you place the order.
        </p>
      </aside>
    </div>
  );
}
