import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { ApiError, apiError, readJson, requireAdmin } from "@/lib/api";
import { adminAccountSchema } from "@/lib/validation";

export async function GET() {
  try {
    const session = await requireAdmin();
    const rows = await db.select({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email, username: adminUsers.username }).from(adminUsers).where(eq(adminUsers.id, session.id)).limit(1);
    if (!rows[0]) throw new ApiError(404, "Admin not found.");
    return NextResponse.json({ admin: rows[0] });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireAdmin();
    const input = adminAccountSchema.parse(await readJson(request));
    const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, session.id)).limit(1);
    const admin = rows[0];
    if (!admin) throw new ApiError(404, "Admin not found.");
    const ok = await bcrypt.compare(input.currentPassword, admin.passwordHash);
    if (!ok) throw new ApiError(400, "Current password is incorrect.");

    const updates: { username?: string; passwordHash?: string; updatedAt: Date } = { updatedAt: new Date() };
    if (input.newUsername.trim()) {
      updates.username = input.newUsername.trim().toLowerCase();
    }
    if (input.newPassword.trim()) {
      updates.passwordHash = await bcrypt.hash(input.newPassword, 12);
    }

    const updated = await db.update(adminUsers).set(updates).where(eq(adminUsers.id, session.id)).returning({
      id: adminUsers.id,
      name: adminUsers.name,
      email: adminUsers.email,
      username: adminUsers.username,
    });

    return NextResponse.json({ admin: updated[0], message: "Admin account updated." });
  } catch (error) {
    return apiError(error);
  }
}