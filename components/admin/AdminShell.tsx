"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bell,
  Boxes,
  ExternalLink,
  FolderTree,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/Logo";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, notify: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/purchases", label: "Purchases", icon: Truck },
  { href: "/admin/sales", label: "Sales", icon: HandCoins },
  { href: "/admin/settings", label: "Settings & Banners", icon: Settings },
];

const TITLES: Array<[string, string, string]> = [
  ["/admin/orders", "Orders", "Confirm orders, update status and check payments."],
  ["/admin/products", "Products", "Manage products, pack sizes, prices, offers and stock."],
  ["/admin/categories", "Categories", "Organise your shop collections."],
  ["/admin/inventory", "Inventory", "Track stock levels and record every adjustment."],
  ["/admin/customers", "Customers", "View registered customers and their order history."],
  ["/admin/purchases", "Purchases", "Track what you bought from suppliers, what you paid and what is pending."],
  ["/admin/sales", "Sales", "Track buyer sales, payments received each day and the balance to collect."],
  ["/admin/settings", "Settings & Banners", "Edit shop information, homepage content and banners."],
  ["/admin", "Dashboard", "A quick view of your shop today."],
];

export function AdminShell({ adminName, children }: { adminName: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const [latestNumber, setLatestNumber] = useState<string | null>(null);
  const [alert, setAlert] = useState<{ orderNumber: string; id: string } | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const lastSeen = useRef<string | null>(null);
  const firstLoad = useRef(true);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const checkNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        newCount: number;
        latest: { id: string; orderNumber: string; createdAt: string } | null;
      };
      setNewCount(data.newCount);
      setLatestNumber(data.latest?.orderNumber ?? null);
      const marker = data.latest ? `${data.latest.id}:${data.latest.createdAt}` : null;
      if (firstLoad.current) {
        lastSeen.current = marker;
        firstLoad.current = false;
      } else if (data.latest && marker !== lastSeen.current) {
        lastSeen.current = marker;
        setAlert({ orderNumber: data.latest.orderNumber, id: data.latest.id });
      }
    } catch {
      // Keep polling quietly if the network drops.
    }
  }, []);

  useEffect(() => {
    void checkNotifications();
    const timer = window.setInterval(() => void checkNotifications(), 15000);
    return () => window.clearInterval(timer);
  }, [checkNotifications, pathname]);

  const logout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  const active = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  const titleMatch = TITLES.find(([prefix]) => (prefix === "/admin" ? pathname === "/admin" : pathname === prefix || pathname.startsWith(`${prefix}/`)));
  const [, title, subtitle] = titleMatch ?? TITLES[TITLES.length - 1];

  const sidebar = (
    <>
      <div className="mb-6 flex items-center justify-between px-2">
        <Link href="/admin" aria-label="Admin dashboard">
          <Logo size={44} textClass="text-[0.84rem]" subClass="text-[0.42rem]" idPrefix="admin" />
        </Link>
        <button type="button" className="icon-btn !h-9 !w-9 lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}>
          <X size={16} />
        </button>
      </div>
      <p className="mb-3 px-3 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-royal/70">Manage Shop</p>
      <nav className="flex-1" aria-label="Admin navigation">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={`admin-nav-link ${active(item.href, item.exact) ? "active" : ""}`}>
              <Icon size={17} />
              {item.label}
              {item.notify && newCount > 0 ? (
                <span className="ml-auto rounded-full bg-gradient-to-br from-[#ffe27a] to-[#d4af37] px-2 py-0.5 text-[0.66rem] font-extrabold text-[#1a1208]">
                  {newCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
      <div className="mt-6 space-y-1 border-t border-royal/12 pt-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="admin-nav-link">
          <ExternalLink size={17} /> View Store
        </a>
        <button type="button" className="admin-nav-link w-full !text-[#ffb4b4] disabled:opacity-50" onClick={logout} disabled={loggingOut}>
          <LogOut size={17} /> {loggingOut ? "Signing out..." : "Sign Out"}
        </button>
        <p className="px-3 pt-3 text-[0.7rem] leading-5 text-ivory/35">Signed in as {adminName}</p>
      </div>
    </>
  );

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${open ? "open" : ""}`}>{sidebar}</aside>
      {open ? <div className="admin-sidebar-backdrop lg:hidden" onClick={() => setOpen(false)} role="presentation" /> : null}

      <div className="admin-main">
        <header className="admin-topbar no-print">
          <div className="flex items-start gap-3">
            <button type="button" className="icon-btn admin-mobile-toggle shrink-0" aria-label="Open admin menu" onClick={() => setOpen(true)}>
              <Menu size={18} />
            </button>
            <div>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/orders?status=NEW"
              className="icon-btn relative"
              aria-label={`New orders: ${newCount}`}
              title={latestNumber ? `Latest new order: #${latestNumber}` : "No new orders"}
            >
              <Bell size={17} />
              {newCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-br from-[#ffe27a] to-[#d4af37] px-1 text-[0.64rem] font-extrabold text-[#1a1208]">
                  {newCount}
                </span>
              ) : null}
            </Link>
          </div>
        </header>

        {alert ? (
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-royal/45 bg-royal/10 px-5 py-4">
            <p className="text-sm text-cream">
              <strong className="text-premium">New order received:</strong> #{alert.orderNumber}
            </p>
            <div className="flex items-center gap-2">
              <Link href={`/admin/orders/${alert.id}`} className="btn btn-gold btn-sm" onClick={() => setAlert(null)}>
                Open Order
              </Link>
              <button type="button" className="icon-btn !h-9 !w-9" aria-label="Dismiss notification" onClick={() => setAlert(null)}>
                <X size={15} />
              </button>
            </div>
          </div>
        ) : null}

        {children}
      </div>
    </div>
  );
}
