import { cookies } from "next/headers";
import { signToken, verifyToken } from "@/lib/tokens";

export const CUSTOMER_COOKIE = "ydf_customer";
export const ADMIN_COOKIE = "ydf_admin";

const isProd = process.env.NODE_ENV === "production";

const customerCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: isProd,
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};

const adminCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: isProd,
  path: "/",
  maxAge: 60 * 60 * 12,
};

export type Session = { id: string; role: "customer" | "admin" };

export async function getCustomerSession(): Promise<Session | null> {
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  const id = await verifyToken(token, "customer");
  return id ? { id, role: "customer" } : null;
}

export async function getAdminSession(): Promise<Session | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const id = await verifyToken(token, "admin");
  return id ? { id, role: "admin" } : null;
}

export async function createCustomerSession(customerId: string): Promise<void> {
  const token = await signToken(customerId, "customer");
  (await cookies()).set(CUSTOMER_COOKIE, token, customerCookieOptions);
}

export async function createAdminSession(adminId: string): Promise<void> {
  const token = await signToken(adminId, "admin");
  (await cookies()).set(ADMIN_COOKIE, token, adminCookieOptions);
}

export async function clearCustomerSession(): Promise<void> {
  (await cookies()).set(CUSTOMER_COOKIE, "", { ...customerCookieOptions, maxAge: 0 });
}

export async function clearAdminSession(): Promise<void> {
  (await cookies()).set(ADMIN_COOKIE, "", { ...adminCookieOptions, maxAge: 0 });
}
