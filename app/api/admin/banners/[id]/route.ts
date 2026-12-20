import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { banners } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { toBannerDTO } from "@/lib/settings";
import { bannerInputSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const input = bannerInputSchema.parse(await readJson(request));
    const existing = await db.select({ id: banners.id }).from(banners).where(eq(banners.id, id)).limit(1);
    if (!existing[0]) throw new ApiError(404, "Banner not found.");
    const updated = await db
      .update(banners)
      .set({
        title: input.title,
        subtitle: input.subtitle,
        imageUrl: input.imageUrl,
        linkUrl: input.linkUrl || "/shop",
        isActive: input.isActive,
        sortOrder: input.sortOrder,
        updatedAt: new Date(),
      })
      .where(eq(banners.id, id))
      .returning();
    return NextResponse.json({ banner: toBannerDTO(updated[0]), message: "Banner updated." });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const existing = await db.select({ id: banners.id }).from(banners).where(eq(banners.id, id)).limit(1);
    if (!existing[0]) throw new ApiError(404, "Banner not found.");
    await db.delete(banners).where(eq(banners.id, id));
    return NextResponse.json({ ok: true, message: "Banner deleted." });
  } catch (error) {
    return apiError(error);
  }
}
