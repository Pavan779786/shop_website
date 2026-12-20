import { CartProvider } from "@/components/site/CartProvider";
import { CinematicIntro } from "@/components/site/CinematicIntro";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { getCategoriesWithCounts } from "@/lib/products";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategoriesWithCounts(true)]);

  return (
    <CartProvider>
      <CinematicIntro />
      <Header settings={settings} categories={categories} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer settings={settings} categories={categories} />
    </CartProvider>
  );
}
