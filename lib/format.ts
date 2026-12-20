export function formatINR(paise: number): string {
  const rupees = paise / 100;
  const hasFraction = Math.round(rupees * 100) % 100 !== 0;
  return `₹${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(rupees)}`;
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function discountPercent(price: number, salePrice: number | null): number {
  if (!salePrice || salePrice >= price || price <= 0) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function formatWeight(weightLabel: string): string {
  return weightLabel.trim();
}

export function normalizePhoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function whatsappNumber(value: string): string {
  const digits = normalizePhoneDigits(value);
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export const ORDER_STATUSES = [
  { value: "NEW", label: "New Order", tone: "blue" },
  { value: "CONFIRMED", label: "Confirmed", tone: "gold" },
  { value: "PREPARING", label: "Preparing", tone: "amber" },
  { value: "READY_FOR_PICKUP", label: "Ready for Pickup", tone: "violet" },
  { value: "OUT_FOR_DELIVERY", label: "Out for Delivery", tone: "cyan" },
  { value: "DELIVERED", label: "Delivered", tone: "green" },
  { value: "CANCELLED", label: "Cancelled", tone: "red" },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["value"];

export const ORDER_STATUS_VALUES = ORDER_STATUSES.map((s) => s.value) as [OrderStatus, ...OrderStatus[]];

export const PAYMENT_STATUSES = [
  { value: "PENDING", label: "Payment Pending" },
  { value: "PAID", label: "Payment Verified / Paid" },
  { value: "REFUNDED", label: "Refunded" },
] as const;

export const PAYMENT_METHODS: Record<string, string> = {
  CASH_ON_DELIVERY: "Cash on Delivery",
  PAY_AT_STORE: "Pay at Store",
  WHATSAPP: "WhatsApp Confirmation",
};

export const STOCK_DEDUCT_STATUSES: string[] = [
  "CONFIRMED",
  "PREPARING",
  "READY_FOR_PICKUP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export function statusLabel(value: string): string {
  return ORDER_STATUSES.find((s) => s.value === value)?.label ?? value;
}

export function statusTone(value: string): string {
  return ORDER_STATUSES.find((s) => s.value === value)?.tone ?? "gray";
}
