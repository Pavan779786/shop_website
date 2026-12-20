import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { purchasePayments, purchases, salePayments, sales } from "@/db/schema";

export type LedgerPaymentDTO = {
  id: string;
  amount: number;
  paidAt: string;
  note: string;
};

export type PurchaseDTO = {
  id: string;
  supplierName: string;
  supplierMobile: string;
  items: string;
  totalAmount: number;
  notes: string;
  purchaseDate: string;
  paidAmount: number;
  pendingAmount: number;
  payments: LedgerPaymentDTO[];
};

export type SaleDTO = {
  id: string;
  buyerName: string;
  buyerMobile: string;
  items: string;
  totalAmount: number;
  notes: string;
  saleDate: string;
  receivedAmount: number;
  balanceAmount: number;
  payments: LedgerPaymentDTO[];
};

/** Converts a YYYY-MM-DD date to the start of that day in Indian time. */
export function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00+05:30`);
}

/** Today's date in Indian time as YYYY-MM-DD. */
export function istDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

type PaymentRow = { id: string; amount: number; at: Date; note: string };

function toPayments(rows: PaymentRow[]): LedgerPaymentDTO[] {
  return rows.map((row) => ({
    id: row.id,
    amount: row.amount,
    paidAt: row.at.toISOString(),
    note: row.note,
  }));
}

function buildPurchase(row: typeof purchases.$inferSelect, payments: LedgerPaymentDTO[]): PurchaseDTO {
  const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0);
  return {
    id: row.id,
    supplierName: row.supplierName,
    supplierMobile: row.supplierMobile,
    items: row.items,
    totalAmount: row.totalAmount,
    notes: row.notes,
    purchaseDate: row.purchaseDate.toISOString(),
    paidAmount,
    pendingAmount: Math.max(row.totalAmount - paidAmount, 0),
    payments,
  };
}

function buildSale(row: typeof sales.$inferSelect, payments: LedgerPaymentDTO[]): SaleDTO {
  const receivedAmount = payments.reduce((sum, p) => sum + p.amount, 0);
  return {
    id: row.id,
    buyerName: row.buyerName,
    buyerMobile: row.buyerMobile,
    items: row.items,
    totalAmount: row.totalAmount,
    notes: row.notes,
    saleDate: row.saleDate.toISOString(),
    receivedAmount,
    balanceAmount: Math.max(row.totalAmount - receivedAmount, 0),
    payments,
  };
}

export async function listPurchases(): Promise<PurchaseDTO[]> {
  const rows = await db.select().from(purchases).orderBy(desc(purchases.purchaseDate), desc(purchases.createdAt)).limit(2000);
  if (rows.length === 0) return [];
  const paymentRows = await db
    .select()
    .from(purchasePayments)
    .where(inArray(purchasePayments.purchaseId, rows.map((r) => r.id)))
    .orderBy(desc(purchasePayments.paidAt));
  const grouped = new Map<string, PaymentRow[]>();
  for (const p of paymentRows) {
    const list = grouped.get(p.purchaseId) ?? [];
    list.push({ id: p.id, amount: p.amount, at: p.paidAt, note: p.note });
    grouped.set(p.purchaseId, list);
  }
  return rows.map((row) => buildPurchase(row, toPayments(grouped.get(row.id) ?? [])));
}

export async function getPurchaseDTO(id: string): Promise<PurchaseDTO | null> {
  const rows = await db.select().from(purchases).where(eq(purchases.id, id)).limit(1);
  if (!rows[0]) return null;
  const paymentRows = await db
    .select()
    .from(purchasePayments)
    .where(eq(purchasePayments.purchaseId, id))
    .orderBy(desc(purchasePayments.paidAt));
  return buildPurchase(rows[0], toPayments(paymentRows.map((p) => ({ id: p.id, amount: p.amount, at: p.paidAt, note: p.note }))));
}

export async function listSales(): Promise<SaleDTO[]> {
  const rows = await db.select().from(sales).orderBy(desc(sales.saleDate), desc(sales.createdAt)).limit(2000);
  if (rows.length === 0) return [];
  const paymentRows = await db
    .select()
    .from(salePayments)
    .where(inArray(salePayments.saleId, rows.map((r) => r.id)))
    .orderBy(desc(salePayments.receivedAt));
  const grouped = new Map<string, PaymentRow[]>();
  for (const p of paymentRows) {
    const list = grouped.get(p.saleId) ?? [];
    list.push({ id: p.id, amount: p.amount, at: p.receivedAt, note: p.note });
    grouped.set(p.saleId, list);
  }
  return rows.map((row) => buildSale(row, toPayments(grouped.get(row.id) ?? [])));
}

export async function getSaleDTO(id: string): Promise<SaleDTO | null> {
  const rows = await db.select().from(sales).where(eq(sales.id, id)).limit(1);
  if (!rows[0]) return null;
  const paymentRows = await db
    .select()
    .from(salePayments)
    .where(eq(salePayments.saleId, id))
    .orderBy(desc(salePayments.receivedAt));
  return buildSale(rows[0], toPayments(paymentRows.map((p) => ({ id: p.id, amount: p.amount, at: p.receivedAt, note: p.note }))));
}
