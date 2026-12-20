"use client";

import { Truck } from "lucide-react";
import { formatDate, formatINR } from "@/lib/format";
import { LedgerManager, type LedgerConfig, type LedgerEntry, type LedgerPayment } from "@/components/admin/LedgerManager";

type Purchase = {
  id: string;
  supplierName: string;
  supplierMobile: string;
  items: string;
  totalAmount: number;
  notes: string;
  purchaseDate: string;
  paidAmount: number;
  pendingAmount: number;
  payments: LedgerPayment[];
};

const toEntry = (p: Purchase): LedgerEntry => ({
  id: p.id,
  name: p.supplierName,
  mobile: p.supplierMobile,
  items: p.items,
  totalAmount: p.totalAmount,
  notes: p.notes,
  entryDate: p.purchaseDate,
  doneAmount: p.paidAmount,
  dueAmount: p.pendingAmount,
  payments: p.payments,
});

const config: LedgerConfig = {
  endpoint: "/api/admin/purchases",
  list: (json) => ((json as { purchases?: Purchase[] }).purchases ?? []).map(toEntry),
  item: (json) => toEntry((json as { purchase: Purchase }).purchase),
  payload: (form, totalAmount, nowAmount) => ({
    supplierName: form.name.trim(),
    supplierMobile: form.mobile.trim(),
    items: form.items.trim(),
    totalAmount,
    notes: form.notes.trim(),
    purchaseDate: form.date,
    paidNow: nowAmount,
  }),
  CountIcon: Truck,
  labels: {
    title: "Purchases",
    subtitle: "Record what you buy from suppliers, how much you paid and how much is still pending.",
    addButton: "Add Purchase",
    addTitle: "Add Purchase",
    editTitle: "Edit Purchase",
    name: "Supplier Name",
    namePlaceholder: "e.g. Krishna Traders",
    mobile: "Supplier Mobile",
    items: "Items Bought",
    itemsPlaceholder: "e.g. 10 kg almonds, 5 kg cashews",
    total: "Total Amount (₹)",
    date: "Purchase Date",
    now: "Paid Now (₹)",
    nowPlaceholder: "Leave empty if nothing paid",
    nowHint: "The rest becomes the pending amount.",
    notes: "Notes",
    done: "Paid",
    due: "Pending",
    countLabel: "Purchases",
    statTotalLabel: "Total Purchases",
    statTotalNote: "All supplier bills",
    statDoneLabel: "Total Paid",
    statDoneNote: "Amount paid to suppliers",
    statDueLabel: "Pending",
    statDueNote: () => "Amount still to pay",
    searchPlaceholder: "Search by supplier, items or notes",
    emptyTitle: "No purchases yet",
    emptyText: "Add your first purchase with the supplier name, items and amount.",
    paymentsTitle: "Payments",
    payAmount: "Amount Paid (₹)",
    payDate: "Payment Date",
    payButton: "Record Payment",
    payButtonBusy: "Saving...",
    noPayments: "No payments recorded yet.",
    deleteConfirm: (entry: LedgerEntry) => `Delete the purchase from "${entry.name}"? Its payment history will also be deleted.`,
    removePaymentConfirm: (payment: LedgerPayment) => `Remove the payment of ${formatINR(payment.amount)} dated ${formatDate(payment.paidAt)}?`,
  },
};

export function PurchasesManager() {
  return <LedgerManager config={config} />;
}
