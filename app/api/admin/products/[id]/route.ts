import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, productVariants, products } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { slugify } from "@/lib/format";
import { getPublicProductForAdmin } from "@/lib/products";
import { productInputSchema } from "@/lib/validation";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const product = await getPublicProductForAdmin(id);
    if (!product) throw new ApiError(404, "Product not found.");
    return NextResponse.json({ product });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const input = productInputSchema.parse(await readJson(request));
    const existingRows = await db.select().from(products).where(eq(products.id, id)).limit(1);
    const existing = existingRows[0];
    if (!existing) throw new ApiError(404, "Product not found.");

    const category = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, input.categoryId)).limit(1);
    if (!category[0]) throw new ApiError(400, "Choose a valid category.");

    const slug = input.slug || existing.slug || slugify(input.name);
    if (!slug) throw new ApiError(400, "Enter a valid product name or slug.");
    const now = new Date();

    await db.transaction(async (tx) => {
      await tx
        .update(products)
        .set({
          name: input.name,
          slug,
          description: input.description,
          categoryId: input.categoryId,
          imageUrl: input.imageUrl,
          stockQuantity: input.stockQuantity,
          lowStockThreshold: input.lowStockThreshold,
          isActive: input.isActive,
          isFeatured: input.isFeatured,
          updatedAt: now,
        })
        .where(eq(products.id, id));
      await tx.delete(productVariants).where(eq(productVariants.productId, id));
      await tx.insert(productVariants).values(
        input.variants.map((variant) => ({
          id: crypto.randomUUID(),
          productId: id,
          weightLabel: variant.weightLabel,
          weightGrams: variant.weightGrams,
          price: variant.price,
          salePrice: variant.salePrice,
          createdAt: now,
          updatedAt: now,
        })),
      );
    });

    const product = await getPublicProductForAdmin(id);
    return NextResponse.json({ product, message: "Product updated." });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const existing = await db.select({ id: products.id }).from(products).where(eq(products.id, id)).limit(1);
    if (!existing[0]) throw new ApiError(404, "Product not found.");
    await db.delete(products).where(eq(products.id, id));
    return NextResponse.json({ ok: true, message: "Product deleted." });
  } catch (error) {
    return apiError(error);
  }
}
