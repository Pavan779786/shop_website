import { z } from "zod";
import { ORDER_STATUS_VALUES, PAYMENT_STATUSES } from "@/lib/format";

const mobileSchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") return value;
    let digits = value.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    return digits;
  },
  z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
);

const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address.").max(160);

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(100, "Password is too long.")
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Password must include at least one letter and one number.");

const optionalText = (max: number) => z.string().trim().max(max).optional();

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Enter a full link starting with http:// or https://");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is too short.").max(80),
  email: emailSchema,
  mobile: mobileSchema,
  password: passwordSchema,
  address: optionalText(300),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your email or mobile number.").max(160),
  password: z.string().min(1, "Enter your password.").max(100),
});

export const adminLoginSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your username or email.").max(160),
  password: z.string().min(1, "Enter your password.").max(100),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name is too short.").max(80),
  email: emailSchema,
  mobile: mobileSchema,
  address: optionalText(300),
  city: optionalText(80),
  state: optionalText(80),
  pincode: z
    .string()
    .trim()
    .max(10)
    .refine((v) => v === "" || /^\d{6}$/.test(v), "Pincode must be 6 digits."),
});

const weightLabelSchema = z
  .string()
  .trim()
  .min(1, "Weight label is required.")
  .max(20, "Weight label is too long.")
  .refine((v) => /^[a-zA-Z0-9.\s]+$/.test(v), "Use letters and numbers only in the weight label.");

export const variantInputSchema = z
  .object({
    weightLabel: weightLabelSchema,
    weightGrams: z.coerce.number().int().min(1, "Weight must be greater than zero.").max(100000),
    price: z.coerce.number().int().min(100, "Price must be at least ₹1.").max(100000000),
    salePrice: z
      .union([z.coerce.number().int().min(1).max(100000000), z.null()])
      .optional()
      .transform((v) => v ?? null),
  })
  .superRefine((value, ctx) => {
    if (value.salePrice !== null && value.salePrice >= value.price) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["salePrice"],
        message: "Discount price must be lower than the regular price.",
      });
    }
  });

export const productInputSchema = z
  .object({
    name: z.string().trim().min(2, "Product name is too short.").max(120),
    slug: z
      .string()
      .trim()
      .max(90)
      .refine((v) => v === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v), "Slug can use lowercase letters, numbers and hyphens.")
      .optional()
      .default(""),
    description: z.string().trim().min(10, "Description must be at least 10 characters.").max(4000),
    categoryId: z.string().trim().min(1, "Choose a category."),
    imageUrl: z.string().trim().min(1, "Upload or add a product image.").max(400),
    stockQuantity: z.coerce.number().int().min(0, "Stock cannot be negative.").max(1000000),
    lowStockThreshold: z.coerce.number().int().min(0).max(100000).optional().default(5),
    isActive: z.boolean().optional().default(true),
    isFeatured: z.boolean().optional().default(false),
    variants: z.array(variantInputSchema).min(1, "Add at least one weight option.").max(20),
  })
  .superRefine((value, ctx) => {
    const seen = new Set<string>();
    value.variants.forEach((variant, index) => {
      const key = variant.weightLabel.toLowerCase();
      if (seen.has(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["variants", index, "weightLabel"],
          message: "Each weight label must be unique.",
        });
      }
      seen.add(key);
    });
  });

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Category name is too short.").max(80),
  slug: z
    .string()
    .trim()
    .max(90)
    .refine((v) => v === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v), "Slug can use lowercase letters, numbers and hyphens.")
    .optional()
    .default(""),
  description: z.string().trim().max(600).optional().default(""),
  imageUrl: z.string().trim().max(400).optional().default(""),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
});

export const settingsSchema = z.object({
  shopName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(180),
  description: z.string().trim().min(10).max(2000),
  address: z.string().trim().min(10).max(500),
  phone: z.string().trim().min(5).max(40),
  whatsapp: z.preprocess(
    (value) => (typeof value === "string" ? value.replace(/\D/g, "") : value),
    z
      .string()
      .regex(/^\d{10,15}$/, "WhatsApp number must have 10 to 15 digits, including country code.")
      .transform((v) => (v.length === 10 ? `91${v}` : v)),
  ),
  email: z.union([z.literal(""), emailSchema]).optional().default(""),
  openingHours: z.string().trim().min(2).max(200),
  instagram: optionalUrl.optional().default(""),
  facebook: optionalUrl.optional().default(""),
  youtube: optionalUrl.optional().default(""),
  heroBadge: z.string().trim().max(120).optional().default(""),
  heroTitle: z.string().trim().min(2).max(180),
  heroSubtitle: z.string().trim().min(2).max(500),
  heroImage: z.string().trim().min(1).max(400),
  aboutTitle: z.string().trim().min(2).max(180),
  aboutText: z.string().trim().min(10).max(4000),
  aboutImage: z.string().trim().min(1).max(400),
  promoTitle: z.string().trim().max(160).optional().default(""),
  promoText: z.string().trim().max(600).optional().default(""),
  promoActive: z.boolean().optional().default(false),
  announcement: z.string().trim().max(240).optional().default(""),
  footerText: z.string().trim().max(600).optional().default(""),
  logoUrl: z.string().trim().max(400).optional().default(""),
});

