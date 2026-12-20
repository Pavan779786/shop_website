import type { Metadata } from "next";
import { ShopBrowser } from "@/components/site/ShopBrowser";
import { getActiveProducts, getCategoriesWithCounts, getProductPopularity } from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Premium Dry Fruits & Spices",
  description: "Browse almonds, cashews, pistachios, seeds, whole spices and spice powders at Yashwanth Dry Fruits and Spices.",
};

type ShopPageProps = {
  searchParams: Promise<{ q?: string; category?: string; sort?: string; availability?: string }>;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const [products, categories, popularity] = await Promise.all([
    getActiveProducts(),
    getCategoriesWithCounts(true),
    getProductPopularity(),
  ]);

  const activeCategory = categories.find((c) => c.slug === params.category);
  const key = `${params.category ?? ""}|${params.q ?? ""}|${params.sort ?? ""}|${params.availability ?? ""}`;

  return (
    <>
      <section className="page-hero">
        <div className="container-lux">
          <span className="eyebrow">The Royal Collection</span>
          <h1>{activeCategory ? activeCategory.name : "Shop All Products"}</h1>
          <p>
            {activeCategory
              ? activeCategory.description || `Explore our ${activeCategory.name.toLowerCase()} collection.`
              : "Browse our complete range of premium dry fruits, nuts, seeds and authentic spices. Choose your pack size and add to cart."}
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container-lux">
          <ShopBrowser
            key={key}
            products={products}
            categories={categories}
            popularity={popularity}
            initialQuery={params.q ?? ""}
            initialCategory={activeCategory?.slug ?? ""}
            initialSort={params.sort ?? "popular"}
            initialAvailability={params.availability ?? "all"}
          />
        </div>
      </section>
    </>
  );
}
