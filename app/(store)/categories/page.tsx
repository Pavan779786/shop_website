import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { getCategoriesWithCounts, getFeaturedProducts } from "@/lib/products";
import { ProductCard } from "@/components/site/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Product Categories",
  description: "Explore dry fruits, nuts and seeds, whole spices and spice powders at Yashwanth Dry Fruits and Spices.",
};

export default async function CategoriesPage() {
  const [categories, featured] = await Promise.all([getCategoriesWithCounts(true), getFeaturedProducts(4)]);

  return (
    <>
      <section className="page-hero">
        <div className="container-lux">
          <span className="eyebrow">Curated Collections</span>
          <h1>Explore Our Categories</h1>
          <p>Every category is thoughtfully curated for freshness, flavour and quality. Choose a collection to begin.</p>
        </div>
      </section>

      <section className="section">
        <div className="container-lux">
          {categories.length > 0 ? (
            <div className="category-grid">
              {categories.map((category, index) => (
                <Reveal key={category.id} delay={(Math.min(index, 3) + 1) as 1 | 2 | 3 | 4}>
                  <Link href={`/shop?category=${category.slug}`} className="category-card" style={{ height: "400px" }}>
                    <img
                      src={category.imageUrl || "/images/hero-dryfruits.jpg"}
                      alt={category.name}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="category-card-body">
                      <span className="mb-2 inline-block text-[0.66rem] uppercase tracking-[0.2em] text-royal">
                        {category.productCount ?? 0} Product{(category.productCount ?? 0) === 1 ? "" : "s"}
                      </span>
                      <h3>{category.name}</h3>
                      <p>{category.description || "A handpicked collection of premium favourites."}</p>
                      <span className="explore">
                        Explore Collection <ArrowRight size={13} />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <LayoutGrid size={26} />
              </div>
              <h3>No categories yet</h3>
              <p>Our collections will appear here as soon as they are added from the Admin Portal.</p>
              <Link href="/shop" className="btn btn-gold btn-sm">
                Visit the Shop
              </Link>
            </div>
          )}
        </div>
      </section>

      {featured.length > 0 ? (
        <section className="section border-t border-royal/10 bg-chocolate/25">
          <div className="container-lux">
            <div className="section-head">
              <span className="eyebrow center">Royal Picks</span>
              <h2>Featured Favourites</h2>
              <p>A few of our most-loved products to start your journey.</p>
            </div>
            <div className="product-grid">
              {featured.map((product, index) => (
                <Reveal key={product.id} delay={(Math.min(index, 3) + 1) as 1 | 2 | 3 | 4}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link href="/shop" className="btn btn-gold">
                Shop All Products <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
