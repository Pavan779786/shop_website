"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, MessageCircle, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useCart } from "@/components/site/CartProvider";
import type { CategoryDTO, SettingsDTO } from "@/lib/types";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Header({ settings, categories }: { settings: SettingsDTO; categories: CategoryDTO[] }) {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [customer, setCustomer] = useState<{ name: string } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    const loadMe = () => {
      fetch("/api/auth/me", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : { customer: null }))
        .then((data: { customer?: { name: string } | null }) => {
          if (active) setCustomer(data.customer ?? null);
        })
        .catch(() => undefined);
    };
    loadMe();
    window.addEventListener("ydf:cart-refresh", loadMe);
    return () => {
      active = false;
      window.removeEventListener("ydf:cart-refresh", loadMe);
    };
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const firstName = customer?.name?.split(" ")[0] ?? "My Account";

  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      {settings.announcement ? <div className="announcement-bar">{settings.announcement}</div> : null}
      <div className="container-lux flex h-[72px] items-center justify-between gap-4">
        <Link href="/" aria-label={`${settings.shopName} home`} className="shrink-0">
          <Logo size={48} textClass="text-[0.98rem] sm:text-[1.12rem]" subClass="text-[0.48rem] sm:text-[0.54rem]" idPrefix="header" />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={`nav-link ${isActive(item.href) ? "active" : ""}`}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link href="/shop" className="icon-btn" aria-label="Search products">
            <Search size={18} />
          </Link>
          <Link
            href="/account"
            className="hidden h-[42px] items-center gap-2 rounded-full border border-royal/25 bg-chocolate/50 px-4 text-xs font-medium tracking-wide text-ivory/85 transition hover:border-royal hover:text-premium md:inline-flex"
          >
            <UserRound size={16} />
            <span className="max-w-[96px] truncate">{firstName}</span>
          </Link>
          <Link href="/cart" className="icon-btn relative" aria-label={`Shopping cart, ${count} item${count === 1 ? "" : "s"}`}>
            <ShoppingBag size={18} />
            {ready && count > 0 ? (
              <span className="cart-count" key={count}>
                {count > 99 ? "99+" : count}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            className="icon-btn lg:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu size={19} />
          </button>
        </div>
      </div>

      {open ? (
        <div className="mobile-drawer lg:hidden" onClick={() => setOpen(false)} role="presentation">
          <div className="mobile-panel" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Mobile navigation">
            <div className="mb-5 flex items-center justify-between">
              <Logo size={44} textClass="text-[0.95rem]" subClass="text-[0.46rem]" idPrefix="drawer" />
              <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </div>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-4 py-3 text-sm tracking-wide transition ${
                  isActive(item.href) ? "bg-royal/15 text-premium" : "text-ivory/75 hover:bg-royal/5 hover:text-cream"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="gold-line my-4" />
            <p className="mb-2 px-4 text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-royal/80">Our Categories</p>
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${category.slug}`}
                className="rounded-xl px-4 py-2.5 text-sm text-ivory/65 transition hover:bg-royal/5 hover:text-premium"
              >
                {category.name}
              </Link>
            ))}
            <div className="gold-line my-4" />
            <Link href="/account" className="btn btn-outline btn-sm mb-2 w-full">
              <UserRound size={15} /> {firstName}
            </Link>
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold btn-sm w-full"
            >
              <MessageCircle size={15} /> Chat on WhatsApp
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
