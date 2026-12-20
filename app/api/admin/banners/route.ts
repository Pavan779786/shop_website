import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { banners } from "@/db/schema";
import { apiError, readJson, requireAdmin } from "@/lib/api";
import { toBannerDTO } from "@/lib/settings";
import { bannerInputSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdmin();
    const rows = await db.select().from(banners).orderBy(asc(banners.sortOrder), asc(banners.createdAt));
    return NextResponse.json({ banners: rows.map(toBannerDTO) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const input = bannerInputSchema.parse(await readJson(request));
    const now = new Date();
    const inserted = await db
      .insert(banners)
      .values({
        id: crypto.randomUUID(),
        title: input.title,
        subtitle: input.subtitle,
        imageUrl: input.imageUrl,
        linkUrl: input.linkUrl || "/shop",
        isActive: input.isActive,
        sortOrder: input.sortOrder,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return NextResponse.json({ banner: toBannerDTO(inserted[0]), message: "Banner created." }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
