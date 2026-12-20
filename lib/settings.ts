import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { banners, shopSettings, type BannerRow, type SettingsRow } from "@/db/schema";
import type { BannerDTO, SettingsDTO } from "@/lib/types";

export const DEFAULT_SETTINGS = {
  shopName: "Yashwanth Dry Fruits and Spices",
  tagline: "Nature's Goodness, Freshness in Every Bite!",
  description:
    "We sell all types of premium dry fruits, nuts, seeds, whole spices, powdered spices, and other related products. Every pack is chosen for freshness, aroma and honest value.",
  address:
    "3/160-7, Kadapa Road, Govt School Street, Tadipatri, Tadipatri (M), Anantapur (D), Andhra Pradesh.",
  phone: "+91 95050 17797",
  whatsapp: "919505017797",
  email: "",
  openingHours: "Monday to Saturday: 9:00 AM – 9:00 PM · Sunday: 9:00 AM – 1:00 PM",
  instagram: "",
  facebook: "",
  youtube: "",
  heroBadge: "Premium Dry Fruits & Authentic Spices",
  heroTitle: "Experience the Royal Taste of Nature",
  heroSubtitle: "Discover the Finest Collection of Premium Dry Fruits & Authentic Spices.",
  heroImage: "/images/hero-dryfruits.jpg",
  aboutTitle: "Where Nature Meets Luxury",
  aboutText:
    "Yashwanth Dry Fruits and Spices is your neighbourhood destination in Tadipatri for carefully selected dry fruits, nuts, seeds and spices. From hand-picked almonds and cashews to fragrant cardamom and sun-dried chillies, we bring the finest harvest to your table with freshness you can taste.",
  aboutImage: "/images/about-store.jpg",
  promoTitle: "",
  promoText: "",
  promoActive: false,
  announcement: "Fresh stock arrives every week · Visit our store in Tadipatri",
  footerText:
    "Premium dry fruits, nuts, seeds and authentic Indian spices, hand-selected for your family.",
  logoUrl: "",
};

export function toSettingsDTO(row: SettingsRow): SettingsDTO {
  const { updatedAt: _updatedAt, ...rest } = row;
  return rest;
}

export function toBannerDTO(row: BannerRow): BannerDTO {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    imageUrl: row.imageUrl,
    linkUrl: row.linkUrl,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
  };
}

export async function getSettings(): Promise<SettingsDTO> {
  const rows = await db.select().from(shopSettings).where(eq(shopSettings.id, 1)).limit(1);
  if (rows[0]) return toSettingsDTO(rows[0]);
  await db.insert(shopSettings).values({ id: 1, ...DEFAULT_SETTINGS }).onConflictDoNothing();
  const created = await db.select().from(shopSettings).where(eq(shopSettings.id, 1)).limit(1);
  if (!created[0]) throw new Error("Could not load shop settings.");
  return toSettingsDTO(created[0]);
}

export async function getActiveBanners(): Promise<BannerDTO[]> {
  const rows = await db
    .select()
    .from(banners)
    .where(eq(banners.isActive, true))
    .orderBy(asc(banners.sortOrder), asc(banners.createdAt));
  return rows.map(toBannerDTO);
}
