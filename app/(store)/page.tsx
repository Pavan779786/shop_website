import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  Gem,
  HeartHandshake,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { Emblem } from "@/components/Logo";
import { FloatingNuts } from "@/components/site/FloatingNuts";
import { GoldParticles } from "@/components/site/GoldParticles";
import { GoldenScene } from "@/components/site/GoldenScene";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import {
  getBestSellers,
  getCategoriesWithCounts,
  getFeaturedProducts,
  getOfferProducts,
} from "@/lib/products";
import { getActiveBanners, getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

const WHY_US = [
  {
    icon: Gem,
    title: "Handpicked Quality",
    text: "Every batch is selected for size, aroma, colour and taste before it reaches our shelves.",
  },
  {
    icon: Leaf,
    title: "Freshness First",
    text: "Fresh stock arrives regularly and is stored with care so every bite tastes as it should.",
  },
  {
    icon: BadgeCheck,
    title: "Honest Value",
    text: "Clear weights, transparent prices and genuine products, with no hidden surprises.",
  },
  {
    icon: HeartHandshake,
    title: "Personal Service",
    text: "Visit our Tadipatri store or message us on WhatsApp. We are happy to help you choose.",
  },
];

export default async function HomePage() {
  const [settings, categories, featured, offers, bestSellers, banners] = await Promise.all([
    getSettings(),
    getCategoriesWithCounts(true),
    getFeaturedProducts(8),
    getOfferProducts(4),
    getBestSellers(4),
    getActiveBanners(),
  ]);

  const totalProducts = categories.reduce((sum, category) => sum + (category.productCount ?? 0), 0);
  const titleWords = settings.heroTitle.split(" ");
  const showPromo = settings.promoActive && Boolean(settings.promoTitle || settings.promoText);
  const whatsappHref = `https://wa.me/${settings.whatsapp}`;
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`;

  return (
    <>
      {/* 1. Premium Hero */}
      <section className="hero">
        <img src={settings.heroImage} alt="" className="hero-bg" fetchPriority="high" />
        <div className="hero-shade" />
        <GoldParticles />
        <FloatingNuts />
        <div className="container-lux">
          <div className="hero-content">
            <span className="eyebrow">{settings.heroBadge || "Premium Dry Fruits & Authentic Spices"}</span>
            <h1 className="hero-title">
              {titleWords.map((word, index) => (
                <span key={`${word}-${index}`} className={index === 2 || index === 3 ? "gold-text" : ""}>
                  {word}{" "}
                </span>
              ))}
            </h1>
            <p className="hero-sub">{settings.heroSubtitle}</p>
            <div className="hero-cta">
              <Link href="/shop" className="btn btn-gold btn-lg">
                Explore Collection <ArrowRight size={16} />
              </Link>
              <Link href="/shop?sort=newest" className="btn btn-outline btn-lg">
                Shop Now
              </Link>
            </div>
            <div className="hero-trust">
              <span>
                <ShieldCheck size={16} /> 100% Premium Quality
              </span>
              <span>
                <Sparkles size={16} /> Fresh Stock, Rich Aroma
              </span>
              <span>
                <Truck size={16} /> Store Pickup in Tadipatri
              </span>
            </div>
          </div>
        </div>
        <div className="hero-scroll">Discover</div>
      </section>

      {/* 2. Brand Introduction */}
      <section className="section">
        <div className="container-lux">
          <div className="brand-intro">
            <Reveal>
              <span className="eyebrow">Our Promise</span>
              <h2>
                Where Nature Meets <span className="gold-text">Luxury</span>
              </h2>
              <p>{settings.description}</p>
              <p className="font-playfair text-lg italic text-royal/90">&ldquo;{settings.tagline}&rdquo;</p>
              <div className="brand-stats">
                <div className="brand-stat">
                  <strong>{categories.length}</strong>
                  <span>Curated Categories</span>
                </div>
                <div className="brand-stat">
                  <strong>{totalProducts}</strong>
                  <span>Premium Products</span>
                </div>
                <div className="brand-stat">
                  <strong>Tadipatri</strong>
                  <span>Our Home Store</span>
                </div>
              </div>
              <Link href="/about" className="btn btn-outline mt-8">
                Our Story <ArrowRight size={15} />
              </Link>
            </Reveal>
            <Reveal delay={2}>
              <div className="brand-photo">
                <img src={settings.aboutImage} alt="Premium dry fruits and spices at our shop" loading="lazy" />
                <div className="brand-seal">
                  <Emblem size={42} idPrefix="seal" />
                  <div>
                    <div className="font-cinzel text-sm font-bold tracking-[0.14em] text-premium">YASHWANTH</div>
                    <div className="mt-0.5 text-[0.62rem] uppercase tracking-[0.2em] text-ivory/65">Tadipatri&apos;s Finest</div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Explore Product Categories */}
      <section className="section border-t border-royal/10 bg-chocolate/25">
        <div className="container-lux">
          <div className="section-head">
            <span className="eyebrow center">Curated Collections</span>
            <h2>Explore Our Categories</h2>
            <p>From buttery cashews to fragrant cardamom, every category is filled with carefully chosen favourites.</p>
          </div>
          {categories.length > 0 ? (
            <div className="category-grid">
              {categories.slice(0, 8).map((category, index) => (
                <Reveal key={category.id} delay={(Math.min(index, 3) + 1) as 1 | 2 | 3 | 4}>
                  <Link href={`/shop?category=${category.slug}`} className="category-card">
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
                        Explore <ArrowRight size={13} />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Gem size={26} />
              </div>
              <h3>New collections are on their way</h3>
              <p>Our shelves are being prepared. Please visit again soon.</p>
            </div>
          )}
        </div>
      </section>

      {/* 4. Featured Products */}
      <section className="section">
        <div className="container-lux">
          <div className="section-head">
            <span className="eyebrow center">Royal Selection</span>
            <h2>Featured Products</h2>
            <p>Our most loved dry fruits and spices, chosen by our shop owner for their exceptional quality.</p>
          </div>
          {featured.length > 0 ? (
            <div className="product-grid">
              {featured.map((product, index) => (
                <Reveal key={product.id} delay={(Math.min(index, 3) + 1) as 1 | 2 | 3 | 4}>
                  <ProductCard product={product} priority={index < 4} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Sparkles size={26} />
              </div>
              <h3>Our featured collection is coming soon</h3>
              <p>Browse the full shop to discover what is available today.</p>
              <Link href="/shop" className="btn btn-gold btn-sm">
                Visit the Shop
              </Link>
            </div>
          )}
          <div className="mt-10 text-center">
            <Link href="/shop" className="btn btn-outline">
              View All Products <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Best-Selling Products */}
      {bestSellers.length > 0 ? (
        <section className="section border-y border-royal/10 bg-chocolate/25">
          <div className="container-lux">
            <div className="section-head">
              <span className="eyebrow center">Loved by Our Customers</span>
              <h2>Best-Selling Products</h2>
              <p>The packs our customers reach for again and again.</p>
            </div>
            <div className="product-grid">
              {bestSellers.map((product, index) => (
                <Reveal key={product.id} delay={(Math.min(index, 3) + 1) as 1 | 2 | 3 | 4}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6. Special Offers */}
      {(offers.length > 0 || showPromo) && (
        <section className="section">
          <div className="container-lux">
            {offers.length > 0 ? (
              <>
                <div className="section-head">
                  <span className="eyebrow center">Limited-Time Value</span>
                  <h2>Special Offers</h2>
                  <p>Enjoy special prices on selected packs while stock lasts.</p>
                </div>
                <div className="product-grid">
                  {offers.map((product, index) => (
                    <Reveal key={product.id} delay={(Math.min(index, 3) + 1) as 1 | 2 | 3 | 4}>
                      <ProductCard product={product} />
                    </Reveal>
                  ))}
                </div>
              </>
            ) : null}
            {showPromo ? (
              <Reveal className={offers.length > 0 ? "mt-12" : ""}>
                <div className="promo-panel">
                  <div>
                    <span className="eyebrow">A Special Invitation</span>
                    <h2>{settings.promoTitle}</h2>
                    <p>{settings.promoText}</p>
                  </div>
                  <Link href="/shop" className="btn btn-gold btn-lg">
                    Discover the Collection <ArrowRight size={16} />
                  </Link>
                </div>
              </Reveal>
            ) : null}
          </div>
        </section>
      )}

      {/* Active homepage banners */}
      {banners.length > 0 ? (
        <section className="section pt-0">
          <div className="container-lux">
            <div className="banner-strip">
              {banners.map((banner, index) => {
                const external = /^https?:\/\//i.test(banner.linkUrl);
                const inner = (
                  <>
                    {banner.imageUrl ? <img src={banner.imageUrl} alt={banner.title} loading="lazy" /> : null}
                    <div>
                      <h3>{banner.title}</h3>
                      {banner.subtitle ? <p>{banner.subtitle}</p> : null}
                      <span className="explore inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-premium">
                        Discover <ArrowRight size={13} />
                      </span>
                    </div>
                  </>
                );
                return (
                  <Reveal key={banner.id} delay={(Math.min(index, 3) + 1) as 1 | 2 | 3 | 4}>
                    {external ? (
                      <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" className="banner-card">
                        {inner}
                      </a>
                    ) : (
                      <Link href={banner.linkUrl || "/shop"} className="banner-card">
                        {inner}
                      </Link>
                    )}
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* 3D showcase */}
      <section className="section pt-0">
        <div className="container-lux">
          <Reveal>
            <div className="showcase-3d">
              <div>
                <span className="eyebrow">The Signature Collection</span>
                <h2>
                  A Touch of <span className="gold-text">Royal Luxury</span>
                </h2>
                <p>
                  Golden almonds, creamy cashews, emerald pistachios and aromatic spices come together in a
                  collection crafted to turn everyday moments into something special.
                </p>
                <div className="mb-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ivory/70">
                  <span className="inline-flex items-center gap-2">
                    <Sparkles size={15} className="text-royal" /> Finest Harvest
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Sparkles size={15} className="text-royal" /> Rich Aroma
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Sparkles size={15} className="text-royal" /> Elegant Gifting
                  </span>
                </div>
                <Link href="/shop" className="btn btn-gold">
                  Shop the Collection <ArrowRight size={15} />
                </Link>
              </div>
              <GoldenScene />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. Why Choose Us */}
      <section className="section border-y border-royal/10 bg-chocolate/25">
        <div className="container-lux">
          <div className="section-head">
            <span className="eyebrow center">The Yashwanth Difference</span>
            <h2>Why Choose Us?</h2>
            <p>Four simple promises that guide everything we do at our shop.</p>
          </div>
          <div className="why-grid">
            {WHY_US.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={(index + 1) as 1 | 2 | 3 | 4}>
                  <div className="why-card h-full">
                    <div className="why-icon">
                      <Icon size={23} />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. About Our Shop */}
      <section className="section">
        <div className="container-lux">
          <div className="brand-intro">
            <Reveal>
              <div className="brand-photo">
                <img src="/images/hero-dryfruits.jpg" alt="A royal spread of dry fruits and spices" loading="lazy" style={{ objectPosition: "center" }} />
                <div className="brand-seal">
                  <Emblem size={42} idPrefix="about" />
                  <div>
                    <div className="font-cinzel text-sm font-bold tracking-[0.14em] text-premium">SINCE DAY ONE</div>
                    <div className="mt-0.5 text-[0.62rem] uppercase tracking-[0.2em] text-ivory/65">Serving Tadipatri with Love</div>
                  </div>
                </div>
              </div>
            </Reveal>
            <Reveal delay={2}>
              <span className="eyebrow">About Our Shop</span>
              <h2>{settings.aboutTitle}</h2>
              <p>{settings.aboutText}</p>
              <p>
                Whether you are looking for a healthy everyday snack, spices for a festive feast or an elegant gift,
                our team will help you find the perfect choice.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/about" className="btn btn-gold">
                  Discover Our Story <ArrowRight size={15} />
                </Link>
                <Link href="/contact" className="btn btn-outline">
                  Visit Our Store
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 9 & 10. Visit Our Store, Contact and WhatsApp */}
      <section className="section pt-0" id="visit">
        <div className="container-lux">
          <div className="section-head">
            <span className="eyebrow center">We Would Love to Meet You</span>
            <h2>Visit Our Store</h2>
            <p>Step in for a warm welcome, a cup of chai and the aroma of freshly stocked spices.</p>
          </div>
          <div className="visit-grid">
            <Reveal>
              <div className="visit-card h-full">
                <div className="mb-6 flex items-center gap-4">
                  <Emblem size={56} idPrefix="visit" />
                  <div>
                    <h3 className="font-playfair text-3xl font-bold gold-text">Yashwanth Dry Fruits &amp; Spices</h3>
                    <p className="mt-1 font-playfair text-sm italic text-royal">&ldquo;{settings.tagline}&rdquo;</p>
                  </div>
                </div>
                <div className="visit-row">
                  <MapPin size={19} />
                  <div>
                    <strong>Our Address</strong>
                    <p>{settings.address}</p>
                  </div>
                </div>
                <div className="visit-row">
                  <Clock size={19} />
                  <div>
                    <strong>Opening Hours</strong>
                    <p>{settings.openingHours}</p>
                  </div>
                </div>
                <div className="visit-row">
                  <Phone size={19} />
                  <div>
                    <strong>Call Us</strong>
                    <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                    <MessageCircle size={16} /> Chat on WhatsApp
                  </a>
                  <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="btn btn-outline">
                    <Phone size={15} /> Call the Store
                  </a>
                </div>
              </div>
            </Reveal>
            <Reveal delay={2}>
              <div className="visit-card h-full p-0" style={{ padding: 0, overflow: "hidden" }}>
                <iframe
                  title="Map to Yashwanth Dry Fruits and Spices, Tadipatri"
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  style={{ width: "100%", height: "100%", minHeight: "420px", border: 0, filter: "grayscale(0.25) contrast(1.05)" }}
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
