# Yashwanth Dry Fruits and Spices

A complete Royal Luxury Gold e-commerce website for **Yashwanth Dry Fruits and Spices**, Tadipatri, with a customer storefront and a full admin portal.

- **Storefront:** `/`
- **Admin portal:** `/admin` (sign in at `/admin/login`)

---

## What is included

### Customer storefront
- Cinematic homepage with a gold particle hero, animated logo, 3D showcase, categories, featured products, offers, best sellers, banners, store map and WhatsApp contact.
- Shop page with search, category filter, price and availability filters, and sorting.
- Product pages with dynamic pack sizes (for example 100g, 250g, 500g, 1kg), each with its own price and optional offer price.
- Cart (guest cart in the browser, synced to the account after sign-in), checkout, and order confirmation.
- Customer registration, sign-in, profile and address editing, order history and order status tracking.
- **Cash on Delivery** and **Pay at Store** only. No online payment gateway is connected.
- **WhatsApp order flow:** the order is saved to the database first. A formatted message is prepared and WhatsApp opens for the customer to review and press send. Messages are never sent automatically, and payment is never shown as paid until the shop verifies it.

### Admin portal
Sign in at `/admin/login` to manage the shop without editing code:
- **Dashboard:** sales value, orders, new orders, customers, low-stock alerts, a 7-day sales chart, top sellers and recent orders.
- **Orders:** search and filter, view details, update order status and payment status, confirm orders in one click, message the customer on WhatsApp, print an invoice, and export orders as CSV.
- **Products:** add, edit, hide/show, feature/unfeature and delete products; upload images; add or remove any number of pack sizes; set regular and offer prices; control stock and low-stock alerts.
- **Categories:** add, edit, hide/show and delete categories.
- **Inventory:** view stock for every product, set exact stock or add/remove units, and see a full stock history.
- **Customers:** list registered customers with order count, total spending, last order and WhatsApp contact.
- **Settings & Banners:** edit the shop name, tagline, address, phone, WhatsApp number, opening hours, homepage hero, about section, promotion panel, announcement bar, social links, logo, and homepage banners.

A new-order counter and alert appear in the admin header while the portal is open (checked every 15 seconds).

---

## Tech stack

- Next.js 15 (App Router) and React 19
- TypeScript and Tailwind CSS
- Drizzle ORM with libSQL
- SQLite file for local development, Turso for production
- Netlify Blobs for uploaded images in production, local `data/uploads` folder locally
- Secure HttpOnly cookie sessions with `jose` (separate customer and admin cookies)
- `bcryptjs` password hashing, `zod` validation, `sharp` image processing

---

## Local setup

Requirements: Node.js 22 (or 20.9+) and npm.

```bash
npm install
cp .env.example .env
# Edit .env and set SESSION_SECRET, ADMIN_EMAIL, ADMIN_USERNAME, ADMIN_PASSWORD
npm run setup     # creates database tables and seeds categories, settings and the admin account
npm run dev       # http://127.0.0.1:3000
```

`npm run setup` runs database migrations and the seed script. The seed script:
- creates the admin account only when no admin exists (from `ADMIN_EMAIL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_NAME`);
- creates categories and default shop settings;
- loads **sample products with sample prices only when `SEED_DEMO=true`**.

### Demo data warning

The sample products and their prices are examples for local evaluation. They are **not approved real shop prices**. With `SEED_DEMO=true`, 20 demo products, 1 banner and a promotion panel are loaded. Review, edit or delete them in the Admin Portal before going live. In production, set `SEED_DEMO=false`.

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `SESSION_SECRET` | Yes | Long random secret used to sign customer and admin session cookies. Use a different value in production. |
| `ADMIN_NAME` | Yes (first setup) | Display name for the first admin account. |
| `ADMIN_EMAIL` | Yes (first setup) | Login email for the first admin account. |
| `ADMIN_USERNAME` | Yes (first setup) | Login username for the first admin account. |
| `ADMIN_PASSWORD` | Yes (first setup) | Password for the first admin account (minimum 8 characters). |
| `DATABASE_URL` | Local only | SQLite file URL, default `file:./data/local.db`. |
| `TURSO_DATABASE_URL` | Production | Turso database URL (`libsql://...`). Takes priority over `DATABASE_URL`. |
| `TURSO_AUTH_TOKEN` | Production | Turso database access token. |
| `SEED_DEMO` | No | `true` loads demo products, banner and promotion. Keep `false` in production. |
| `UPLOAD_DIR` | No | Local image upload folder, default `./data/uploads`. |
| `NEXT_PUBLIC_SITE_URL` | No | Public site URL used for metadata. |

Uploaded images use Netlify Blobs automatically on Netlify. No extra configuration is needed.

The local admin login is created from the values in your `.env` file. Change the password before production use by setting a new value before the first deploy (the admin is created only once).

---

## Business rules built into the code

