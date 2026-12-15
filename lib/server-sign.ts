import { createHmac } from "node:crypto";

// Signs order payloads so the client can't tamper with the server-verified total.
const SECRET = process.env.ORDER_SIGNING_SECRET || process.env.RAZORPAY_KEY_SECRET || "oasis-dev-signing-secret";

export const sign = (data: string) => createHmac("sha256", SECRET).update(data).digest("hex");

export const razorpayConfigured = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
