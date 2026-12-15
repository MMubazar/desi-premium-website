import { createHmac, timingSafeEqual } from "node:crypto";
import { razorpayConfigured, sign } from "@/lib/server-sign";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const orderId = String(b.razorpayOrderId || "");
  const paymentId = String(b.razorpayPaymentId || "");
  const signature = String(b.razorpaySignature || "");
  const amountPaise = Math.round(Number(b.amountPaise));
  const fail = (message: string) => Response.json({ success: false, message }, { status: 400 });
  if (!orderId || !paymentId || !signature) return fail("Missing payment details.");

  if (razorpayConfigured()) {
    const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(`${orderId}|${paymentId}`).digest("hex");
    if (!same(expected, signature)) return fail("Payment signature verification failed.");
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
    const r = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, { headers: { authorization: `Basic ${auth}` } });
    const o = r.ok ? await r.json() : null;
    if (!o || o.amount !== amountPaise) return fail("Paid amount does not match the order total.");
    return Response.json({ success: true });
  }

  // test orders: order_test_<nonce>_<amount>_<sig16>
  const m = /^order_test_([0-9a-f]+)_(\d+)_([0-9a-f]{16})$/.exec(orderId);
  if (!m || !same(sign(`${m[1]}|${m[2]}`).slice(0, 16), m[3])) return fail("Unknown or tampered order.");
  if (Number(m[2]) !== amountPaise) return fail("Paid amount does not match the order total.");
  if (!same(sign(`${orderId}|${paymentId}`), signature)) return fail("Payment signature verification failed.");
  return Response.json({ success: true });
}
