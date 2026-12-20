import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { ApiError, apiError, readJson, requireCustomer } from "@/lib/api";
import { getCustomerSession } from "@/lib/auth";
import { findCustomerById, toCustomerDTO } from "@/lib/customers";
import { profileSchema } from "@/lib/validation";

export async function GET() {
  try {
    const session = await getCustomerSession();
    if (!session) return NextResponse.json({ customer: null });
    const customer = await findCustomerById(session.id);
    if (!customer) return NextResponse.json({ customer: null });
    return NextResponse.json({ customer: { ...toCustomerDTO(customer), createdAt: customer.createdAt.toISOString() } });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireCustomer();
    const input = profileSchema.parse(await readJson(request));
    const existing = await findCustomerById(session.id);
    if (!existing) throw new ApiError(401, "Your session is no longer valid. Please sign in again.");
    const updated = await db
      .update(customers)
      .set({
        name: input.name,
        email: input.email,
        mobile: input.mobile,
        address: input.address ?? "",
        city: input.city ?? "",
        state: input.state ?? "",
        pincode: input.pincode ?? "",
        updatedAt: new Date(),
      })
      .where(eq(customers.id, session.id))
      .returning();
    return NextResponse.json({ customer: toCustomerDTO(updated[0]) });
  } catch (error) {
    return apiError(error);
  }
}
