import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getAdminSession, getCustomerSession, type Session } from "@/lib/auth";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function requireAdmin(): Promise<Session> {
  const session = await getAdminSession();
  if (!session) throw new ApiError(401, "Admin sign-in is required.");
  return session;
}

export async function requireCustomer(): Promise<Session> {
  const session = await getCustomerSession();
  if (!session) throw new ApiError(401, "Please sign in to continue.");
  return session;
}

function errorText(error: unknown): string {
  const e = error as { message?: string; cause?: { message?: string } } | null;
  return `${e?.message ?? ""} ${e?.cause?.message ?? ""}`;
}

export function apiError(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    const first = error.errors[0];
    const field = first?.path?.length ? `${first.path.join(".")}: ` : "";
    return NextResponse.json({ error: `${field}${first?.message ?? "Invalid input."}` }, { status: 400 });
  }
  const text = errorText(error);
  if (text.includes("UNIQUE constraint failed")) {
    const column = text.split("UNIQUE constraint failed:")[1]?.trim().split(/[\s,]/)[0] ?? "value";
    const label = column.split(".").pop()?.replace(/_/g, " ") ?? "value";
    return NextResponse.json({ error: `This ${label} is already in use.` }, { status: 409 });
  }
  if (text.includes("FOREIGN KEY constraint failed")) {
    return NextResponse.json({ error: "This record is still linked to other records." }, { status: 409 });
  }
  if (text.includes("SQLITE_BUSY") || text.includes("database is locked")) {
    return NextResponse.json({ error: "The server is busy. Please try again." }, { status: 503 });
  }
  console.error("[api] unexpected error", error);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "Invalid JSON body.");
  }
}
