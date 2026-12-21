import { asc } from "drizzle-orm";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers, banners } from "@/db/schema";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { getAdminSession } from "@/lib/auth";
import { getSettings, toBannerDTO } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  const [settings, bannerRows, adminRows] = await Promise.all([
    getSettings(),
    db.select().from(banners).orderBy(asc(banners.sortOrder), asc(banners.createdAt)),
    session ? db.select({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email, username: adminUsers.username }).from(adminUsers).where(eq(adminUsers.id, session.id)).limit(1) : Promise.resolve([]),
  ]);
  return <SettingsManager initialSettings={settings} initialBanners={bannerRows.map(toBannerDTO)} initialAdmin={adminRows[0] ?? null} />;
}
