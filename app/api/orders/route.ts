import { NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { getCustomerSession } from "@/lib/auth";
import { createOrder, getOrdersForCustomer } from "@/lib/orders";
import { orderInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const session = await getCustomerSession();
    const input = orderInputSchema.parse(await readJson(request));
    const result = await createOrder(input, session?.id ?? null);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}

export async function GET() {
  try {
    const session = await getCustomerSession();
    if (!session) return NextResponse.json({ orders: [] });
    return NextResponse.json({ orders: await getOrdersForCustomer(session.id) });
  } catch (error) {
    return apiError(error);
  }
}
