"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import type { CategoryDTO, ProductDTO } from "@/lib/types";

type ShopBrowserProps = {
  products: ProductDTO[];
  categories: CategoryDTO[];
  popularity: Record<string, number>;
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: string;
  initialAvailability?: string;
};

const SORT_OPTIONS = [
  { value: "popular", label: "Most Popular" },
  { value: "newest", label: "Newest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
];

export function ShopBrowser({
  products,
  categories,
  popularity,
  initialQuery = "",
  initialCategory = "",
  initialSort = "popular",
  initialAvailability = "all",
}: ShopBrowserProps) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [availability, setAvailability] = useState(initialAvailability || "all");
  const [sort, setSort] = useState(SORT_OPTIONS.some((s) => s.value === initialSort) ? initialSort : "popular");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice.trim() === "" ? null : Number(minPrice) * 100;
    const max = maxPrice.trim() === "" ? null : Number(maxPrice) * 100;

    const list = products.filter((product) => {
      if (category && product.category.slug !== category) return false;
      if (availability === "in" && !product.inStock) return false;
      if (availability === "out" && product.inStock) return false;
      if (min !== null && Number.isFinite(min) && product.minPrice < min) return false;
      if (max !== null && Number.isFinite(max) && product.minPrice > max) return false;
      if (q) {
        const haystack = `${product.name} ${product.description} ${product.category.name} ${product.variants
          .map((v) => v.weightLabel)
          .join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.minPrice - b.minPrice;
        case "price-desc":
          return b.minPrice - a.minPrice;
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "popular":
        default: {
          const diff = (popularity[b.id] ?? 0) - (popularity[a.id] ?? 0);
          if (diff !== 0) return diff;
          if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      }
    });
  }, [products, popularity, query, category, availability, sort, minPrice, maxPrice]);

  const hasFilters = Boolean(query || category || availability !== "all" || minPrice || maxPrice || sort !== "popular");

  const reset = () => {
    setQuery("");
    setCategory("");
    setAvailability("all");
    setSort("popular");
    setMinPrice("");
    setMaxPrice("");
  };

  return (
    <div>
      <div className="shop-toolbar">
        <div className="search-cell">
          <label htmlFor="shop-search" className="label">
            Search Products
          </label>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-royal/70" />
            <input
              id="shop-search"
              className="input pl-10"
              placeholder="Almonds, cardamom, turmeric..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
            />
          </div>
        </div>
        <div>
          <label htmlFor="shop-category" className="label">
            Category
          </label>
          <select id="shop-category" className="select" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="shop-min" className="label">
            Price Range (₹)
          </label>
          <div className="flex gap-2">
            <input
              id="shop-min"
              type="number"
              min={0}
              className="input"
              placeholder="Min"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
            />
            <input
              type="number"
              min={0}
              className="input"
              placeholder="Max"
              aria-label="Maximum price in rupees"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
            />
          </div>
        </div>
        <div>
          <label htmlFor="shop-availability" className="label">
            Availability
          </label>
          <select
            id="shop-availability"
            className="select"
            value={availability}
            onChange={(event) => setAvailability(event.target.value)}
          >
            <option value="all">All Products</option>
            <option value="in">In Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>
        <div>
          <label htmlFor="shop-sort" className="label">
            Sort By
          </label>
          <select id="shop-sort" className="select" value={sort} onChange={(event) => setSort(event.target.value)}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-outline btn-sm h-[46px]" onClick={reset} disabled={!hasFilters} title="Reset filters">
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ivory/60">
          Showing <span className="font-semibold text-premium">{filtered.length}</span> of {products.length} product
          {products.length === 1 ? "" : "s"}
          {category ? (
            <>
              {" "}
              in <span className="text-cream">{categories.find((c) => c.slug === category)?.name ?? category}</span>
            </>
          ) : null}
        </p>
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ivory/40">
          <SlidersHorizontal size={13} /> Prices update live
        </span>
      </div>

      {filtered.length > 0 ? (
        <div className="product-grid">
          {filtered.map((product, index) => (
            <Reveal key={product.id} delay={(Math.min(index, 3) + 1) as 1 | 2 | 3 | 4}>
              <ProductCard product={product} priority={index < 4} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <Search size={26} />
          </div>
          <h3>No products match your search</h3>
          <p>Try a different keyword, category or price range. You can also clear all filters to see the full collection.</p>
          <button type="button" className="btn btn-gold btn-sm" onClick={reset}>
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}
