import "dotenv/config";
import bcrypt from "bcryptjs";
import { count, eq } from "drizzle-orm";
import { client, db } from "./index";
import {
  adminUsers,
  banners,
  categories,
  productVariants,
  products,
  shopSettings,
} from "./schema";
import { DEFAULT_SETTINGS } from "../lib/settings";

type DemoVariant = [label: string, grams: number, priceRupees: number, saleRupees?: number];
type DemoProduct = {
  id: string;
  name: string;
  slug: string;
  category: string;
  imageUrl: string;
  description: string;
  stock: number;
  featured?: boolean;
  variants: DemoVariant[];
};

const CATEGORY_SEED = [
  {
    id: "cat-dry-fruits",
    name: "Dry Fruits",
    slug: "dry-fruits",
    description: "Almonds, cashews, pistachios, walnuts, raisins, dates, figs and apricots.",
    imageUrl: "/images/hero-dryfruits.jpg",
    sortOrder: 1,
  },
  {
    id: "cat-nuts-seeds",
    name: "Nuts and Seeds",
    slug: "nuts-and-seeds",
    description: "Pumpkin seeds, sunflower seeds, chia seeds and other wholesome seeds.",
    imageUrl: "/images/seeds-mix.jpg",
    sortOrder: 2,
  },
  {
    id: "cat-whole-spices",
    name: "Whole Spices",
    slug: "whole-spices",
    description: "Cardamom, cloves, cinnamon, black pepper, cumin, mustard seeds and star anise.",
    imageUrl: "/images/whole-spices.jpg",
    sortOrder: 3,
  },
  {
    id: "cat-spice-powders",
    name: "Spice Powders",
    slug: "spice-powders",
    description: "Turmeric, red chilli, coriander, garam masala and other freshly ground spices.",
    imageUrl: "/images/spice-powders.jpg",
    sortOrder: 4,
  },
];

/**
 * DEMO ONLY. These prices are examples for local evaluation. They are inserted only when
 * SEED_DEMO=true. The shop owner must review, edit or delete them in the Admin Portal.
 */
