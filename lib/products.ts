import { and, asc, desc, eq, inArray, ne, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  orderItems,
  orders,
  productVariants,
  products,
  type CategoryRow,
  type ProductRow,
  type VariantRow,
} from "@/db/schema";
import { discountPercent } from "@/lib/format";
import type { CategoryDTO, ProductDTO, VariantDTO } from "@/lib/types";

export type FullProduct = ProductRow & { category: CategoryRow; variants: VariantRow[] };

export const withProductRelations = {
  category: true as const,
  variants: { orderBy: [asc(productVariants.weightGrams), asc(productVariants.price)] as SQL[] },
};

export function toVariantDTO(v: VariantRow): VariantDTO {
  const effective = v.salePrice !== null && v.salePrice < v.price ? v.salePrice : v.price;
  return {
    id: v.id,
    weightLabel: v.weightLabel,
    weightGrams: v.weightGrams,
    price: v.price,
    salePrice: v.salePrice !== null && v.salePrice < v.price ? v.salePrice : null,
    effectivePrice: effective,
    discountPercent: discountPercent(v.price, v.salePrice),
  };
}

export function toProductDTO(p: FullProduct): ProductDTO {
  const variants = p.variants.map(toVariantDTO);
  const sortedByPrice = [...variants].sort((a, b) => a.effectivePrice - b.effectivePrice);
  const cheapest = sortedByPrice[0];
  const discounted = variants.filter((v) => v.salePrice !== null);
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    imageUrl: p.imageUrl,
    categoryId: p.categoryId,
    category: { id: p.category.id, name: p.category.name, slug: p.category.slug },
    stockQuantity: p.stockQuantity,
    lowStockThreshold: p.lowStockThreshold,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    variants,
    minPrice: cheapest?.effectivePrice ?? 0,
    compareAtPrice: cheapest && cheapest.salePrice !== null ? cheapest.price : null,
    hasDiscount: discounted.length > 0,
    inStock: p.stockQuantity > 0,
  };
}

export function toCategoryDTO(c: CategoryRow, productCount?: number): CategoryDTO {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    isActive: c.isActive,
    sortOrder: c.sortOrder,
    ...(productCount !== undefined ? { productCount } : {}),
  };
}

export async function getActiveProducts(): Promise<ProductDTO[]> {
  const rows = await db.query.products.findMany({
    where: eq(products.isActive, true),
    with: withProductRelations,
    orderBy: [desc(products.createdAt)],
  });
  return rows.filter((p) => p.category.isActive).map((p) => toProductDTO(p as FullProduct));
}

export async function getFeaturedProducts(limit = 8): Promise<ProductDTO[]> {
  const rows = await db.query.products.findMany({
    where: and(eq(products.isActive, true), eq(products.isFeatured, true)),
    with: withProductRelations,
    orderBy: [desc(products.createdAt)],
  });
  return rows
    .filter((p) => p.category.isActive)
    .slice(0, limit)
    .map((p) => toProductDTO(p as FullProduct));
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  const row = await db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.isActive, true)),
    with: withProductRelations,
  });
  if (!row || !row.category.isActive) return null;
  return toProductDTO(row as FullProduct);
}

export async function getRelatedProducts(categoryId: string, excludeId: string, limit = 4): Promise<ProductDTO[]> {
  const rows = await db.query.products.findMany({
    where: and(eq(products.categoryId, categoryId), eq(products.isActive, true), ne(products.id, excludeId)),
    with: withProductRelations,
    orderBy: [desc(products.isFeatured), desc(products.createdAt)],
    limit,
  });
  return rows.filter((p) => p.category.isActive).map((p) => toProductDTO(p as FullProduct));
}

export async function getOfferProducts(limit = 8): Promise<ProductDTO[]> {
  const all = await getActiveProducts();
  return all
    .filter((p) => p.hasDiscount)
    .sort((a, b) => {
      const da = Math.max(...a.variants.map((v) => v.discountPercent));
      const db_ = Math.max(...b.variants.map((v) => v.discountPercent));
      return db_ - da;
    })
    .slice(0, limit);
}

export async function getBestSellers(limit = 8): Promise<ProductDTO[]> {
  const grouped = await db
    .select({
      productId: orderItems.productId,
      sold: sql<number>`coalesce(sum(${orderItems.quantity}), 0)`.mapWith(Number),
    })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(ne(orders.status, "CANCELLED"))
    .groupBy(orderItems.productId)
    .orderBy(desc(sql`coalesce(sum(${orderItems.quantity}), 0)`))
    .limit(limit);

  const ids = grouped.map((g) => g.productId).filter((id): id is string => Boolean(id));
  if (ids.length === 0) return [];

  const rows = await db.query.products.findMany({
    where: and(inArray(products.id, ids), eq(products.isActive, true)),
    with: withProductRelations,
  });
  const byId = new Map(rows.filter((p) => p.category.isActive).map((p) => [p.id, toProductDTO(p as FullProduct)]));
  return ids.map((id) => byId.get(id)).filter((p): p is ProductDTO => Boolean(p));
}

export async function getProductPopularity(): Promise<Record<string, number>> {
  const grouped = await db
    .select({
      productId: orderItems.productId,
      sold: sql<number>`coalesce(sum(${orderItems.quantity}), 0)`.mapWith(Number),
    })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(ne(orders.status, "CANCELLED"))
    .groupBy(orderItems.productId);
  const map: Record<string, number> = {};
  for (const row of grouped) {
    if (row.productId) map[row.productId] = row.sold;
  }
  return map;
}

export async function getCategoriesWithCounts(activeOnly = false): Promise<CategoryDTO[]> {
  const rows = await db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));
  const counts = await db
    .select({ categoryId: products.categoryId, count: sql<number>`count(*)`.mapWith(Number) })
    .from(products)
    .groupBy(products.categoryId);
  const countMap = new Map(counts.map((c) => [c.categoryId, c.count]));
  return rows
    .filter((c) => (activeOnly ? c.isActive : true))
    .map((c) => toCategoryDTO(c, countMap.get(c.id) ?? 0));
}

export async function getPublicProductForAdmin(id: string): Promise<ProductDTO | null> {
  const row = await db.query.products.findFirst({
    where: eq(products.id, id),
    with: withProductRelations,
  });
  return row ? toProductDTO(row as FullProduct) : null;
}
