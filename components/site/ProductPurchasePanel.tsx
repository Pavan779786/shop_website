"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useCart } from "@/components/site/CartProvider";
import { formatINR } from "@/lib/format";
import type { ProductDTO } from "@/lib/types";

export function ProductPurchasePanel({ product, whatsappNumber }: { product: ProductDTO; whatsappNumber: string }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);

  const selected = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const maxQuantity = Math.min(Math.max(1, product.stockQuantity), 50);
  const lowStock = product.inStock && product.stockQuantity <= product.lowStockThreshold;

  if (!selected) return null;

  const savings = selected.salePrice !== null ? selected.price - selected.salePrice : 0;

  const buildLine = () => ({
    productId: product.id,
    variantId: selected.id,
    productName: product.name,
    slug: product.slug,
    imageUrl: product.imageUrl,
    weightLabel: selected.weightLabel,
    unitPrice: selected.effectivePrice,
    originalPrice: selected.salePrice !== null ? selected.price : null,
    quantity: Math.min(quantity, maxQuantity),
    maxQuantity,
    categoryName: product.category.name,
  });

  const handleAdd = (goToCheckout = false) => {
    if (!product.inStock) return;
    addItem(buildLine());
    if (goToCheckout) router.push("/checkout");
  };

  const whatsappMessage = [
    "Hello Yashwanth Dry Fruits and Spices!",
    "",
    "I would like to order:",
    `Product: ${product.name}`,
    `Weight: ${selected.weightLabel}`,
    `Quantity: ${quantity}`,
    `Price: ${formatINR(selected.effectivePrice * quantity)}`,
    "",
    "Please confirm availability. Thank you!",
  ].join("\n");
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="eyebrow !tracking-[0.18em]">{product.category.name}</span>
        {product.isFeatured ? <span className="badge badge-gold">Royal Pick</span> : null}
      </div>
      <h1 className="pdp-title">{product.name}</h1>

      <div className="flex flex-wrap items-center gap-3">
        {!product.inStock ? (
          <span className="badge badge-red">Out of Stock</span>
        ) : lowStock ? (
          <span className="badge badge-amber">Low Stock · Only {product.stockQuantity} left</span>
        ) : (
          <span className="badge badge-green">
            <Check size={12} /> In Stock
          </span>
        )}
        <span className="text-xs text-ivory/45">Product code: {product.slug.toUpperCase()}</span>
      </div>

      <p className="mt-5 text-[0.97rem] leading-8 text-ivory/70">{product.description}</p>

      <div className="pdp-price">
        <span className="now">{formatINR(selected.effectivePrice)}</span>
        {selected.salePrice !== null ? (
          <>
            <span className="was">{formatINR(selected.price)}</span>
            <span className="discount-badge">{selected.discountPercent}% OFF</span>
          </>
        ) : null}
      </div>
      <p className="text-sm text-ivory/55">
        for {selected.weightLabel}
        {savings > 0 ? <span className="ml-2 text-[#9fe4ad]">You save {formatINR(savings)}</span> : null}
      </p>

      <div className="mt-8">
        <span className="label">Choose Your Pack Size</span>
        <div className="variant-list" role="group" aria-label="Available weights">
          {product.variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              className={`variant-btn ${variant.id === selected.id ? "active" : ""}`}
              aria-pressed={variant.id === selected.id}
              onClick={() => {
                setVariantId(variant.id);
                setQuantity(1);
              }}
            >
              <strong>{variant.weightLabel}</strong>
              <span>
                {formatINR(variant.effectivePrice)}
                {variant.salePrice !== null ? (
                  <span className="ml-1.5 text-ivory/40 line-through">{formatINR(variant.price)}</span>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-6">
        <div>
          <span className="label">Quantity</span>
          <div className="qty-box">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
            >
              <Minus size={15} />
            </button>
            <span aria-live="polite">{quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
              disabled={quantity >= maxQuantity || !product.inStock}
            >
              <Plus size={15} />
            </button>
          </div>
        </div>
        <div>
          <span className="label">Line Total</span>
          <span className="font-playfair text-2xl font-bold text-premium">
            {formatINR(selected.effectivePrice * quantity)}
          </span>
        </div>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <button type="button" className="btn btn-gold btn-lg" onClick={() => handleAdd(false)} disabled={!product.inStock}>
          <ShoppingBag size={17} /> Add to Cart
        </button>
        <button type="button" className="btn btn-outline btn-lg" onClick={() => handleAdd(true)} disabled={!product.inStock}>
          Buy Now
        </button>
      </div>
      <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-dark btn-block mt-3">
        <span className="text-[#7ee2a0]">●</span> Order This Pack on WhatsApp
      </a>
      <p className="mt-3 text-center text-[0.72rem] leading-5 text-ivory/45">
        WhatsApp opens with a ready message. You review and press send yourself. No message is sent automatically.
      </p>

      <div className="mt-7 grid gap-3 border-t border-royal/10 pt-6 text-sm text-ivory/65 sm:grid-cols-3">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck size={16} className="text-royal" /> Genuine Quality
        </span>
        <span className="inline-flex items-center gap-2">
          <Clock size={16} className="text-royal" /> Freshly Stocked
        </span>
        <span className="inline-flex items-center gap-2">
          <Truck size={16} className="text-royal" /> Pickup or Delivery
        </span>
      </div>
    </div>
  );
}
