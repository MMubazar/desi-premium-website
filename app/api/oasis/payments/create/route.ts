import { randomBytes } from "node:crypto";
import { razorpayConfigured, sign } from "@/lib/server-sign";

// Creates a payment order for a given amount. With Razorpay keys configured this
// creates a real Razorpay order; otherwise it issues a signed test order id that
// the built-in test gateway (lib/oasis/razorpay-test.tsx) can settle.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const amountPaise = Math.round(Number(body.amountPaise));
  const orderNumber = String(body.orderNumber || "").slice(0, 40);
  if (!Number.isFinite(amountPaise) || amountPaise < 100 || amountPaise > 10_000_000) {
    return Response.json({ success: false, message: "Invalid order amount." }, { status: 400 });
  }

  if (razorpayConfigured()) {
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
    const r = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Basic ${auth}` },
      body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt: orderNumber }),
    });
    if (!r.ok) return Response.json({ success: false, message: "Razorpay order creation failed." }, { status: 502 });
    const o = await r.json();
    return Response.json({ success: true, razorpay: { keyId: process.env.RAZORPAY_KEY_ID, amount: amountPaise, currency: "INR", orderId: o.id, test: false } });
  }

  const nonce = randomBytes(6).toString("hex");
  const orderId = `order_test_${nonce}_${amountPaise}_${sign(`${nonce}|${amountPaise}`).slice(0, 16)}`;
  return Response.json({ success: true, razorpay: { keyId: "rzp_test_oasis_local", amount: amountPaise, currency: "INR", orderId, test: true } });
}
