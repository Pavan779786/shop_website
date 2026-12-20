export type VariantDTO = {
  id: string;
  weightLabel: string;
  weightGrams: number;
  price: number;
  salePrice: number | null;
  effectivePrice: number;
  discountPercent: number;
};

export type ProductDTO = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  categoryId: string;
  category: { id: string; name: string; slug: string };
  stockQuantity: number;
  lowStockThreshold: number;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
  variants: VariantDTO[];
  minPrice: number;
  compareAtPrice: number | null;
  hasDiscount: boolean;
  inStock: boolean;
};

export type CategoryDTO = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  productCount?: number;
};

export type SettingsDTO = {
  id: number;
  shopName: string;
  tagline: string;
  description: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  instagram: string;
  facebook: string;
  youtube: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  aboutTitle: string;
  aboutText: string;
  aboutImage: string;
  promoTitle: string;
  promoText: string;
  promoActive: boolean;
  announcement: string;
  footerText: string;
  logoUrl: string;
};

export type BannerDTO = {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  isActive: boolean;
  sortOrder: number;
};

export type CartLine = {
  productId: string;
  variantId: string;
  productName: string;
  slug: string;
  imageUrl: string;
  weightLabel: string;
  unitPrice: number;
  originalPrice: number | null;
  quantity: number;
  maxQuantity: number;
  categoryName?: string;
};

export type OrderItemDTO = {
  id: string;
  productId: string | null;
  productName: string;
  weightLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type OrderDTO = {
  id: string;
  orderNumber: string;
  publicToken?: string;
  customerId: string | null;
  customerName: string;
  mobile: string;
  email: string;
  address: string;
  notes: string;
  subtotal: number;
  discount: number;
  total: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  stockDeducted: boolean;
  whatsappMessage: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItemDTO[];
  customer?: { id: string; name: string; email: string; mobile: string } | null;
};
