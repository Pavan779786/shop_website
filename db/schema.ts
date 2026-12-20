import { relations } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const id = () => text("id").primaryKey();
const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());
const updatedAt = () =>
  integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

export const adminUsers = sqliteTable("admin_users", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const customers = sqliteTable("customers", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  mobile: text("mobile").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  address: text("address").notNull().default(""),
  city: text("city").notNull().default(""),
  state: text("state").notNull().default(""),
  pincode: text("pincode").notNull().default(""),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const categories = sqliteTable(
  "categories",
  {
    id: id(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull().default(""),
    imageUrl: text("image_url").notNull().default(""),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("categories_sort_order_idx").on(table.sortOrder)],
);

export const products = sqliteTable(
  "products",
  {
    id: id(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    imageUrl: text("image_url").notNull(),
    stockQuantity: integer("stock_quantity").notNull().default(0),
    lowStockThreshold: integer("low_stock_threshold").notNull().default(5),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    isFeatured: integer("is_featured", { mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("products_category_idx").on(table.categoryId),
    index("products_active_featured_idx").on(table.isActive, table.isFeatured),
  ],
);

export const productVariants = sqliteTable(
  "product_variants",
  {
    id: id(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    weightLabel: text("weight_label").notNull(),
    weightGrams: integer("weight_grams").notNull(),
    /** Price in paise. */
    price: integer("price").notNull(),
    /** Discounted price in paise. Null when there is no offer. */
    salePrice: integer("sale_price"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("product_variants_product_idx").on(table.productId)],
);

export const cartItems = sqliteTable(
  "cart_items",
  {
    id: id(),
    customerId: text("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    variantId: text("variant_id")
      .notNull()
      .references(() => productVariants.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("cart_items_customer_variant_unique").on(table.customerId, table.variantId),
    index("cart_items_customer_idx").on(table.customerId),
  ],
);

export const orders = sqliteTable(
  "orders",
  {
    id: id(),
    orderNumber: text("order_number").notNull().unique(),
    publicToken: text("public_token").notNull().unique(),
    customerId: text("customer_id").references(() => customers.id, { onDelete: "set null" }),
    customerName: text("customer_name").notNull(),
    mobile: text("mobile").notNull(),
    email: text("email").notNull().default(""),
    address: text("address").notNull(),
    notes: text("notes").notNull().default(""),
    subtotal: integer("subtotal").notNull(),
    discount: integer("discount").notNull().default(0),
    total: integer("total").notNull(),
    status: text("status").notNull().default("NEW"),
    paymentMethod: text("payment_method").notNull().default("CASH_ON_DELIVERY"),
    paymentStatus: text("payment_status").notNull().default("PENDING"),
    stockDeducted: integer("stock_deducted", { mode: "boolean" }).notNull().default(false),
    whatsappMessage: text("whatsapp_message").notNull().default(""),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("orders_status_idx").on(table.status),
    index("orders_created_at_idx").on(table.createdAt),
    index("orders_customer_idx").on(table.customerId),
  ],
);

export const orderItems = sqliteTable(
  "order_items",
  {
    id: id(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => products.id, { onDelete: "set null" }),
    variantId: text("variant_id").references(() => productVariants.id, { onDelete: "set null" }),
    productName: text("product_name").notNull(),
    weightLabel: text("weight_label").notNull(),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer("quantity").notNull(),
    lineTotal: integer("line_total").notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId), index("order_items_product_idx").on(table.productId)],
);

export const orderSequence = sqliteTable("order_sequence", {
  id: integer("id").primaryKey(),
  value: integer("value").notNull().default(1000),
});

export const inventoryLogs = sqliteTable(
  "inventory_logs",
  {
    id: id(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    change: integer("change").notNull(),
    previousStock: integer("previous_stock").notNull(),
    newStock: integer("new_stock").notNull(),
    reason: text("reason").notNull(),
    createdBy: text("created_by").notNull().default("admin"),
    createdAt: createdAt(),
  },
  (table) => [index("inventory_logs_product_idx").on(table.productId), index("inventory_logs_created_idx").on(table.createdAt)],
);

export const shopSettings = sqliteTable("shop_settings", {
  id: integer("id").primaryKey(),
  shopName: text("shop_name").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  whatsapp: text("whatsapp").notNull(),
  email: text("email").notNull().default(""),
  openingHours: text("opening_hours").notNull(),
  instagram: text("instagram").notNull().default(""),
  facebook: text("facebook").notNull().default(""),
  youtube: text("youtube").notNull().default(""),
  heroBadge: text("hero_badge").notNull().default(""),
  heroTitle: text("hero_title").notNull(),
  heroSubtitle: text("hero_subtitle").notNull(),
  heroImage: text("hero_image").notNull(),
  aboutTitle: text("about_title").notNull(),
  aboutText: text("about_text").notNull(),
  aboutImage: text("about_image").notNull(),
  promoTitle: text("promo_title").notNull().default(""),
  promoText: text("promo_text").notNull().default(""),
  promoActive: integer("promo_active", { mode: "boolean" }).notNull().default(false),
  announcement: text("announcement").notNull().default(""),
  footerText: text("footer_text").notNull().default(""),
  logoUrl: text("logo_url").notNull().default(""),
  updatedAt: updatedAt(),
});

export const banners = sqliteTable(
  "banners",
  {
    id: id(),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull().default(""),
    imageUrl: text("image_url").notNull().default(""),
    linkUrl: text("link_url").notNull().default("/shop"),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("banners_sort_order_idx").on(table.sortOrder)],
);

export const purchases = sqliteTable(
  "purchases",
  {
    id: id(),
    supplierName: text("supplier_name").notNull(),
    supplierMobile: text("supplier_mobile").notNull().default(""),
    items: text("items").notNull(),
    /** Total purchase amount in paise. */
    totalAmount: integer("total_amount").notNull(),
    notes: text("notes").notNull().default(""),
    purchaseDate: integer("purchase_date", { mode: "timestamp_ms" }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("purchases_date_idx").on(table.purchaseDate)],
);

export const purchasePayments = sqliteTable(
  "purchase_payments",
  {
    id: id(),
    purchaseId: text("purchase_id")
      .notNull()
      .references(() => purchases.id, { onDelete: "cascade" }),
    /** Amount paid to the supplier in paise. */
    amount: integer("amount").notNull(),
    paidAt: integer("paid_at", { mode: "timestamp_ms" }).notNull(),
    note: text("note").notNull().default(""),
    createdAt: createdAt(),
  },
  (table) => [index("purchase_payments_purchase_idx").on(table.purchaseId)],
);

export const sales = sqliteTable(
  "sales",
  {
    id: id(),
    buyerName: text("buyer_name").notNull(),
    buyerMobile: text("buyer_mobile").notNull().default(""),
    items: text("items").notNull(),
    /** Total sale amount in paise. */
    totalAmount: integer("total_amount").notNull(),
    notes: text("notes").notNull().default(""),
    saleDate: integer("sale_date", { mode: "timestamp_ms" }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("sales_date_idx").on(table.saleDate)],
);

export const salePayments = sqliteTable(
  "sale_payments",
  {
    id: id(),
    saleId: text("sale_id")
      .notNull()
      .references(() => sales.id, { onDelete: "cascade" }),
    /** Amount received from the buyer in paise. */
    amount: integer("amount").notNull(),
    receivedAt: integer("received_at", { mode: "timestamp_ms" }).notNull(),
    note: text("note").notNull().default(""),
    createdAt: createdAt(),
  },
  (table) => [index("sale_payments_sale_idx").on(table.saleId)],
);

/* Relations are used by Drizzle's relational query builder. */
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  variants: many(productVariants),
  orderItems: many(orderItems),
  inventoryLogs: many(inventoryLogs),
  cartItems: many(cartItems),
}));

export const productVariantsRelations = relations(productVariants, ({ one, many }) => ({
  product: one(products, { fields: [productVariants.productId], references: [products.id] }),
  orderItems: many(orderItems),
  cartItems: many(cartItems),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders),
  cartItems: many(cartItems),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  customer: one(customers, { fields: [cartItems.customerId], references: [customers.id] }),
  product: one(products, { fields: [cartItems.productId], references: [products.id] }),
  variant: one(productVariants, { fields: [cartItems.variantId], references: [productVariants.id] }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, { fields: [orders.customerId], references: [customers.id] }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
  variant: one(productVariants, { fields: [orderItems.variantId], references: [productVariants.id] }),
}));

export const inventoryLogsRelations = relations(inventoryLogs, ({ one }) => ({
  product: one(products, { fields: [inventoryLogs.productId], references: [products.id] }),
}));

export type CategoryRow = typeof categories.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
export type VariantRow = typeof productVariants.$inferSelect;
export type CustomerRow = typeof customers.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;
export type BannerRow = typeof banners.$inferSelect;
export type SettingsRow = typeof shopSettings.$inferSelect;
export type AdminRow = typeof adminUsers.$inferSelect;
export type InventoryLogRow = typeof inventoryLogs.$inferSelect;
export type PurchaseRow = typeof purchases.$inferSelect;
export type SaleRow = typeof sales.$inferSelect;
export type PurchasePaymentRow = typeof purchasePayments.$inferSelect;
export type SalePaymentRow = typeof salePayments.$inferSelect;
export type ProductWithRelations = ProductRow & {
  category: CategoryRow;
  variants: VariantRow[];
};
