import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, PackageCheck, Sparkles, Store } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductPurchasePanel } from "@/components/site/ProductPurchasePanel";
import { Reveal } from "@/components/site/Reveal";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

type ProductPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.description.slice(0, 155),
    openGraph: { images: [product.imageUrl] },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [related, settings] = await Promise.all([getRelatedProducts(product.categoryId, product.id, 4), getSettings()]);

  return (
    <>
      <section className="section pb-12 pt-10">
        <div className="container-lux">
          <nav className="breadcrumb mb-8" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <Link href="/shop">Shop</Link>
            <ChevronRight size={13} />
            <Link href={`/shop?category=${product.category.slug}`}>{product.category.name}</Link>
            <ChevronRight size={13} />
            <span className="text-ivory/75">{product.name}</span>
          </nav>

          <div className="pdp-grid">
            <div className="pdp-gallery">
              <div className="relative">
                <div className="pdp-glow" />
                <div className="pdp-main-img">
                  <img src={product.imageUrl} alt={product.name} />
                  <div className="product-badges">
                    <span className="flex flex-col items-start gap-2">
                      {product.hasDiscount ? <span className="discount-badge">Special Offer</span> : null}
                      {product.isFeatured ? <span className="badge badge-gold">Royal Pick</span> : null}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs text-ivory/60">
                <div className="rounded-2xl border border-royal/15 bg-chocolate/40 px-3 py-4">
                  <PackageCheck size={18} className="mx-auto mb-2 text-royal" />
                  Carefully Packed
                </div>
                <div className="rounded-2xl border border-royal/15 bg-chocolate/40 px-3 py-4">
                  <Sparkles size={18} className="mx-auto mb-2 text-royal" />
                  Rich Aroma &amp; Taste
                </div>
                <div className="rounded-2xl border border-royal/15 bg-chocolate/40 px-3 py-4">
                  <Store size={18} className="mx-auto mb-2 text-royal" />
                  Tadipatri Store
                </div>
              </div>
            </div>

            <div>
              <ProductPurchasePanel product={product} whatsappNumber={settings.whatsapp} />
            </div>
          </div>
        </div>
      </section>

      <section className="section border-y border-royal/10 bg-chocolate/25 !py-14">
        <div className="container-lux">
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <span className="eyebrow">Product Details</span>
              <h2 className="mb-4 mt-3 font-playfair text-2xl text-cream">About {product.name}</h2>
              <p className="leading-8 text-ivory/65">{product.description}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-royal/15 bg-ink/40 p-5">
                <span className="label">Category</span>
                <Link href={`/shop?category=${product.category.slug}`} className="text-cream hover:text-premium">
                  {product.category.name}
                </Link>
              </div>
              <div className="rounded-2xl border border-royal/15 bg-ink/40 p-5">
                <span className="label">Available Packs</span>
                <p className="text-cream">{product.variants.map((v) => v.weightLabel).join(", ")}</p>
              </div>
              <div className="rounded-2xl border border-royal/15 bg-ink/40 p-5">
                <span className="label">Availability</span>
                <p className={product.inStock ? "text-[#9fe4ad]" : "text-[#ffadad]"}>
                  {product.inStock ? `In stock (${product.stockQuantity} packs)` : "Out of stock"}
                </p>
              </div>
              <div className="rounded-2xl border border-royal/15 bg-ink/40 p-5">
                <span className="label">Help &amp; Orders</span>
                <a
                  href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Hello! I have a question about ${product.name}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cream hover:text-premium"
                >
                  Ask on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="section">
          <div className="container-lux">
            <div className="section-head">
              <span className="eyebrow center">You May Also Like</span>
              <h2>Related Products</h2>
              <p>More favourites from our {product.category.name} collection.</p>
            </div>
            <div className="product-grid">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={(Math.min(index, 3) + 1) as 1 | 2 | 3 | 4}>
                  <ProductCard product={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
