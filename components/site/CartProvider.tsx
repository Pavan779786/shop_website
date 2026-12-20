"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { CartLine } from "@/lib/types";

type CartContextValue = {
  items: CartLine[];
  ready: boolean;
  count: number;
  subtotal: number;
  discount: number;
  total: number;
  addItem: (line: CartLine) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  notify: (message: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const LOCAL_KEY = "ydf_cart_v1";

function sanitizeItems(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  return value.filter((raw): raw is CartLine => {
    if (!raw || typeof raw !== "object") return false;
    const item = raw as Partial<CartLine>;
    return (
      typeof item.variantId === "string" &&
      typeof item.productId === "string" &&
      typeof item.productName === "string" &&
      typeof item.slug === "string" &&
      typeof item.imageUrl === "string" &&
      typeof item.weightLabel === "string" &&
      typeof item.unitPrice === "number" &&
      typeof item.quantity === "number" &&
      item.quantity > 0
    );
  });
}

function mergeCarts(local: CartLine[], server: CartLine[]): CartLine[] {
  const map = new Map<string, CartLine>();
  for (const item of [...server, ...local]) {
    const existing = map.get(item.variantId);
    if (existing) {
      map.set(item.variantId, {
        ...existing,
        quantity: Math.min(existing.quantity + item.quantity, Math.max(1, existing.maxQuantity || 50), 50),
      });
    } else {
      map.set(item.variantId, { ...item, quantity: Math.min(item.quantity, Math.max(1, item.maxQuantity || 50), 50) });
    }
  }
  return [...map.values()];
}

function minimalPayload(items: CartLine[]) {
  return { items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })) };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const customerRef = useRef(false);
  const itemsRef = useRef<CartLine[]>([]);
  const initializedRef = useRef(false);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  const init = useCallback(async () => {
    let local: CartLine[] = [];
    try {
      local = sanitizeItems(JSON.parse(window.localStorage.getItem(LOCAL_KEY) || "[]"));
    } catch {
      local = [];
    }
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const me = meRes.ok ? ((await meRes.json()) as { customer?: { id: string } | null }) : { customer: null };
      if (me.customer) {
        customerRef.current = true;
        const serverRes = await fetch("/api/cart", { cache: "no-store" });
        const serverData = serverRes.ok ? ((await serverRes.json()) as { items?: CartLine[] }) : { items: [] };
        let merged = mergeCarts(local, sanitizeItems(serverData.items ?? []));
        const syncRes = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(minimalPayload(merged)),
        });
        if (syncRes.ok) {
          const synced = (await syncRes.json()) as { items?: CartLine[] };
          merged = sanitizeItems(synced.items ?? merged);
        }
        setItems(merged);
      } else {
        customerRef.current = false;
        setItems(local);
      }
    } catch {
      setItems(local);
    } finally {
      initializedRef.current = true;
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void init();
    const onRefresh = () => {
      void init();
    };
    window.addEventListener("ydf:cart-refresh", onRefresh);
    return () => window.removeEventListener("ydf:cart-refresh", onRefresh);
  }, [init]);

  useEffect(() => {
    if (!ready || !initializedRef.current) return;
    try {
      window.localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable in private mode. The in-memory cart still works.
    }
    if (!customerRef.current) return;
    const timer = window.setTimeout(() => {
      fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(minimalPayload(items)),
      }).catch(() => undefined);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [items, ready]);

  const addItem = useCallback(
    (line: CartLine) => {
      const existing = itemsRef.current.find((i) => i.variantId === line.variantId);
      const max = Math.max(1, line.maxQuantity || 1);
      if (existing && existing.quantity >= max) {
        notify(`Only ${max} unit(s) of ${line.productName} can be added.`);
        return;
      }
      setItems((prev) => {
        const found = prev.find((i) => i.variantId === line.variantId);
        if (found) {
          return prev.map((i) =>
            i.variantId === line.variantId ? { ...i, ...line, quantity: Math.min(i.quantity + line.quantity, max) } : i,
          );
        }
        return [...prev, { ...line, quantity: Math.min(line.quantity, max) }];
      });
      notify(`${line.productName} (${line.weightLabel}) added to cart`);
    },
    [notify],
  );

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: Math.max(1, Math.min(quantity, Math.max(1, item.maxQuantity || 1), 50)) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const discount = items.reduce(
      (sum, item) => sum + (item.originalPrice && item.originalPrice > item.unitPrice ? (item.originalPrice - item.unitPrice) * item.quantity : 0),
      0,
    );
    return {
      items,
      ready,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      discount,
      total: subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      notify,
    };
  }, [items, ready, addItem, updateQuantity, removeItem, clearCart, notify]);

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast ? (
        <div className="cart-toast" role="status" aria-live="polite" key={toast.id}>
          <CheckCircle2 size={18} />
          <span>{toast.message}</span>
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
