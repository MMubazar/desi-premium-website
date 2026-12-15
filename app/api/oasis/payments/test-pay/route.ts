import { randomBytes } from "node:crypto";
import { razorpayConfigured, sign } from "@/lib/server-sign";

// Simulates Razorpay settling a *test* order: returns a payment id + signature
// computed exactly like Razorpay does (HMAC_SHA256(order_id|payment_id)).
export async function POST(req: Request) {
  if (razorpayConfigured()) return Response.json({ success: false, message: "Test gateway disabled." }, { status: 403 });
  const { orderId, fail } = await req.json().catch(() => ({}));
  if (typeof orderId !== "string" || !orderId.startsWith("order_test_")) {
    return Response.json({ success: false, message: "Unknown order." }, { status: 400 });
  }
  if (fail) return Response.json({ success: false, message: "Payment declined by issuing bank (test failure)." }, { status: 402 });
  const paymentId = `pay_test_${randomBytes(7).toString("hex")}`;
  return Response.json({ success: true, razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: sign(`${orderId}|${paymentId}`) });
}