const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "prod-almonds",
    name: "Premium Almonds",
    slug: "premium-almonds",
    category: "cat-dry-fruits",
    imageUrl: "/images/almonds.jpg",
    description:
      "Crunchy, hand-picked almonds with a rich nutty aroma. A daily source of protein, fibre and vitamin E. Carefully cleaned and packed for freshness.",
    stock: 24,
    featured: true,
    variants: [
      ["100g", 100, 90],
      ["250g", 250, 220],
      ["500g", 500, 430],
      ["1kg", 1000, 850, 799],
    ],
  },
  {
    id: "prod-cashews",
    name: "Premium Cashews",
    slug: "premium-cashews",
    category: "cat-dry-fruits",
    imageUrl: "/images/cashews.jpg",
    description:
      "Plump, creamy whole cashews selected for their buttery taste. Perfect for snacking, sweets and festive cooking.",
    stock: 16,
    featured: true,
    variants: [
      ["100g", 100, 110],
      ["250g", 250, 260],
      ["500g", 500, 499, 449],
      ["1kg", 1000, 950],
    ],
  },
  {
    id: "prod-pistachios",
    name: "Green Pistachios",
    slug: "green-pistachios",
    category: "cat-dry-fruits",
    imageUrl: "/images/pistachios.jpg",
    description:
      "Lightly salted, roasted pistachios in their shells with a bright green kernel and a satisfying crunch.",
    stock: 6,
    featured: true,
    variants: [
      ["100g", 100, 150],
      ["250g", 250, 350],
      ["500g", 500, 680],
      ["1kg", 1000, 1300],
    ],
  },
  {
    id: "prod-walnuts",
    name: "Kashmiri Walnuts",
    slug: "kashmiri-walnuts",
    category: "cat-dry-fruits",
    imageUrl: "/images/walnuts.jpg",
    description:
      "Light-coloured walnut halves with a delicate, earthy flavour. A wholesome topping for salads, desserts and breakfast bowls.",
    stock: 12,
    featured: true,
    variants: [
      ["100g", 100, 140],
      ["250g", 250, 330],
      ["500g", 500, 620],
      ["1kg", 1000, 1200],
    ],
  },
  {
    id: "prod-dates",
    name: "Royal Medjool Dates",
    slug: "royal-medjool-dates",
    category: "cat-dry-fruits",
    imageUrl: "/images/dates-figs.jpg",
    description:
      "Large, soft and naturally sweet dates. A refined energy-rich treat for every day and for festive gifting.",
    stock: 20,
    variants: [
      ["250g", 250, 180],
      ["500g", 500, 340],
      ["1kg", 1000, 650],
    ],
  },
  {
    id: "prod-figs",
    name: "Soft Dried Figs",
    slug: "soft-dried-figs",
    category: "cat-dry-fruits",
    imageUrl: "/images/dates-figs.jpg",
    description:
      "Tender, honey-sweet dried figs with a gentle chew. Naturally rich in fibre and perfect as a healthy snack.",
    stock: 8,
    variants: [
      ["250g", 250, 240],
      ["500g", 500, 450],
      ["1kg", 1000, 860],
    ],
  },
  {
    id: "prod-raisins",
    name: "Golden Raisins",
    slug: "golden-raisins",
    category: "cat-dry-fruits",
    imageUrl: "/images/raisins-apricots.jpg",
    description:
      "Seedless golden raisins, plump and juicy with a mellow sweetness. Ideal for baking, desserts and everyday snacking.",
    stock: 30,
    variants: [
      ["250g", 250, 60],
      ["500g", 500, 110],
      ["1kg", 1000, 200],
    ],
  },
  {
    id: "prod-apricots",
    name: "Turkish Apricots",
    slug: "turkish-apricots",
    category: "cat-dry-fruits",
    imageUrl: "/images/raisins-apricots.jpg",
    description:
      "Soft, tangy-sweet dried apricots with a vibrant golden-orange colour. A delicious source of fibre.",
    stock: 4,
    variants: [
      ["250g", 250, 160],
      ["500g", 500, 300],
      ["1kg", 1000, 560],
    ],
  },
  {
    id: "prod-pumpkin-seeds",
    name: "Pumpkin Seeds",
    slug: "pumpkin-seeds",
    category: "cat-nuts-seeds",
    imageUrl: "/images/seeds-mix.jpg",
    description:
      "Premium green pumpkin seeds, crunchy and rich in protein, zinc and magnesium. Great for salads, smoothies and snacking.",
    stock: 18,
    variants: [
      ["100g", 100, 90],
      ["250g", 250, 200],
      ["500g", 500, 380],
    ],
  },
  {
    id: "prod-sunflower-seeds",
    name: "Sunflower Seeds",
    slug: "sunflower-seeds",
    category: "cat-nuts-seeds",
    imageUrl: "/images/seeds-mix.jpg",
    description:
      "Lightly toasted sunflower kernels with a mild, nutty flavour. A versatile topping for salads and homemade granola.",
    stock: 22,
    variants: [
      ["100g", 100, 50],
      ["250g", 250, 110],
      ["500g", 500, 200],
    ],
  },
  {
    id: "prod-chia-seeds",
    name: "Chia Seeds",
    slug: "chia-seeds",
    category: "cat-nuts-seeds",
    imageUrl: "/images/seeds-mix.jpg",
    description:
      "Clean, high-quality chia seeds that absorb water beautifully. Add them to puddings, juices and breakfast bowls.",
    stock: 15,
    featured: true,
    variants: [
      ["100g", 100, 80],
      ["250g", 250, 180],
      ["500g", 500, 340],
      ["1kg", 1000, 649, 599],
    ],
  },
  {
    id: "prod-cardamom",
    name: "Green Cardamom",
    slug: "green-cardamom",
    category: "cat-whole-spices",
    imageUrl: "/images/whole-spices.jpg",
    description:
      "Plump green cardamom pods with an intense, sweet-spicy aroma. Essential for chai, biryani and Indian sweets.",
    stock: 9,
    featured: true,
    variants: [
      ["50g", 50, 220],
      ["100g", 100, 420],
      ["250g", 250, 1000],
    ],
  },
  {
    id: "prod-cloves",
    name: "Cloves",
    slug: "cloves",
    category: "cat-whole-spices",
    imageUrl: "/images/whole-spices.jpg",
    description:
      "Hand-selected cloves with a warm, pungent fragrance and a hint of sweetness. A pantry staple for curries and spice blends.",
    stock: 14,
    variants: [
      ["50g", 50, 90],
      ["100g", 100, 170],
      ["250g", 250, 400],
    ],
  },
  {
    id: "prod-cinnamon",
    name: "Cinnamon Sticks",
    slug: "cinnamon-sticks",
    category: "cat-whole-spices",
    imageUrl: "/images/whole-spices.jpg",
    description:
      "Fragrant cinnamon bark quills with a gentle, sweet warmth. Perfect for tea, porridge, curries and baked treats.",
    stock: 17,
    variants: [
      ["100g", 100, 70],
      ["250g", 250, 160],
      ["500g", 500, 300],
    ],
  },
  {
    id: "prod-black-pepper",
    name: "Black Pepper",
    slug: "black-pepper",
    category: "cat-whole-spices",
    imageUrl: "/images/whole-spices.jpg",
    description:
      "Bold, aromatic whole peppercorns with a sharp, lingering heat. Grind fresh over eggs, soups, salads and curries.",
    stock: 13,
    variants: [
      ["100g", 100, 100],
      ["250g", 250, 230],
      ["500g", 500, 440],
    ],
  },
  {
    id: "prod-star-anise",
    name: "Star Anise",
    slug: "star-anise",
    category: "cat-whole-spices",
    imageUrl: "/images/whole-spices.jpg",
    description:
      "Whole star anise with a deep liquorice aroma. Adds a rich flavour to biryani, meat dishes and spiced tea.",
    stock: 10,
    variants: [
      ["50g", 50, 80],
      ["100g", 100, 150],
      ["250g", 250, 350],
    ],
  },
  {
    id: "prod-turmeric",
    name: "Turmeric Powder",
    slug: "turmeric-powder",
    category: "cat-spice-powders",
    imageUrl: "/images/spice-powders.jpg",
    description:
      "Bright golden turmeric powder with an earthy aroma and high curcumin colour. Ground fresh for authentic flavour.",
    stock: 28,
    featured: true,
    variants: [
      ["100g", 100, 40],
      ["250g", 250, 90],
      ["500g", 500, 170],
      ["1kg", 1000, 320],
    ],
  },
  {
    id: "prod-red-chilli",
    name: "Red Chilli Powder",
    slug: "red-chilli-powder",
    category: "cat-spice-powders",
    imageUrl: "/images/spice-powders.jpg",
    description:
      "Vibrant red chilli powder with a balanced heat and rich colour. Ideal for curries, pickles and marinades.",
    stock: 20,
    variants: [
      ["100g", 100, 50],
      ["250g", 250, 120],
      ["500g", 500, 220],
      ["1kg", 1000, 420],
    ],
  },
  {
    id: "prod-coriander",
    name: "Coriander Powder",
    slug: "coriander-powder",
    category: "cat-spice-powders",
    imageUrl: "/images/spice-powders.jpg",
    description:
      "Freshly ground coriander seeds with a citrusy, warm aroma. The foundation of everyday Indian cooking.",
    stock: 3,
    variants: [
      ["100g", 100, 35],
      ["250g", 250, 80],
      ["500g", 500, 150],
    ],
  },
  {
    id: "prod-garam-masala",
    name: "Garam Masala",
    slug: "garam-masala",
    category: "cat-spice-powders",
    imageUrl: "/images/spice-powders.jpg",
    description:
      "A fragrant house-style blend of roasted whole spices, ground to a fine powder. Adds royal depth to dals, sabzis and biryanis.",
    stock: 16,
    featured: true,
    variants: [
      ["100g", 100, 70],
      ["250g", 250, 160],
      ["500g", 500, 300],
    ],
  },
];

