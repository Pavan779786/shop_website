import { asc } from "drizzle-orm";
import { db } from "@/db";
import { banners } from "@/db/schema";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { getSettings, toBannerDTO } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [settings, bannerRows] = await Promise.all([
    getSettings(),
    db.select().from(banners).orderBy(asc(banners.sortOrder), asc(banners.createdAt)),
  ]);
  return <SettingsManager initialSettings={settings} initialBanners={bannerRows.map(toBannerDTO)} />;
}
