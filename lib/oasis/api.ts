/**
 * Local stand-in for the original Oasis Pizza REST API (`tt.get/post`).
 * Same endpoints and response shapes; data lives in localStorage, and
 * payment amounts are signed/verified by this app's own Next.js routes.
 *
 * Like the live site, /pizzas and /builder/ingredients return empty data,
 * so every page runs on the built-in fallback catalogue (FALLBACK_PIZZAS etc).
 */
import { BASES, CHEESES, SAUCES, VEGGIES, BUILDER_BASE_PRICE } from "./catalog";

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = "ApiError";
  }
}

type Res<T = Record<string, unknown>> = { success: boolean; message?: string; data?: unknown } & T;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const ls = {
  get<T>(k: string, f: T): T {
    try {
      const v = localStorage.getItem(k);
      return v ? (JSON.parse(v) as T) : f;
    } catch {
      return f;
    }
  },
  set(k: string, v: unknown) {
    localStorage.setItem(k, JSON.stringify(v));
  },
};

/* ---------------------------------------------------------------- users */
type StoredUser = {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "customer";
  isEmailVerified: boolean;
  verificationToken?: string;
  resetToken?: string;
  createdAt: string;
};
const USERS = "oasis_local_users";
const publicUser = (u: StoredUser) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  isEmailVerified: u.isEmailVerified,
  createdAt: u.createdAt,
});
async function hash(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`oasis:${s}`));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
const rid = (p: string) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const users = () => ls.get<StoredUser[]>(USERS, []);
const saveUsers = (u: StoredUser[]) => ls.set(USERS, u);
const tokenFor = (u: StoredUser) => `local.${btoa(u._id)}.${Math.random().toString(36).slice(2)}`;
function currentUser(): StoredUser | null {
  const t = localStorage.getItem("oasis_token");
  if (!t || !t.startsWith("local.")) return null;
  try {
    const id = atob(t.split(".")[1]);
    return users().find((u) => u._id === id) || null;
  } catch {
    return null;
  }
}

/* ---------------------------------------------------------------- orders */
export type OrderStatus = "PENDING_PAYMENT" | "PLACED" | "PREPARING" | "BAKING" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";
type Part = { _id: string; name: string; priceModifier: number };
export type OrderItem = {
  type: "preset" | "custom";
  pizzaId?: string;
  name: string;
  base: Part;
  sauce: Part;
  cheese: Part;
  veggies: Part[];
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};
export type Order = {
  _id: string;
  orderNumber: string;
  user: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  totalAmount: number;
  deliveryAddress: Record<string, string>;
  fulfillmentMode: "delivery" | "takeaway";
  notes?: string;
  status: OrderStatus;
  paymentStatus: "PENDING" | "PAID" | "FAILED";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paidAt?: string;
  statusHistory: { status: OrderStatus; timestamp: string; note: string }[];
  createdAt: string;
  updatedAt: string;
};
const ORDERS = "oasis_local_orders";
const orders = () => ls.get<Order[]>(ORDERS, []);
const saveOrders = (o: Order[]) => ls.set(ORDERS, o);

// Simulated kitchen timeline (seconds after payment).
const TIMELINE: { at: number; status: OrderStatus; note: string }[] = [
  { at: 0, status: "PLACED", note: "Payment verified — ticket printed at the pass." },
  { at: 30, status: "PREPARING", note: "Dough hand-stretched, sauced & topped." },
  { at: 75, status: "BAKING", note: "Blistering on the 878°F stone deck." },
  { at: 130, status: "OUT_FOR_DELIVERY", note: "Sealed Oasis box on its way." },
  { at: 300, status: "DELIVERED", note: "Delivered warm from our hearth." },
];
function withLiveStatus(o: Order): Order {
  if (!o.paidAt || o.status === "CANCELLED") return o;
  const secs = (Date.now() - new Date(o.paidAt).getTime()) / 1000;
  const reached = TIMELINE.filter((s) => secs >= s.at);
  const last = reached[reached.length - 1];
  return {
    ...o,
    status: last.status,
    statusHistory: reached.map((s) => ({
      status: s.status,
      note: o.fulfillmentMode === "takeaway" && s.status === "OUT_FOR_DELIVERY" ? "Boxed & ready at the pickup counter." : s.note,
      timestamp: new Date(new Date(o.paidAt!).getTime() + s.at * 1000).toISOString(),
    })),
    updatedAt: new Date(new Date(o.paidAt).getTime() + last.at * 1000).toISOString(),
  };
}

const find = <T extends { _id: string }>(list: T[], id?: string) => list.find((x) => x._id === id);
const part = (list: typeof BASES, id: string | undefined, fallbackName?: string): Part => {
  const f = find(list, id);
  return f ? { _id: f._id, name: f.name, priceModifier: f.priceModifier } : { _id: id || "", name: fallbackName || "", priceModifier: 0 };
};

