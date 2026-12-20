import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, inventoryLogs, products } from "@/db/schema";
import { InventoryManager, type InventoryLog, type InventoryProduct } from "@/components/admin/InventoryManager";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const [productRows, logRows] = await Promise.all([
    db
      .select({
        id: products.id,
        name: products.name,
        stockQuantity: products.stockQuantity,
        lowStockThreshold: products.lowStockThreshold,
        isActive: products.isActive,
        categoryName: categories.name,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .orderBy(asc(products.name)),
    db
      .select({
        id: inventoryLogs.id,
        productName: products.name,
        change: inventoryLogs.change,
        previousStock: inventoryLogs.previousStock,
        newStock: inventoryLogs.newStock,
        reason: inventoryLogs.reason,
        createdBy: inventoryLogs.createdBy,
        createdAt: inventoryLogs.createdAt,
      })
      .from(inventoryLogs)
      .innerJoin(products, eq(inventoryLogs.productId, products.id))
      .orderBy(desc(inventoryLogs.createdAt))
      .limit(100),
  ]);

  const inventoryProducts: InventoryProduct[] = productRows;
  const logs: InventoryLog[] = logRows.map((log) => ({ ...log, createdAt: log.createdAt.toISOString() }));

  return <InventoryManager products={inventoryProducts} logs={logs} />;
}
