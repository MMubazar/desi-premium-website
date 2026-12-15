"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { BASES, PRODUCTS } from "./data";
import { CartLine, LineView, Totals, computeTotals } from "./pricing";

export type Mode = "delivery" | "takeaway";

export type Address = {
  street: string;
  city: string;
  state: string;
  postal: string;
  phone: string;
  notes: string;
};

export type Order = {
  id: string;
  createdAt: number;
  lines: LineView[];
  totals: Omit<Totals, "lines">;
  mode: Mode;
  address: Address;
  paymentId: string;
  method: string;
  signature: string;
};

export type Toast = { id: number; text: string };

type Store = {
  ready: boolean;
  cart: CartLine[];
  totals: Totals;
  mode: Mode;
  setMode: (m: Mode) => void;
  fulfillmentSet: boolean;
  address: Address;
  setAddress: (a: Partial<Address>) => void;
  confirmFulfillment: (m: Mode, a?: Partial<Address>) => void;
  promo: string | null;
  setPromo: (p: string | null) => void;
  addProduct: (id: string, qty?: number, crust?: string, silent?: boolean) => void;
  addCombo: (id: string) => void;
  addCustom: (c: Omit<Extract<CartLine, { type: "custom" }>, "key" | "type">) => void;
  setQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  orders: Order[];
  addOrder: (o: Order) => void;
  cartOpen: boolean;
  setCartOpen: (b: boolean) => void;
  fulfillmentOpen: boolean;
  setFulfillmentOpen: (b: boolean) => void;
  detailId: string | null;
  setDetailId: (id: string | null) => void;
  toasts: Toast[];
  toast: (text: string) => void;
  dismissToast: (id: number) => void;
  userName: string;
  setUserName: (n: string) => void;
};

const Ctx = createContext<Store | null>(null);

const EMPTY_ADDRESS: Address = { street: "", city: "", state: "", postal: "", phone: "", notes: "" };
const LS = "oasis-pizza-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [mode, setMode] = useState<Mode>("delivery");
  const [fulfillmentSet, setFulfillmentSet] = useState(false);
  const [address, setAddressState] = useState<Address>(EMPTY_ADDRESS);
  const [promo, setPromo] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [userName, setUserName] = useState("Guest Foodie");
  const [cartOpen, setCartOpen] = useState(false);
  const [fulfillmentOpen, setFulfillmentOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  // hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS);
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s.cart)) setCart(s.cart);
        if (s.mode) setMode(s.mode);
        if (s.fulfillmentSet) setFulfillmentSet(true);
        if (s.address) setAddressState({ ...EMPTY_ADDRESS, ...s.address });
        if (s.promo) setPromo(s.promo);
        if (Array.isArray(s.orders)) setOrders(s.orders);
        if (s.userName) setUserName(s.userName);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(LS, JSON.stringify({ cart, mode, fulfillmentSet, address, promo, orders, userName }));
  }, [ready, cart, mode, fulfillmentSet, address, promo, orders, userName]);

  const toast = useCallback((text: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const upsert = useCallback((key: string, make: () => CartLine, qty: number) => {
    setCart((c) => {
      const i = c.findIndex((l) => l.key === key);
      if (i >= 0) {
        const next = [...c];
        next[i] = { ...next[i], qty: next[i].qty + qty } as CartLine;
        return next;
      }
      return [...c, make()];
    });
  }, []);

  const addProduct = useCallback(
    (id: string, qty = 1, crust?: string, silent?: boolean) => {
      const key = `p:${id}:${crust ?? ""}`;
      upsert(key, () => ({ key, type: "product", productId: id, crust, qty }), qty);
      if (!silent) {
        const p = PRODUCTS.find((x) => x.id === id);
        const c = crust ? BASES.find((b) => b.id === crust)?.name : null;
        toast(`Added ${qty > 1 ? qty + "× " : ""}“${p?.name}”${c ? ` (${c})` : ""} to your order`);
      }
    },
    [upsert, toast]
  );

  const addCombo = useCallback(
    (id: string) => {
      const key = `c:${id}`;
      upsert(key, () => ({ key, type: "combo", comboId: id, qty: 1 }), 1);
      toast("Combo added to your order");
    },
    [upsert, toast]
  );

  const addCustom = useCallback(
    (c: Omit<Extract<CartLine, { type: "custom" }>, "key" | "type">) => {
      const key = `x:${Date.now()}`;
      setCart((cur) => [...cur, { ...c, key, type: "custom" }]);
      toast(`“${c.name || "Custom Pizza"}” fired at 878°F and added to cart`);
    },
    [toast]
  );

  const setQty = useCallback((key: string, qty: number) => {
    setCart((c) => (qty <= 0 ? c.filter((l) => l.key !== key) : c.map((l) => (l.key === key ? ({ ...l, qty } as CartLine) : l))));
  }, []);
  const removeLine = useCallback((key: string) => setCart((c) => c.filter((l) => l.key !== key)), []);
  const clearCart = useCallback(() => setCart([]), []);

  const setAddress = useCallback((a: Partial<Address>) => setAddressState((cur) => ({ ...cur, ...a })), []);
  const confirmFulfillment = useCallback((m: Mode, a?: Partial<Address>) => {
    setMode(m);
    if (a) setAddressState((cur) => ({ ...cur, ...a }));
    setFulfillmentSet(true);
    setFulfillmentOpen(false);
  }, []);

  const addOrder = useCallback((o: Order) => setOrders((cur) => [o, ...cur]), []);

  const totals = useMemo(() => computeTotals(cart, mode, promo), [cart, mode, promo]);

  const value: Store = {
    ready,
    cart,
    totals,
    mode,
    setMode,
    fulfillmentSet,
    address,
    setAddress,
    confirmFulfillment,
    promo,
    setPromo,
    addProduct,
    addCombo,
    addCustom,
    setQty,
    removeLine,
    clearCart,
    orders,
    addOrder,
    cartOpen,
    setCartOpen,
    fulfillmentOpen,
    setFulfillmentOpen,
    detailId,
    setDetailId,
    toasts,
    toast,
    dismissToast,
    userName,
    setUserName,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
