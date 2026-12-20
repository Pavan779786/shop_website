import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { clearCustomerSession } from "@/lib/auth";

export async function POST() {
  try {
    await clearCustomerSession();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