- **Server-side pricing:** order totals are always calculated on the server from database prices. Prices sent by the browser are ignored.
- **Stock:** stock is reduced only when an order reaches `CONFIRMED` (or a later fulfilment stage: `PREPARING`, `READY_FOR_PICKUP`, `OUT_FOR_DELIVERY`, `DELIVERED`). Cancelling the order, or moving it back to `NEW`, restores stock once. Every change is written to `inventory_logs`.
- **Payments:** every order starts with payment status `PENDING`. The admin must manually change it to `PAID` after verifying payment.
- **Access control:** `/admin/*` and `/account/*` are protected in middleware, and every admin API route checks the admin session on the server. Customers cannot call admin APIs.
- **Money:** stored as whole paise to avoid rounding errors and displayed in Indian Rupees.
- **Passwords:** hashed with bcrypt. Customer and admin sessions use separate HttpOnly cookies.

Order statuses: `NEW`, `CONFIRMED`, `PREPARING`, `READY_FOR_PICKUP`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server on `127.0.0.1`. |
| `npm run build` | Create the production build. |
| `npm run start` | Start the production build locally. |
| `npm run setup` | Apply database migrations and seed the database. |
| `npm run db:migrate` | Apply pending migrations from `drizzle/`. |
| `npm run db:seed` | Seed categories, settings, admin and optional demo data. |
| `npm run db:deploy` | Migrate and seed; used by the Netlify build. |
| `npm run db:generate` | Generate a new migration after editing `db/schema.ts`. |

---

## Deployment: GitHub first, then Netlify

The project is ready to push to GitHub and connect to Netlify. No Netlify CLI is required.

### 1. Create the production database (Turso)
1. Create a free account at <https://turso.tech> and a database (for example `yashwanth-shop`).
2. Copy the database URL (`libsql://...`) and create a database token.

### 2. Push the code to GitHub
Create an empty repository on GitHub, then run from the project folder:

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

(If the branch is not `main`, run `git branch -M main` first.)

### 3. Create the Netlify site
1. In Netlify, choose **Add new site → Import an existing project** and select the GitHub repository.
2. Netlify reads `netlify.toml` automatically:
   - Build command: `npm run db:deploy && npm run build`
   - Publish directory: `.next`
   - Node version: 22
   - Next.js plugin: `@netlify/plugin-nextjs`
3. Add these environment variables in **Site configuration → Environment variables** before the first deploy:

| Variable | Value |
| --- | --- |
| `TURSO_DATABASE_URL` | Your Turso database URL |
| `TURSO_AUTH_TOKEN` | Your Turso token |
| `SESSION_SECRET` | A new long random secret (for example `openssl rand -hex 48`) |
| `ADMIN_NAME` | Shop owner name |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_USERNAME` | Admin username |
| `ADMIN_PASSWORD` | Strong admin password (at least 8 characters) |
| `SEED_DEMO` | `false` |
| `NEXT_PUBLIC_SITE_URL` | Your Netlify URL, for example `https://your-site.netlify.app` |

4. Deploy the site. The first build applies migrations to Turso, creates the admin account, categories and settings.
5. Open `https://your-site.netlify.app/admin/login` and sign in with the admin username and password you set.
6. Add your real categories, products, pack sizes, prices, stock and images in the Admin Portal.

### Notes for production
- Do not commit `.env`. It is ignored by Git. The local SQLite database and local uploads are also ignored.
- Netlify Functions do not keep local files, so production must use Turso and Netlify Blobs (Blobs are automatic on Netlify).
- With `SEED_DEMO=false`, no demo products are loaded. Add real products in the Admin Portal.
- After changing environment variables, trigger a new deploy.
- If the admin password is lost later, update the password hash in the database or create a new admin row with a new bcrypt hash.

### Optional: Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify link          # link this folder to your Netlify site
netlify deploy --build --prod
```
This step is optional. The GitHub import method above works without the CLI.

---

## Project structure

```
app/
  (store)/            Storefront pages (home, shop, product, cart, checkout, order success, login, register, account, about, contact)
  admin/login/        Admin sign-in page
  admin/(protected)/  Admin portal pages (dashboard, orders, products, categories, inventory, customers, settings)
  api/                REST API routes for customers and admin
components/
  site/               Storefront components
  admin/              Admin portal components
  Logo.tsx            Animated gold emblem and logo lockup
db/
  schema.ts           Drizzle tables and relations
  index.ts            Database client (Turso or local SQLite)
  migrate.ts          Migration runner
  seed.ts             Seed script (admin, settings, categories, optional demo data)
drizzle/              SQL migrations
lib/                  Pricing, orders, auth, validation, storage and formatting helpers
public/               Brand SVGs and product images
middleware.ts         Route protection for /admin and /account
netlify.toml          Netlify build, plugin and headers configuration
```

---

## Contact details used in the shop

- **Shop:** Yashwanth Dry Fruits and Spices
- **Tagline:** Nature's Goodness, Freshness in Every Bite!
- **Address:** 3/160-7, Kadapa Road, Govt School Street, Tadipatri, Tadipatri (M), Anantapur (D), Andhra Pradesh.
- **WhatsApp:** +91 95050 17797

These can be changed at any time in **Admin → Settings & Banners**.
