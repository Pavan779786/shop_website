import Link from "next/link";
import { Clock, Facebook, Instagram, Mail, MapPin, MessageCircle, Phone, Youtube } from "lucide-react";
import { Logo } from "@/components/Logo";
import type { CategoryDTO, SettingsDTO } from "@/lib/types";

export function Footer({ settings, categories }: { settings: SettingsDTO; categories: CategoryDTO[] }) {
  const year = new Date().getFullYear();
  const whatsappLink = `https://wa.me/${settings.whatsapp}`;
  return (
    <footer className="site-footer">
      <div className="container-lux">
        <div className="footer-grid">
          <div>
            <Logo size={62} textClass="text-[1.25rem]" subClass="text-[0.56rem]" idPrefix="footer" />
            <p className="mt-5 max-w-sm text-sm leading-7 text-ivory/60">{settings.footerText || settings.description}</p>
            <p className="mt-4 font-playfair text-sm italic text-royal/85">&ldquo;{settings.tagline}&rdquo;</p>
            <div className="mt-5 flex items-center gap-3">
              {settings.instagram ? (
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="Instagram">
                  <Instagram size={17} />
                </a>
              ) : null}
              {settings.facebook ? (
                <a href={settings.facebook} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="Facebook">
                  <Facebook size={17} />
                </a>
              ) : null}
              {settings.youtube ? (
                <a href={settings.youtube} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="YouTube">
                  <Youtube size={17} />
                </a>
              ) : null}
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="WhatsApp">
                <MessageCircle size={17} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="footer-title">Quick Links</h3>
            <Link href="/" className="footer-link">
              Home
            </Link>
            <Link href="/shop" className="footer-link">
              Shop All Products
            </Link>
            <Link href="/categories" className="footer-link">
              Categories
            </Link>
            <Link href="/about" className="footer-link">
              About Our Shop
            </Link>
            <Link href="/contact" className="footer-link">
              Contact &amp; WhatsApp
            </Link>
            <Link href="/account" className="footer-link">
              My Account &amp; Orders
            </Link>
          </div>

          <div>
            <h3 className="footer-title">Our Categories</h3>
            {categories.length > 0 ? (
              categories.map((category) => (
                <Link key={category.id} href={`/shop?category=${category.slug}`} className="footer-link">
                  {category.name}
                </Link>
              ))
            ) : (
              <p className="text-sm text-ivory/50">New collections are coming soon.</p>
            )}
          </div>

          <div>
            <h3 className="footer-title">Visit Our Store</h3>
            <div className="space-y-4 text-sm leading-6 text-ivory/65">
              <p className="flex gap-3">
                <MapPin size={17} className="mt-1 shrink-0 text-royal" />
                <span>{settings.address}</span>
              </p>
              <p className="flex gap-3">
                <Phone size={17} className="mt-1 shrink-0 text-royal" />
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-premium">
                  {settings.phone}
                </a>
              </p>
              <p className="flex gap-3">
                <MessageCircle size={17} className="mt-1 shrink-0 text-royal" />
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="hover:text-premium">
                  WhatsApp: +{settings.whatsapp}
                </a>
              </p>
              {settings.email ? (
                <p className="flex gap-3">
                  <Mail size={17} className="mt-1 shrink-0 text-royal" />
                  <a href={`mailto:${settings.email}`} className="break-all hover:text-premium">
                    {settings.email}
                  </a>
                </p>
              ) : null}
              <p className="flex gap-3">
                <Clock size={17} className="mt-1 shrink-0 text-royal" />
                <span>{settings.openingHours}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {year} {settings.shopName}. All rights reserved.
          </span>
          <span className="flex flex-wrap items-center gap-4">
            <span>Handpicked with care in Tadipatri, Andhra Pradesh</span>
            <Link href="/admin/login" className="text-royal/70 transition hover:text-premium">
              Shop Owner Login
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
