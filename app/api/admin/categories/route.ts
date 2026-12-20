import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { slugify } from "@/lib/format";
import { getCategoriesWithCounts, toCategoryDTO } from "@/lib/products";
import { categoryInputSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ categories: await getCategoriesWithCounts(false) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const input = categoryInputSchema.parse(await readJson(request));
    const slug = input.slug || slugify(input.name);
    if (!slug) throw new ApiError(400, "Enter a valid category name or slug.");
    const now = new Date();
    const inserted = await db
      .insert(categories)
      .values({
        id: crypto.randomUUID(),
        name: input.name,
        slug,
        description: input.description,
        imageUrl: input.imageUrl,
        isActive: input.isActive,
        sortOrder: input.sortOrder,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return NextResponse.json({ category: toCategoryDTO(inserted[0], 0), message: "Category created." }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
