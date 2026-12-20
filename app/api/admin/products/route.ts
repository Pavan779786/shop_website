import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, productVariants, products } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { slugify } from "@/lib/format";
import {
  getPublicProductForAdmin,
  toProductDTO,
  withProductRelations,
  type FullProduct,
} from "@/lib/products";
import { productInputSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdmin();
    const rows = await db.query.products.findMany({
      with: withProductRelations,
      orderBy: [desc(products.createdAt)],
    });
    return NextResponse.json({ products: rows.map((p) => toProductDTO(p as FullProduct)) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const input = productInputSchema.parse(await readJson(request));
    const slug = input.slug || slugify(input.name);
    if (!slug) throw new ApiError(400, "Enter a valid product name or slug.");
    const category = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, input.categoryId)).limit(1);
    if (!category[0]) throw new ApiError(400, "Choose a valid category.");

    const now = new Date();
    const productId = crypto.randomUUID();
    await db.transaction(async (tx) => {
      await tx.insert(products).values({
        id: productId,
        name: input.name,
        slug,
        description: input.description,
        categoryId: input.categoryId,
        imageUrl: input.imageUrl,
        stockQuantity: input.stockQuantity,
        lowStockThreshold: input.lowStockThreshold,
        isActive: input.isActive,
        isFeatured: input.isFeatured,
        createdAt: now,
        updatedAt: now,
      });
      await tx.insert(productVariants).values(
        input.variants.map((variant) => ({
          id: crypto.randomUUID(),
          productId,
          weightLabel: variant.weightLabel,
          weightGrams: variant.weightGrams,
          price: variant.price,
          salePrice: variant.salePrice,
          createdAt: now,
          updatedAt: now,
        })),
      );
    });
    const product = await getPublicProductForAdmin(productId);
    return NextResponse.json({ product, message: "Product created." }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
