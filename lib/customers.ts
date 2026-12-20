import { eq } from "drizzle-orm";
import { db } from "@/db";
import { customers, type CustomerRow } from "@/db/schema";

export type CustomerDTO = {
  id: string;
  name: string;
  email: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  createdAt?: string;
};

export function toCustomerDTO(row: CustomerRow): CustomerDTO {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    mobile: row.mobile,
    address: row.address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
  };
}

export async function findCustomerById(id: string): Promise<CustomerRow | null> {
  const rows = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
  return rows[0] ?? null;
}
