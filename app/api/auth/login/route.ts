import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { ApiError, apiError, readJson } from "@/lib/api";
import { createCustomerSession } from "@/lib/auth";
import { toCustomerDTO } from "@/lib/customers";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const input = loginSchema.parse(await readJson(request));
    let mobile = input.identifier.replace(/\D/g, "");
    if (mobile.length === 12 && mobile.startsWith("91")) mobile = mobile.slice(2);
    if (mobile.length === 11 && mobile.startsWith("0")) mobile = mobile.slice(1);
    const rows = await db
      .select()
      .from(customers)
      .where(or(eq(customers.email, input.identifier.toLowerCase()), eq(customers.mobile, mobile)))
      .limit(1);
    const customer = rows[0];
    if (!customer || !(await bcrypt.compare(input.password, customer.passwordHash))) {
      throw new ApiError(401, "Invalid email/mobile or password.");
    }
    await createCustomerSession(customer.id);
    return NextResponse.json({ customer: toCustomerDTO(customer) });
  } catch (error) {
    return apiError(error);
  }
}
