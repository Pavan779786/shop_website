import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { ApiError, apiError, readJson } from "@/lib/api";
import { createCustomerSession } from "@/lib/auth";
import { toCustomerDTO } from "@/lib/customers";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const input = registerSchema.parse(await readJson(request));
    const existing = await db
      .select({ id: customers.id })
      .from(customers)
      .where(or(eq(customers.email, input.email), eq(customers.mobile, input.mobile)))
      .limit(1);
    if (existing[0]) {
      throw new ApiError(409, "An account already exists with this email or mobile number.");
    }
    const passwordHash = await bcrypt.hash(input.password, 11);
    const now = new Date();
    const inserted = await db
      .insert(customers)
      .values({
        id: crypto.randomUUID(),
        name: input.name,
        email: input.email,
        mobile: input.mobile,
        passwordHash,
        address: input.address ?? "",
        city: "",
        state: "",
        pincode: "",
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    const customer = inserted[0];
    await createCustomerSession(customer.id);
    return NextResponse.json({ customer: toCustomerDTO(customer) }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
