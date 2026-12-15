"use client";

/**
 * Client-side providers mirroring the original Oasis Pizza storefront:
 * useToast, useAuth, useCart, useFulfillment — same names, same value shapes.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { api } from "./api";

/* ------------------------------------------------------------------ toast */
export type ToastType = "success" | "error" | "warning" | "info";
type ToastItem = { id: string; type: ToastType; message: string; duration: number };
type ToastCtx = { showToast: (message: string, type?: ToastType, duration?: number) => void; removeToast: (id: string) => void };
const ToastContext = createContext<ToastCtx | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const removeToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const showToast = useCallback(
    (message: string, type: ToastType = "info", duration = 4000) => {
      const id = `${Date.now()}_${Math.random()}`;
      setToasts((t) => [...t, { id, type, message, duration }]);
      if (duration > 0) setTimeout(() => removeToast(id), duration);
    },
    [removeToast],
  );
  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-basil shrink-0" />,
    error: <XCircle className="w-5 h-5 text-crimson shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-champagne shrink-0" />,
    info: <Info className="w-5 h-5 text-obsidian shrink-0" />,
  };
  const tone = {
    success: "border-basil/35 bg-pearl",
    error: "border-crimson/35 bg-pearl",
    warning: "border-champagne/55 bg-pearl",
    info: "border-burgundy/30 bg-pearl",
  };
  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div className="fixed bottom-24 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full px-4 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`oasis-toast pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-2xl border shadow-warm-md transition-all duration-300 ${tone[t.type]}`}
          >
            <div className="flex items-center gap-3">
              {icons[t.type]}
              <p className="text-sm font-semibold text-obsidian leading-snug">{t.message}</p>
            </div>
            <button onClick={() => removeToast(t.id)} className="text-charcoal/70 hover:text-obsidian transition-colors p-1" aria-label="Dismiss notification">
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export const useToast = () => {
  const c = useContext(ToastContext);
  if (!c) throw new Error("useToast must be used within a ToastProvider");
  return c;
};

/* ------------------------------------------------------------------ auth */
export type User = { _id: string; name: string; email: string; role: "customer" | "admin" | "staff"; isEmailVerified: boolean; createdAt: string; phone?: string };
type AuthCtx = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  signInWithGoogle: () => Promise<{ success: boolean; configured: boolean; message: string; user?: User }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};
const AuthContext = createContext<AuthCtx | undefined>(undefined);

