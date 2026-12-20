import { NextResponse } from "next/server";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { slugify } from "@/lib/format";
import { toCategoryDTO } from "@/lib/products";
import { categoryInputSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const input = categoryInputSchema.parse(await readJson(request));
    const existingRows = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
    const existing = existingRows[0];
    if (!existing) throw new ApiError(404, "Category not found.");
    const slug = input.slug || existing.slug || slugify(input.name);
    if (!slug) throw new ApiError(400, "Enter a valid category name or slug.");
    const updated = await db
      .update(categories)
      .set({
        name: input.name,
        slug,
        description: input.description,
        imageUrl: input.imageUrl,
        isActive: input.isActive,
        sortOrder: input.sortOrder,
        updatedAt: new Date(),
      })
      .where(eq(categories.id, id))
      .returning();
    const productCount = await db.select({ count: count() }).from(products).where(eq(products.categoryId, id));
    return NextResponse.json({
      category: toCategoryDTO(updated[0], productCount[0]?.count ?? 0),
      message: "Category updated.",
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const existing = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, id)).limit(1);
    if (!existing[0]) throw new ApiError(404, "Category not found.");
    const productCount = await db.select({ count: count() }).from(products).where(eq(products.categoryId, id));
    const total = productCount[0]?.count ?? 0;
    if (total > 0) {
      throw new ApiError(
        409,
        `This category has ${total} product(s). Move or delete those products first, or disable the category instead.`,
      );
    }
    await db.delete(categories).where(eq(categories.id, id));
    return NextResponse.json({ ok: true, message: "Category deleted." });
  } catch (error) {
    return apiError(error);
  }
}
