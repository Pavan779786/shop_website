import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { ApiError, apiError, readJson } from "@/lib/api";
import { createAdminSession } from "@/lib/auth";
import { adminLoginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const input = adminLoginSchema.parse(await readJson(request));
    const identifier = input.identifier.toLowerCase();
    const rows = await db
      .select()
      .from(adminUsers)
      .where(or(eq(adminUsers.email, identifier), eq(adminUsers.username, identifier)))
      .limit(1);
    const admin = rows[0];
    if (!admin || !(await bcrypt.compare(input.password, admin.passwordHash))) {
      throw new ApiError(401, "Invalid username/email or password.");
    }
    await createAdminSession(admin.id);
    return NextResponse.json({ admin: { id: admin.id, name: admin.name, email: admin.email, username: admin.username } });
  } catch (error) {
    return apiError(error);
  }
}
