import { NextResponse } from "next/server";
import { apiError, readJson, requireCustomer } from "@/lib/api";
import { getServerCart, replaceServerCart } from "@/lib/cart";
import { cartInputSchema } from "@/lib/validation";

export async function GET() {
  try {
    const session = await requireCustomer();
    return NextResponse.json({ items: await getServerCart(session.id) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireCustomer();
    const input = cartInputSchema.parse(await readJson(request));
    const items = await replaceServerCart(session.id, input.items);
    return NextResponse.json({ items });
  } catch (error) {
    return apiError(error);
  }
}