const read = <T,>(k: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("oasis_token");
    localStorage.removeItem("oasis_user");
    setToken(null);
    setUser(null);
  }, []);
  const login = useCallback((t: string, u: User) => {
    localStorage.setItem("oasis_token", t);
    localStorage.setItem("oasis_user", JSON.stringify(u));
    setToken(t);
    setUser(u);
  }, []);
  const signInWithGoogle = useCallback(async () => {
    return {
      success: false,
      configured: false,
      message: "Google Sign-In needs a Google client ID configured in your environment. You can continue instantly with Email & Password below.",
    };
  }, []);
  const refreshUser = useCallback(async () => {
    const t = localStorage.getItem("oasis_token");
    setToken(t);
    if (!t) {
      setLoading(false);
      return;
    }
    try {
      const r = await api.get<{ user?: User }>("/auth/me");
      if (r.success && r.user) {
        setUser(r.user);
        localStorage.setItem("oasis_user", JSON.stringify(r.user));
      } else logout();
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    setUser(read<User | null>("oasis_user", null));
    refreshUser();
  }, [refreshUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isAdmin: user?.role === "admin",
        isStaff: user?.role === "staff",
        isLoading,
        login,
        signInWithGoogle,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => {
  const c = useContext(AuthContext);
  if (!c) throw new Error("useAuth must be used within an AuthProvider");
  return c;
};

/* ------------------------------------------------------------------ cart */
export type CartPart = { id: string; name: string; price: number };
export type CartItem = {
  cartItemId: string;
  type: "preset" | "custom";
  pizzaId?: string;
  name: string;
  imageUrl?: string;
  base: CartPart;
  sauce: CartPart;
  cheese: CartPart;
  veggies: CartPart[];
  unitPrice: number;
  quantity: number;
};
export type NewCartItem = Omit<CartItem, "cartItemId">;
type CartCtx = {
  cart: CartItem[];
  addItem: (item: NewCartItem, openDrawer?: boolean) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, qty: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  grandTotal: number;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toggleCartDrawer: () => void;
};
const CartContext = createContext<CartCtx | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartDrawerOpen, setOpen] = useState(false);

  useEffect(() => {
    setCart(read<CartItem[]>("oasis_cart", []));
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("oasis_cart", JSON.stringify(cart));
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }
  }, [cart, hydrated]);

  const addItem = (item: NewCartItem, openDrawer = true) => {
    setCart((c) => {
      if (item.type === "preset" && item.pizzaId) {
        const i = c.findIndex((x) => x.type === "preset" && x.pizzaId === item.pizzaId && x.name === item.name);
        if (i > -1) {
          const n = [...c];
          n[i] = { ...n[i], quantity: n[i].quantity + item.quantity };
          return n;
        }
      }
      const cartItemId = `cart_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      return [...c, { ...item, cartItemId }];
    });
    if (openDrawer) setOpen(true);
  };
  const removeItem = (id: string) => setCart((c) => c.filter((x) => x.cartItemId !== id));
  const updateQuantity = (id: string, qty: number) => {
    if (qty <= 0) return removeItem(id);
    setCart((c) => c.map((x) => (x.cartItemId === id ? { ...x, quantity: qty } : x)));
  };
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("oasis_cart");
  };
  const itemCount = cart.reduce((n, x) => n + x.quantity, 0);
  const subtotal = cart.reduce((n, x) => n + x.unitPrice * x.quantity, 0);
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const deliveryFee = subtotal === 0 || subtotal >= 500 ? 0 : 40;
  const grandTotal = Math.round((subtotal + tax + deliveryFee) * 100) / 100;

  return (
    <CartContext.Provider
      value={{
        cart,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal,
        tax,
        deliveryFee,
        grandTotal,
        isCartDrawerOpen,
        openCartDrawer: () => setOpen(true),
        closeCartDrawer: () => setOpen(false),
        toggleCartDrawer: () => setOpen((o) => !o),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart must be used within a CartProvider");
  return c;
};

/* ------------------------------------------------------------------ fulfillment */
export type Outlet = {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  city: string;
  phone: string;
  pickupTimeMin: number;
  openHours: string;
  isKitchenActive: boolean;
};
export const OUTLETS: Outlet[] = [
  {
    id: "oasis-attur-voc",
    name: "Oasis Pizza — Attur Kitchen",
    neighborhood: "VOC Nagar",
    address: "92/206, VOC Nagar, Attur",
    city: "Salem - 636102",
    phone: "8667468455",
    pickupTimeMin: 15,
    openHours: "11:00 AM – 11:30 PM",
    isKitchenActive: true,
  },
];
export type DeliveryAddress = { street: string; city: string; state: string; postalCode: string; phone: string; instructions: string };
export type FulfillmentMode = "delivery" | "takeaway";
const EMPTY_ADDRESS: DeliveryAddress = { street: "", city: "", state: "", postalCode: "", phone: "", instructions: "" };
type FulfillmentCtx = {
  mode: FulfillmentMode;
  setMode: (m: FulfillmentMode) => void;
  selectedOutlet: Outlet | null;
  setSelectedOutlet: (o: Outlet | null) => void;
  configuredOutlets: Outlet[];
  deliveryAddress: DeliveryAddress;
  setDeliveryAddress: (a: DeliveryAddress) => void;
  updateDeliveryAddress: (a: Partial<DeliveryAddress>) => void;
  isFulfillmentModalOpen: boolean;
  openFulfillmentModal: () => void;
  closeFulfillmentModal: () => void;
  openModal: () => void;
  closeModal: () => void;
  setFulfillmentMode: (m: FulfillmentMode) => void;
  estimatedTimeText: string;
};
const FulfillmentContext = createContext<FulfillmentCtx | undefined>(undefined);

export function FulfillmentProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<FulfillmentMode>("delivery");
  const [selectedOutlet, setSelectedOutlet] = useState<Outlet | null>(OUTLETS[0]);
  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddress>(EMPTY_ADDRESS);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      setMode(localStorage.getItem("oasis_fulfillment_mode") === "takeaway" ? "takeaway" : "delivery");
      const oid = localStorage.getItem("oasis_selected_outlet_id");
      setSelectedOutlet(OUTLETS.find((o) => o.id === oid) || OUTLETS[0]);
      setDeliveryAddress(read<DeliveryAddress>("oasis_delivery_address", EMPTY_ADDRESS));
    } catch {}
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) localStorage.setItem("oasis_fulfillment_mode", mode);
  }, [mode, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    if (selectedOutlet?.id) localStorage.setItem("oasis_selected_outlet_id", selectedOutlet.id);
    else localStorage.removeItem("oasis_selected_outlet_id");
  }, [selectedOutlet, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem("oasis_delivery_address", JSON.stringify(deliveryAddress));
  }, [deliveryAddress, hydrated]);

  const estimatedTimeText =
    mode === "delivery" ? "🛵 Delivery" : selectedOutlet ? `🥡 Pickup at ${selectedOutlet.name}` : "🥡 Takeaway";

  return (
    <FulfillmentContext.Provider
      value={{
        mode,
        setMode,
        selectedOutlet,
        setSelectedOutlet,
        configuredOutlets: OUTLETS,
        deliveryAddress,
        setDeliveryAddress,
        updateDeliveryAddress: (a) => setDeliveryAddress((p) => ({ ...p, ...a })),
        isFulfillmentModalOpen: open,
        openFulfillmentModal: () => setOpen(true),
        closeFulfillmentModal: () => setOpen(false),
        openModal: () => setOpen(true),
        closeModal: () => setOpen(false),
        setFulfillmentMode: setMode,
        estimatedTimeText,
      }}
    >
      {children}
    </FulfillmentContext.Provider>
  );
}
export const useFulfillment = () => {
  const c = useContext(FulfillmentContext);
  if (!c) throw new Error("useFulfillment must be used within a FulfillmentProvider");
  return c;
};

/** Smooth scroll to top via Lenis (mirrors original helper). */
export const scrollToTop = () => {
  if (typeof window === "undefined") return;
  const l = (window as unknown as { __oasisLenis?: { scrollTo: (t: number) => void } }).__oasisLenis;
  if (l && typeof l.scrollTo === "function") l.scrollTo(0);
  window.scrollTo({ top: 0, behavior: "smooth" });
};
