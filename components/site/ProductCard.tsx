"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, Plus } from "lucide-react";
import { useCart } from "@/components/site/CartProvider";
import { formatINR } from "@/lib/format";
import type { ProductDTO } from "@/lib/types";

export function ProductCard({ product, priority = false }: { product: ProductDTO; priority?: boolean }) {
  const { addItem } = useCart();
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const selected = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const lowStock = product.inStock && product.stockQuantity <= product.lowStockThreshold;

  if (!selected) return null;

  const handleAdd = () => {
    addItem({
      productId: product.id,
      variantId: selected.id,
      productName: product.name,
      slug: product.slug,
      imageUrl: product.imageUrl,
      weightLabel: selected.weightLabel,
      unitPrice: selected.effectivePrice,
      originalPrice: selected.salePrice !== null ? selected.price : null,
      quantity: 1,
      maxQuantity: Math.min(Math.max(1, product.stockQuantity), 50),
      categoryName: product.category.name,
    });
  };

  return (
    <article className={`product-card ${product.inStock ? "" : "out"}`}>
      <Link href={`/product/${product.slug}`} className="product-media" aria-label={`View ${product.name}`}>
        <img src={product.imageUrl} alt={product.name} loading={priority ? "eager" : "lazy"} decoding="async" />
        <span className="product-badges">
          <span className="flex flex-col items-start gap-1.5">
            {selected.discountPercent > 0 ? <span className="discount-badge">{selected.discountPercent}% OFF</span> : null}
            {product.isFeatured ? <span className="badge badge-gold">Royal Pick</span> : null}
          </span>
          <span className="right">
            {!product.inStock ? <span className="badge badge-red">Out of Stock</span> : null}
            {lowStock ? <span className="badge badge-amber">Only {product.stockQuantity} left</span> : null}
          </span>
        </span>
      </Link>

      <div className="product-body">
        <span className="product-cat">{product.category.name}</span>
        <h3 className="product-title">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="product-desc">{product.description}</p>

        {product.variants.length > 1 ? (
          <div className="weight-pills" role="group" aria-label={`Choose weight for ${product.name}`}>
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                className={`weight-pill ${variant.id === selected.id ? "active" : ""}`}
                aria-pressed={variant.id === selected.id}
                onClick={() => setVariantId(variant.id)}
              >
                {variant.weightLabel}
              </button>
            ))}
          </div>
        ) : (
          <div className="weight-pills">
            <span className="weight-pill active">{selected.weightLabel}</span>
          </div>
        )}

        <div className="price-row">
          <span className="price-now">{formatINR(selected.effectivePrice)}</span>
          {selected.salePrice !== null ? <span className="price-was">{formatINR(selected.price)}</span> : null}
          <span className="price-unit">/ {selected.weightLabel}</span>
        </div>

        <div className="product-actions">
          <button type="button" className="btn btn-gold" onClick={handleAdd} disabled={!product.inStock}>
            <Plus size={15} />
            {product.inStock ? "Add to Cart" : "Sold Out"}
          </button>
          <Link href={`/product/${product.slug}`} className="icon-btn" title="View details" aria-label={`View details of ${product.name}`}>
            <Eye size={17} />
          </Link>
        </div>
        <span className="text-[0.7rem] text-ivory/40">
          {product.inStock ? "In stock · Ready to pack" : "Back in stock soon"}
        </span>
      </div>
    </article>
  );
}
