import type { Metadata } from "next";
import { CartView, type CartCatalogProduct } from "@/components/site/CartView";
import { getActiveProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Your Cart" };

export default async function CartPage() {
  const products = await getActiveProducts();
  const catalog: Record<string, CartCatalogProduct> = {};
  for (const p of products) {
    catalog[p.id] = {
      id: p.id,
      name: p.name,
      slug: p.slug,
      imageUrl: p.imageUrl,
      categoryName: p.category.name,
      stockQuantity: p.stockQuantity,
      variants: p.variants,
    };
  }

  return (
    <>
      <section className="page-hero">
        <div className="container-lux">
          <span className="eyebrow">Almost There</span>
          <h1>Your Shopping Cart</h1>
          <p>Review your packs, adjust quantities and proceed to a simple checkout.</p>
        </div>
      </section>
      <section className="section">
        <div className="container-lux">
          <CartView catalog={catalog} />
        </div>
      </section>
    </>
  );
}