async function seedAdmin() {
  const existing = await db.select({ count: count() }).from(adminUsers);
  if ((existing[0]?.count ?? 0) > 0) {
    console.log("Admin account already exists. Skipping admin creation.");
    return;
  }
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !username || !password) {
    throw new Error(
      "No admin account exists. Set ADMIN_EMAIL, ADMIN_USERNAME and ADMIN_PASSWORD before running setup.",
    );
  }
  if (password.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  await db.insert(adminUsers).values({
    id: crypto.randomUUID(),
    name: process.env.ADMIN_NAME?.trim() || "Shop Owner",
    email,
    username,
    passwordHash,
    createdAt: now,
    updatedAt: now,
  });
  console.log(`Admin account created for ${email}.`);
}

async function seed() {
  const demo = process.env.SEED_DEMO === "true";

  for (const category of CATEGORY_SEED) {
    await db
      .insert(categories)
      .values({ ...category, isActive: true, createdAt: new Date(), updatedAt: new Date() })
      .onConflictDoNothing({ target: categories.slug });
  }

  await db
    .insert(shopSettings)
    .values({
      id: 1,
      ...DEFAULT_SETTINGS,
      ...(demo
        ? {
            promoActive: true,
            promoTitle: "The Royal Festive Collection",
            promoText:
              "Celebrate every moment with hand-picked favourites. Save on selected packs of almonds, cashews, chia seeds and more.",
          }
        : {}),
    })
    .onConflictDoNothing({ target: shopSettings.id });

  if (demo) {
    const existingProducts = await db.select({ count: count() }).from(products);
    if ((existingProducts[0]?.count ?? 0) === 0) {
      const now = new Date();
      for (const item of DEMO_PRODUCTS) {
        await db.insert(products).values({
          id: item.id,
          name: item.name,
          slug: item.slug,
          description: item.description,
          categoryId: item.category,
          imageUrl: item.imageUrl,
          stockQuantity: item.stock,
          lowStockThreshold: 5,
          isActive: true,
          isFeatured: Boolean(item.featured),
          createdAt: now,
          updatedAt: now,
        });
        await db.insert(productVariants).values(
          item.variants.map(([label, grams, priceRupees, saleRupees]) => ({
            id: `${item.id}-${grams}g`,
            productId: item.id,
            weightLabel: label,
            weightGrams: grams,
            price: Math.round(priceRupees * 100),
            salePrice: saleRupees ? Math.round(saleRupees * 100) : null,
            createdAt: now,
            updatedAt: now,
          })),
        );
      }
      console.log(`Inserted ${DEMO_PRODUCTS.length} DEMO products. Review them in the Admin Portal.`);
    } else {
      console.log("Products already exist. Skipping demo products.");
    }

    const existingBanners = await db.select({ count: count() }).from(banners);
    if ((existingBanners[0]?.count ?? 0) === 0) {
      await db.insert(banners).values({
        id: "banner-demo-gift",
        title: "The Art of Gifting, Perfected",
        subtitle: "Elegant packs of premium dry fruits and spices for festivals, weddings and corporate gifts.",
        imageUrl: "/images/hero-dryfruits.jpg",
        linkUrl: "/shop",
        isActive: true,
        sortOrder: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  }

  await seedAdmin();

  const settingsRow = await db.select({ shopName: shopSettings.shopName }).from(shopSettings).where(eq(shopSettings.id, 1)).limit(1);
  console.log(`Shop ready: ${settingsRow[0]?.shopName ?? DEFAULT_SETTINGS.shopName}`);
  if (demo) console.log("DEMO MODE: sample products and sample prices are loaded.");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => {
    client.close();
  });