type RawItem = {
  type: "preset" | "custom";
  pizzaId?: string;
  name: string;
  baseId: string;
  sauceId: string;
  cheeseId: string;
  veggieIds: string[];
  quantity: number;
  unitPrice?: number;
};

/* ---------------------------------------------------------------- router */
async function handle(method: string, path: string, body: Record<string, unknown> = {}): Promise<Res> {
  await wait(120 + Math.random() * 180);
  const [route, query = ""] = path.split("?");
  const q = new URLSearchParams(query);

  /* catalogue — mirrors the live API, which returns empty collections */
  if (method === "GET" && route === "/pizzas") return { success: true, count: 0, data: [] };
  if (method === "GET" && route.startsWith("/pizzas/")) throw new ApiError("Pizza not found", 404);
  if (method === "GET" && route === "/builder/ingredients")
    return { success: true, data: { bases: [], sauces: [], cheeses: [], veggies: [], baseStartingPrice: BUILDER_BASE_PRICE } };
  if (method === "POST" && route === "/builder/preview-price") {
    const b = find(BASES, body.baseId as string);
    const s = find(SAUCES, body.sauceId as string);
    const c = find(CHEESES, body.cheeseId as string);
    const v = VEGGIES.filter((x) => ((body.veggieIds as string[]) || []).includes(x._id));
    const breakdown = {
      basePrice: BUILDER_BASE_PRICE,
      base: b?.priceModifier || 0,
      sauce: s?.priceModifier || 0,
      cheese: c?.priceModifier || 0,
      veggies: v.reduce((n, x) => n + x.priceModifier, 0),
    };
    const unitPrice = breakdown.basePrice + breakdown.base + breakdown.sauce + breakdown.cheese + breakdown.veggies;
    return { success: true, data: { unitPrice, breakdown } };
  }

  /* auth */
  if (method === "POST" && route === "/auth/register") {
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!name || !email || password.length < 6) throw new ApiError("Please provide a name, a valid email and a password of at least 6 characters.", 400);
    const all = users();
    if (all.some((u) => u.email === email)) throw new ApiError("An account with this email already exists. Please sign in.", 409);
    const u: StoredUser = {
      _id: rid("usr"),
      name,
      email,
      passwordHash: await hash(password),
      role: "customer",
      isEmailVerified: false,
      verificationToken: rid("verify"),
      createdAt: new Date().toISOString(),
    };
    saveUsers([...all, u]);
    return { success: true, message: "Registration successful", token: tokenFor(u), user: publicUser(u), verificationToken: u.verificationToken };
  }
  if (method === "POST" && route === "/auth/login") {
    const email = String(body.email || "").trim().toLowerCase();
    const u = users().find((x) => x.email === email);
    if (!u || u.passwordHash !== (await hash(String(body.password || "")))) throw new ApiError("Invalid email or password.", 401);
    return { success: true, token: tokenFor(u), user: publicUser(u) };
  }
  if (method === "GET" && route === "/auth/me") {
    const u = currentUser();
    if (!u) throw new ApiError("Not authorized", 401);
    return { success: true, user: publicUser(u) };
  }
  if (method === "GET" && route === "/auth/verify-email") {
    const all = users();
    const u = all.find((x) => x.verificationToken && x.verificationToken === q.get("token"));
    if (!u) throw new ApiError("This verification link is invalid or has expired.", 400);
    u.isEmailVerified = true;
    u.verificationToken = undefined;
    saveUsers(all);
    return { success: true, message: "Email verified successfully", user: publicUser(u) };
  }
  if (method === "POST" && route === "/auth/resend-verification") {
    const all = users();
    const u = currentUser() ? all.find((x) => x._id === currentUser()!._id) : all.find((x) => x.email === String(body.email || "").toLowerCase());
    if (!u) throw new ApiError("Account not found", 404);
    u.verificationToken = rid("verify");
    saveUsers(all);
    return { success: true, message: "Verification link sent", verificationToken: u.verificationToken };
  }
  if (method === "POST" && route === "/auth/forgot-password") {
    const all = users();
    const u = all.find((x) => x.email === String(body.email || "").trim().toLowerCase());
    if (u) {
      u.resetToken = rid("reset");
      saveUsers(all);
    }
    return { success: true, message: "If that email is registered, a reset link has been dispatched.", resetToken: u?.resetToken };
  }
  if (method === "POST" && route === "/auth/reset-password") {
    const all = users();
    const u = all.find((x) => x.resetToken && x.resetToken === body.token);
    if (!u) throw new ApiError("This reset link is invalid or has expired.", 400);
    const newPw = String(body.newPassword ?? body.password ?? "");
    if (newPw.length < 6) throw new ApiError("Password must be at least 6 characters.", 400);
    u.passwordHash = await hash(newPw);
    u.resetToken = undefined;
    saveUsers(all);
    return { success: true, message: "Password updated successfully" };
  }

  /* orders */
  if (route.startsWith("/orders") || route.startsWith("/payments")) {
    const u = currentUser();
    if (!u) throw new ApiError("Please sign in to continue.", 401);

    if (method === "POST" && route === "/orders") {
      const raw = (body.rawItems as RawItem[]) || [];
      if (!raw.length) throw new ApiError("Your cart is empty.", 400);
      const items: OrderItem[] = raw.map((r) => {
        const base = part(BASES, r.baseId);
        const sauce = part(SAUCES, r.sauceId);
        const cheese = part(CHEESES, r.cheeseId);
        const veggies = VEGGIES.filter((v) => r.veggieIds.includes(v._id)).map((v) => ({ _id: v._id, name: v.name, priceModifier: v.priceModifier }));
        const custom = BUILDER_BASE_PRICE + base.priceModifier + sauce.priceModifier + cheese.priceModifier + veggies.reduce((n, v) => n + v.priceModifier, 0);
        const unitPrice = r.type === "custom" ? custom : Math.max(1, Number(r.unitPrice) || custom);
        const quantity = Math.max(1, Math.min(50, Math.floor(r.quantity)));
        return { type: r.type, pizzaId: r.pizzaId, name: r.name, base, sauce, cheese, veggies, quantity, unitPrice, lineTotal: unitPrice * quantity };
      });
      const subtotal = items.reduce((n, i) => n + i.lineTotal, 0);
      const tax = Math.round(subtotal * 0.05 * 100) / 100;
      const mode = (body.fulfillmentMode as "delivery" | "takeaway") || "delivery";
      const deliveryFee = mode === "takeaway" || subtotal >= 500 ? 0 : 40;
      const totalAmount = Math.round((subtotal + tax + deliveryFee) * 100) / 100;
      const now = new Date().toISOString();
      const orderNumber = `OP-${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
      const res = await fetch("/api/oasis/payments/create", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderNumber, amountPaise: Math.round(totalAmount * 100) }),
      });
      const pay = await res.json();
      if (!res.ok || !pay.success) throw new ApiError(pay.message || "Unable to initialise payment.", res.status);
      const order: Order = {
        _id: rid("ord"),
        orderNumber,
        user: u._id,
        items,
        subtotal,
        tax,
        deliveryFee,
        totalAmount,
        deliveryAddress: (body.deliveryAddress as Record<string, string>) || {},
        fulfillmentMode: mode,
        notes: (body.notes as string) || "",
        status: "PENDING_PAYMENT",
        paymentStatus: "PENDING",
        razorpayOrderId: pay.razorpay.orderId,
        statusHistory: [{ status: "PENDING_PAYMENT", timestamp: now, note: "Awaiting payment" }],
        createdAt: now,
        updatedAt: now,
      };
      saveOrders([order, ...orders()]);
      return { success: true, order, razorpay: pay.razorpay };
    }
    if (method === "POST" && route === "/payments/verify") {
      const all = orders();
      const o = find(all, body.orderId as string);
      if (!o) throw new ApiError("Order not found", 404);
      const res = await fetch("/api/oasis/payments/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          amountPaise: Math.round(o.totalAmount * 100),
          razorpayOrderId: body.razorpayOrderId,
          razorpayPaymentId: body.razorpayPaymentId,
          razorpaySignature: body.razorpaySignature,
        }),
      });
      const v = await res.json();
      if (!res.ok || !v.success) throw new ApiError(v.message || "Payment signature verification failed.", res.status);
      const now = new Date().toISOString();
      o.paymentStatus = "PAID";
      o.status = "PLACED";
      o.paidAt = now;
      o.razorpayPaymentId = body.razorpayPaymentId as string;
      o.updatedAt = now;
      saveOrders(all);
      return { success: true, message: "Payment verified", order: withLiveStatus(o) };
    }
    if (method === "POST" && route === "/payments/failed") {
      const all = orders();
      const o = all.find((x) => x.razorpayOrderId === body.razorpayOrderId);
      if (o && o.paymentStatus !== "PAID") {
        o.paymentStatus = "FAILED";
        saveOrders(all);
      }
      return { success: true };
    }
    if (method === "GET" && route === "/orders/my") {
      const data = orders()
        .filter((o) => o.user === u._id)
        .map(withLiveStatus);
      return { success: true, count: data.length, data };
    }
    if (method === "GET" && route.startsWith("/orders/")) {
      const id = decodeURIComponent(route.slice("/orders/".length));
      const o = orders().find((x) => (x._id === id || x.orderNumber === id) && x.user === u._id);
      if (!o) throw new ApiError("Order not found", 404);
      return { success: true, data: withLiveStatus(o) };
    }
  }

  throw new ApiError("Unable to complete your request. Please check your details and try again.", 404);
}

type Opts = { timeoutMs?: number; signal?: AbortSignal };
export const api = {
  get: <T = Record<string, unknown>>(path: string, _opts?: Opts) => handle("GET", path) as Promise<Res<T>>,
  post: <T = Record<string, unknown>>(path: string, data?: Record<string, unknown>, _opts?: Opts) => handle("POST", path, data) as Promise<Res<T>>,
};
