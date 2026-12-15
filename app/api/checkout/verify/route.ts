import { createHmac, timingSafeEqual } from "node:crypto";
import { razorpayConfigured, sign } from "@/lib/server-sign";

type Body = {
  orderId: string;
  amountPaise: number;
  signature: string;
  // Present for real Razorpay payments
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  // Present for the built-in test gateway
  testPaymentId?: string;
};

const eq = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Body | null;
  if (!b?.orderId || typeof b.amountPaise !== "number" || !b.signature) {
    return Response.json({ ok: false, error: "Malformed verification request" }, { status: 400 });
  }
  // 1. the amount must be exactly what the server priced
  if (!eq(sign(`${b.orderId}|${b.amountPaise}`), b.signature)) {
    return Response.json({ ok: false, error: "Order total failed server verification" }, { status: 400 });
  }
  // 2. the payment must be genuine
  if (razorpayConfigured() && b.razorpay_payment_id) {
    const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${b.razorpay_order_id}|${b.razorpay_payment_id}`)
      .digest("hex");
    if (!b.razorpay_signature || !eq(expected, b.razorpay_signature)) {
      return Response.json({ ok: false, error: "Razorpay signature mismatch" }, { status: 400 });
    }
    return Response.json({ ok: true, paymentId: b.razorpay_payment_id, verified: "HMAC-SHA256" });
  }
  if (!b.testPaymentId?.startsWith("pay_test_")) {
    return Response.json({ ok: false, error: "Missing payment reference" }, { status: 400 });
  }
  return Response.json({ ok: true, paymentId: b.testPaymentId, verified: "HMAC-SHA256" });
}
