"use client";

import { Users } from "lucide-react";
import { formatDate, formatINR } from "@/lib/format";
import { LedgerManager, type LedgerConfig, type LedgerEntry, type LedgerPayment } from "@/components/admin/LedgerManager";

type Sale = {
  id: string;
  buyerName: string;
  buyerMobile: string;
  items: string;
  totalAmount: number;
  notes: string;
  saleDate: string;
  receivedAmount: number;
  balanceAmount: number;
  payments: LedgerPayment[];
};

const toEntry = (s: Sale): LedgerEntry => ({
  id: s.id,
  name: s.buyerName,
  mobile: s.buyerMobile,
  items: s.items,
  totalAmount: s.totalAmount,
  notes: s.notes,
  entryDate: s.saleDate,
  doneAmount: s.receivedAmount,
  dueAmount: s.balanceAmount,
  payments: s.payments,
});

const config: LedgerConfig = {
  endpoint: "/api/admin/sales",
  list: (json) => ((json as { sales?: Sale[] }).sales ?? []).map(toEntry),
  item: (json) => toEntry((json as { sale: Sale }).sale),
  payload: (form, totalAmount, nowAmount) => ({
    buyerName: form.name.trim(),
    buyerMobile: form.mobile.trim(),
    items: form.items.trim(),
    totalAmount,
    notes: form.notes.trim(),
    saleDate: form.date,
    receivedNow: nowAmount,
  }),
  CountIcon: Users,
  labels: {
    title: "Sales",
    subtitle: "Record items you sell to buyers, the amount received each day and the balance still to collect.",
    addButton: "Add Sale",
    addTitle: "Add Sale",
    editTitle: "Edit Sale",
    name: "Buyer Name",
    namePlaceholder: "e.g. Ramesh Kumar",
    mobile: "Buyer Mobile",
    items: "Items Sold",
    itemsPlaceholder: "e.g. 2 kg almonds, 1 kg cashews",
    total: "Total Amount (₹)",
    date: "Sale Date",
    now: "Received Now (₹)",
    nowPlaceholder: "Leave empty if nothing received",
    nowHint: "The rest becomes the balance amount.",
    notes: "Notes",
    done: "Received",
    due: "Balance",
    countLabel: "Sales",
    statTotalLabel: "Total Sales",
    statTotalNote: "All buyer bills",
    statDoneLabel: "Total Received",
    statDoneNote: "Amount received from buyers",
    statDueLabel: "Balance",
    statDueNote: (doneAmount) => `Amount still to collect (${formatINR(doneAmount)} received)`,
    todayCard: { label: "Received Today", note: "Receipts dated today" },
    searchPlaceholder: "Search by buyer, items or notes",
    emptyTitle: "No sales yet",
    emptyText: "Add your first sale with the buyer name, items and amount.",
    paymentsTitle: "Receipts",
    payAmount: "Amount Received (₹)",
    payDate: "Receipt Date",
    payButton: "Record Receipt",
    payButtonBusy: "Saving...",
    noPayments: "No receipts recorded yet.",
    deleteConfirm: (entry: LedgerEntry) => `Delete the sale to "${entry.name}"? Its receipt history will also be deleted.`,
    removePaymentConfirm: (payment: LedgerPayment) => `Remove the receipt of ${formatINR(payment.amount)} dated ${formatDate(payment.paidAt)}?`,
  },
};

export function SalesManager() {
  return <LedgerManager config={config} />;
}