export const bannerInputSchema = z.object({
  title: z.string().trim().min(2, "Banner title is too short.").max(120),
  subtitle: z.string().trim().max(300).optional().default(""),
  imageUrl: z.string().trim().max(400).optional().default(""),
  linkUrl: z
    .string()
    .trim()
    .max(400)
    .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\/\S+$/i.test(v), "Use a site path such as /shop or a full http(s) link.")
    .optional()
    .default("/shop"),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
});

const cartLineSchema = z.object({
  productId: z.string().trim().min(1),
  variantId: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(1).max(50),
});

export const cartInputSchema = z.object({
  items: z.array(cartLineSchema).max(50),
});

export const orderInputSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name.").max(80),
  mobile: mobileSchema,
  email: z.union([z.literal(""), emailSchema]).optional().default(""),
  address: z.string().trim().min(10, "Enter a complete delivery address.").max(600),
  notes: z.string().trim().max(500).optional().default(""),
  paymentMethod: z.enum(["CASH_ON_DELIVERY", "PAY_AT_STORE"]).default("CASH_ON_DELIVERY"),
  items: z.array(cartLineSchema).min(1, "Your cart is empty.").max(50),
});

export const orderUpdateSchema = z.object({
  status: z.enum(ORDER_STATUS_VALUES),
  paymentStatus: z
    .enum(PAYMENT_STATUSES.map((p) => p.value) as [string, ...string[]])
    .optional(),
});

export const inventoryAdjustSchema = z.object({
  productId: z.string().trim().min(1),
  mode: z.enum(["SET", "ADJUST"]),
  value: z.coerce.number().int().min(-1000000).max(1000000),
  reason: z.string().trim().min(2, "Add a short reason.").max(200),
  lowStockThreshold: z.coerce.number().int().min(0).max(100000).optional(),
});

const dateOnlySchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.")
  .refine((v) => {
    const date = new Date(`${v}T00:00:00+05:30`);
    if (Number.isNaN(date.getTime())) return false;
    const roundTrip = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
    return roundTrip === v;
  }, "Choose a valid date.");

/** Amounts are sent in paise, the same unit stored in the database. */
const ledgerAmount = (message: string) => z.coerce.number().int(message).min(1, message).max(100000000000);

export const purchaseInputSchema = z.object({
  supplierName: z.string().trim().min(2, "Enter the supplier name.").max(120),
  supplierMobile: z.string().trim().max(20).optional().default(""),
  items: z.string().trim().min(2, "Enter the items you bought.").max(1000),
  totalAmount: ledgerAmount("Enter the total amount."),
  notes: z.string().trim().max(500).optional().default(""),
  purchaseDate: dateOnlySchema,
  paidNow: z.coerce.number().int().min(0, "Paid amount cannot be negative.").max(100000000000).optional().default(0),
});

export const saleInputSchema = z.object({
  buyerName: z.string().trim().min(2, "Enter the buyer name.").max(120),
  buyerMobile: z.string().trim().max(20).optional().default(""),
  items: z.string().trim().min(2, "Enter the items you sold.").max(1000),
  totalAmount: ledgerAmount("Enter the total amount."),
  notes: z.string().trim().max(500).optional().default(""),
  saleDate: dateOnlySchema,
  receivedNow: z.coerce.number().int().min(0, "Received amount cannot be negative.").max(100000000000).optional().default(0),
});

export const ledgerPaymentSchema = z.object({
  amount: ledgerAmount("Enter the amount."),
  date: dateOnlySchema,
  note: z.string().trim().max(300).optional().default(""),
});

export const adminAccountSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password.").max(100),
    newUsername: z.string().trim().max(60).optional().default(""),
    newPassword: z.string().max(100).optional().default(""),
    confirmPassword: z.string().max(100).optional().default(""),
  })
  .superRefine((value, ctx) => {
    const hasUsername = value.newUsername.trim().length > 0;
    const hasPassword = value.newPassword.trim().length > 0;
    if (!hasUsername && !hasPassword) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["newUsername"], message: "Enter a new username or a new password." });
    }
    if (hasPassword) {
      if (value.newPassword.length < 8) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["newPassword"], message: "Password must be at least 8 characters." });
      }
      if (!/[A-Za-z]/.test(value.newPassword) || !/\d/.test(value.newPassword)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["newPassword"], message: "Password must include at least one letter and one number." });
      }
      if (value.newPassword !== value.confirmPassword) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["confirmPassword"], message: "Passwords do not match." });
      }
    }
    if (hasUsername && value.newUsername.trim().length < 3) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["newUsername"], message: "Username must be at least 3 characters." });
    }
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type BannerInput = z.infer<typeof bannerInputSchema>;
export type OrderInput = z.infer<typeof orderInputSchema>;
