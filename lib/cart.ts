import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, categories, productVariants, products } from "@/db/schema";
import type { CartLine } from "@/lib/types";

export async function getServerCart(customerId: string): Promise<CartLine[]> {
  const rows = await db
    .select({ cart: cartItems, variant: productVariants, product: products, category: categories })
    .from(cartItems)
    .innerJoin(productVariants, eq(cartItems.variantId, productVariants.id))
    .innerJoin(products, eq(productVariants.productId, products.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(cartItems.customerId, customerId))
    .orderBy(asc(cartItems.createdAt));

  return rows
    .filter((row) => row.product.isActive && row.category.isActive && row.product.stockQuantity > 0)
    .map((row) => {
      const effective =
        row.variant.salePrice !== null && row.variant.salePrice < row.variant.price
          ? row.variant.salePrice
          : row.variant.price;
      return {
        productId: row.product.id,
        variantId: row.variant.id,
        productName: row.product.name,
        slug: row.product.slug,
        imageUrl: row.product.imageUrl,
        weightLabel: row.variant.weightLabel,
        unitPrice: effective,
        originalPrice: effective < row.variant.price ? row.variant.price : null,
        quantity: Math.min(row.cart.quantity, Math.max(1, row.product.stockQuantity), 50),
        maxQuantity: Math.min(Math.max(1, row.product.stockQuantity), 50),
        categoryName: row.category.name,
      };
    });
}

export async function replaceServerCart(
  customerId: string,
  items: Array<{ productId: string; variantId: string; quantity: number }>,
): Promise<CartLine[]> {
  const merged = new Map<string, { productId: string; variantId: string; quantity: number }>();
  for (const item of items) {
    const current = merged.get(item.variantId);
    if (current) current.quantity += item.quantity;
    else merged.set(item.variantId, { ...item });
  }
  const ids = [...merged.keys()];

  await db.transaction(async (tx) => {
    await tx.delete(cartItems).where(eq(cartItems.customerId, customerId));
    if (ids.length === 0) return;

    const rows = await tx
      .select({ variant: productVariants, product: products, category: categories })
      .from(productVariants)
      .innerJoin(products, eq(productVariants.productId, products.id))
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(inArray(productVariants.id, ids));

    const now = new Date();
    const values = rows
      .filter((row) => row.product.isActive && row.category.isActive && row.product.stockQuantity > 0)
      .map((row) => {
        const requested = merged.get(row.variant.id);
        const quantity = Math.min(Math.max(1, requested?.quantity ?? 1), Math.max(1, row.product.stockQuantity), 50);
        return {
          id: crypto.randomUUID(),
          customerId,
          productId: row.product.id,
          variantId: row.variant.id,
          quantity,
          createdAt: now,
          updatedAt: now,
        };
      });
    if (values.length > 0) await tx.insert(cartItems).values(values);
  });

  return getServerCart(customerId);
}
