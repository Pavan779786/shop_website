import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, client } from "./index";
import { adminUsers } from "./schema";

/**
 * Sets the admin login from ADMIN_EMAIL, ADMIN_USERNAME, ADMIN_PASSWORD and ADMIN_NAME.
 * Updates the first admin row when one exists; inserts a row when the table is empty.
 * Run locally with TURSO_DATABASE_URL and TURSO_AUTH_TOKEN set to target the production database.
 */
async function resetAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !username || !password) {
    throw new Error("Set ADMIN_EMAIL, ADMIN_USERNAME and ADMIN_PASSWORD before running this script.");
  }
  if (password.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters.");

  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  const name = process.env.ADMIN_NAME?.trim() || "Shop Owner";

  const existing = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
  const admin = existing[0];
  if (admin) {
    await db
      .update(adminUsers)
      .set({ name, email, username, passwordHash, updatedAt: now })
      .where(eq(adminUsers.id, admin.id));
    console.log(`Admin login updated. Username: ${username}`);
  } else {
    await db.insert(adminUsers).values({
      id: crypto.randomUUID(),
      name,
      email,
      username,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    });
    console.log(`Admin login created. Username: ${username}`);
  }
}

resetAdmin()
  .catch((error) => {
    console.error("Admin reset failed:", error);
    process.exitCode = 1;
  })
  .finally(() => {
    client.close();
  });
