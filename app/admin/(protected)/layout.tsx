import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const rows = await db.select({ name: adminUsers.name }).from(adminUsers).where(eq(adminUsers.id, session.id)).limit(1);
  if (!rows[0]) redirect("/admin/login");

  return <AdminShell adminName={rows[0].name}>{children}</AdminShell>;
}
