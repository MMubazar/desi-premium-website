import { computeTotals, CartLine } from "@/lib/pricing";
import { razorpayConfigured, sign } from "@/lib/server-sign";

type Body = {
  cart: CartLine[];
  mode: "delivery" | "takeaway";
  promo?: string | null;
  address?: { street?: string; city?: string; state?: string; postal?: string; phone?: string };
};

// Re-prices the cart from the server-side catalog and returns a signed, server-verified total.
// When Razorpay keys are configured, it also creates a real Razorpay (test-mode) order.
export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!Array.isArray(body.cart) || body.cart.length === 0) {
    return Response.json({ error: "Your cart is empty" }, { status: 400 });
  }
  const mode = body.mode === "takeaway" ? "takeaway" : "delivery";
  const cart = body.cart
    .filter((l) => l && typeof l.qty === "number" && l.qty > 0 && l.qty <= 50)
    .map((l) => ({ ...l, qty: Math.floor(l.qty) })) as CartLine[];

  if (mode === "delivery") {
    const a = body.address ?? {};
    const missing = (["street", "city", "state", "postal", "phone"] as const).filter((k) => !a[k]?.toString().trim());
    if (missing.length) return Response.json({ error: `Missing delivery fields: ${missing.join(", ")}` }, { status: 422 });
    if (!/^\d{6}$/.test(a.postal!.trim())) return Response.json({ error: "Invalid PIN code" }, { status: 422 });
  }

  const totals = computeTotals(cart, mode, body.promo);
  if (totals.lines.length === 0) return Response.json({ error: "No valid items in cart" }, { status: 400 });

  const orderId = `OP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const amountPaise = Math.round(totals.total * 100);
  const signature = sign(`${orderId}|${amountPaise}`);

  let razorpay: { keyId: string; orderId: string } | null = null;
  if (razorpayConfigured()) {
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
    const r = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt: orderId, notes: { mode } }),
    });
    if (!r.ok) return Response.json({ error: "Payment gateway unavailable, please retry" }, { status: 502 });
    const o = await r.json();
    razorpay = { keyId: process.env.RAZORPAY_KEY_ID!, orderId: o.id };
  }

  return Response.json({ orderId, amountPaise, signature, totals, razorpay });
}
