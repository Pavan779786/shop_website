import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Gem, HeartHandshake, Leaf, MessageCircle } from "lucide-react";
import { Emblem } from "@/components/Logo";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Our Shop",
  description: "Learn about Yashwanth Dry Fruits and Spices in Tadipatri and our promise of freshness and quality.",
};

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <>
      <section className="page-hero">
        <div className="container-lux">
          <span className="eyebrow">Our Story</span>
          <h1>{settings.aboutTitle}</h1>
          <p>{settings.tagline}</p>
        </div>
      </section>

      <section className="section">
        <div className="container-lux">
          <div className="brand-intro">
            <div className="brand-photo">
              <img src={settings.aboutImage} alt="Inside Yashwanth Dry Fruits and Spices" />
              <div className="brand-seal">
                <Emblem size={42} idPrefix="aboutpage" />
                <div>
                  <div className="font-cinzel text-sm font-bold tracking-[0.14em] text-premium">YASHWANTH</div>
                  <div className="mt-0.5 text-[0.62rem] uppercase tracking-[0.2em] text-ivory/65">Tadipatri, Andhra Pradesh</div>
                </div>
              </div>
            </div>
            <div>
              <span className="eyebrow">Who We Are</span>
              <h2>
                A Legacy of <span className="gold-text">Taste &amp; Trust</span>
              </h2>
              <p>{settings.aboutText}</p>
              <p>{settings.description}</p>
              <p>
                We believe that good food begins with good ingredients. That is why we take time to select every
                product, store it with care and serve every customer like family.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/shop" className="btn btn-gold">
                  Explore the Collection <ArrowRight size={15} />
                </Link>
                <a
                  href={`https://wa.me/${settings.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  <MessageCircle size={15} /> Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section border-y border-royal/10 bg-chocolate/25">
        <div className="container-lux">
          <div className="section-head">
            <span className="eyebrow center">What We Stand For</span>
            <h2>Our Values</h2>
            <p>Simple principles that shape every pack we sell.</p>
          </div>
          <div className="why-grid">
            <div className="why-card">
              <div className="why-icon">
                <Gem size={23} />
              </div>
              <h3>Quality Without Compromise</h3>
              <p>We select products for their natural colour, aroma, size and taste, so you get the best of every harvest.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">
                <Leaf size={23} />
              </div>
              <h3>Freshness in Every Bite</h3>
              <p>Our shelves are restocked regularly. Products are stored carefully to protect their flavour and freshness.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">
                <BadgeCheck size={23} />
              </div>
              <h3>Fair &amp; Transparent</h3>
              <p>Clear weights, clear prices and honest guidance. You always know exactly what you are buying.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">
                <HeartHandshake size={23} />
              </div>
              <h3>Service with Care</h3>
              <p>From a small everyday pack to a grand celebration order, we are here to help you choose the best.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-lux">
          <div className="promo-panel">
            <div>
              <span className="eyebrow">Visit Us</span>
              <h2>Come Say Hello</h2>
              <p>{settings.address}</p>
              <p className="mt-2 text-sm text-ivory/55">{settings.openingHours}</p>
            </div>
            <Link href="/contact" className="btn btn-gold btn-lg">
              Contact &amp; Directions <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
