"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { CircleCheck, CreditCard, FileText, MapPin, Phone, ShieldCheck, Store, Truck } from "lucide-react";
import { useAuth, useCart, useFulfillment, useToast } from "@/lib/oasis/providers";
import { api } from "@/lib/oasis/api";
import { createRazorpay, type RazorpayOptions, type RazorpayResponse } from "@/lib/oasis/razorpay";
import LoadingScreen from "@/components/oasis/LoadingScreen";
import PaymentInterrupted from "@/components/oasis/PaymentInterrupted";
import ProtectedRoute from "@/components/oasis/ProtectedRoute";
import PackingOverlay, { type PackingSuccess } from "@/components/oasis/checkout/PackingOverlay";

type AddressForm = { street: string; city: string; state: string; postalCode: string; phone: string; instructions: string };
type OrderInit = {
  order: { _id: string; orderNumber: string };
  razorpay: { keyId: string; amount: number; currency?: string; orderId: string };
};

const inputClass =
  "w-full px-4 py-3 rounded-lg bg-pearl border border-burgundy/25 text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson transition-colors";
const labelClass = "block text-xs font-extrabold text-obsidian uppercase tracking-wider mb-1.5";

/** Cart & delivery address are hydrated from localStorage after mount; peek at storage so we don't redirect too early. */
const storedCartCount = () => {
  try {
    const v = JSON.parse(localStorage.getItem("oasis_cart") || "[]");
    return Array.isArray(v) ? v.length : 0;
  } catch {
    return 0;
  }
};
const storedAddress = (): Partial<AddressForm> => {
  try {
    return JSON.parse(localStorage.getItem("oasis_delivery_address") || "{}") || {};
  } catch {
    return {};
  }
};

function Checkout() {
  const { cart, subtotal, tax, deliveryFee, grandTotal, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { mode, setMode, selectedOutlet, deliveryAddress, openFulfillmentModal } = useFulfillment();
  const router = useRouter();
  const [form, setForm] = useState<AddressForm>(() => {
    const b = deliveryAddress.street || deliveryAddress.phone ? deliveryAddress : { ...deliveryAddress, ...storedAddress() };
    return {
      street: b.street || "",
      city: b.city || "",
      state: b.state || "",
      postalCode: b.postalCode || "",
      phone: b.phone || "",
      instructions: b.instructions || "",
    };
  });
  const [isProcessing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [success, setSuccess] = useState<PackingSuccess | null>(null);
  const redirectTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (redirectTimer.current !== null) window.clearTimeout(redirectTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (cart.length === 0 && !success && storedCartCount() === 0) router.replace("/cart");
  }, [cart.length, success, router]);

  if (cart.length === 0 && !success) return null;

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const fireConfetti = () => {
    confetti({
      particleCount: 110,
      spread: 70,
      origin: { y: 0.55 },
      colors: ["#C81D3B", "#D8B26E", "#2E7D46", "#F7F3EE"],
    });
  };

  const onPaid = (orderNumber: string) => {
    const totalPizzas = cart.reduce((n, x) => n + x.quantity, 0);
    const leadPizzaName = cart[0]?.name || "Artisan Wood-Fired Pizza";
    setSuccess({ orderNumber, leadPizzaName, totalPizzas, fulfillmentMode: mode });
    fireConfetti();
    clearCart();
    showToast("Payment verified! Packing your Oasis Box now.", "success", 4500);
    redirectTimer.current = window.setTimeout(() => {
      router.push(`/orders/${orderNumber}`);
    }, 2200);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.street.trim() || !form.phone.trim() || !form.postalCode.trim()) {
      showToast("Please fill in your street address, phone number, and postal code.", "warning");
      return;
    }
    if (!isAuthenticated) {
      showToast("Please sign in or register to complete your order.", "info");
      router.push("/login?from=/checkout");
      return;
    }
    setProcessing(true);
    setPaymentError(null);
    try {
      const rawItems = cart.map((x) => ({
        type: x.type,
        pizzaId: x.pizzaId,
        name: x.name,
        baseId: x.base.id,
        sauceId: x.sauce.id,
        cheeseId: x.cheese.id,
        veggieIds: x.veggies.map((v) => v.id),
        quantity: x.quantity,
        unitPrice: x.unitPrice,
      }));
      const res = await api.post<Partial<OrderInit>>("/orders", {
        rawItems,
        deliveryAddress: form,
        notes: form.instructions,
        fulfillmentMode: mode,
      });
      if (!res.success || !res.order || !res.razorpay) throw new Error(res.message || "Failed to initialize order");
      const { order, razorpay } = res as OrderInit;
      const options: RazorpayOptions = {
        key: razorpay.keyId,
        amount: razorpay.amount,
        currency: razorpay.currency || "INR",
        name: "Oasis Pizza",
        description: `Order #${order.orderNumber} - Wood-Fired Artisan Pizza`,
        image: "/oasis-logo.svg",
        order_id: razorpay.orderId,
        handler: async (r: RazorpayResponse) => {
          try {
            showToast("Verifying payment signature with secure server...", "info");
            const v = await api.post("/payments/verify", {
              orderId: order._id,
              razorpayOrderId: r.razorpay_order_id,
              razorpayPaymentId: r.razorpay_payment_id,
              razorpaySignature: r.razorpay_signature,
            });
            if (v.success) {
              setProcessing(false);
              onPaid(order.orderNumber);
            } else throw new Error(v.message || "Payment signature verification failed.");
          } catch (err) {
            const msg = (err as Error).message;
            console.error("Payment verification failed:", err);
            setPaymentError(msg);
            showToast(msg || "Payment verification failed", "error");
            setProcessing(false);
          }
        },
        prefill: { name: user?.name, email: user?.email, contact: form.phone },
        theme: { color: "#C81D3B" },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            api.post("/payments/failed", { razorpayOrderId: razorpay.orderId, error: "Customer dismissed checkout modal" }).catch(() => {});
            showToast("Payment window was closed.", "warning");
          },
        },
      };
      const rzp = await createRazorpay(options);
      rzp.on("payment.failed", (ev) => {
        setProcessing(false);
        setPaymentError(ev.error?.description || "Payment transaction failed.");
        api.post("/payments/failed", { razorpayOrderId: razorpay.orderId, error: ev.error }).catch(() => {});
        showToast(ev.error?.description || "Payment failed", "error");
      });
      rzp.open();
    } catch (err) {
      const msg = (err as Error).message;
      console.error("Checkout error:", err);
      setPaymentError(msg || "Failed to initiate checkout.");
      showToast(msg || "Failed to initiate checkout", "error");
      setProcessing(false);
    }
  };

  return (
    <div className="bg-pearl text-obsidian pb-24 -mb-20 min-h-[calc(100vh-140px)]">
      <LoadingScreen
        isLoading={isProcessing && !success}
        message="Securing your artisan order..."
        subMessage="Connecting with Razorpay payment gateway"
        fullScreen
      />
      <PackingOverlay success={success} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-burgundy/25">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-black text-obsidian">Checkout &amp; Fulfillment</h1>
            <p className="text-sm text-charcoal/80 mt-1 font-medium">
              Confirm your destination details and complete your test payment safely via Razorpay.
            </p>
          </div>
          <button
            type="button"
            onClick={openFulfillmentModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-obsidian text-pearl border border-champagne/45 hover:border-crimson text-xs font-bold shadow-sm self-start sm:self-auto transition-all"
          >
            {mode === "delivery" ? <Truck className="w-3.5 h-3.5 text-crimson" /> : <Store className="w-3.5 h-3.5 text-crimson" />}
            <span>Mode: {mode === "delivery" ? "Doorstep Delivery" : "Kitchen Takeaway"}</span>
            <span className="text-champagne underline ml-1">Change</span>
          </button>
        </div>

        {paymentError && (
          <PaymentInterrupted
            variant="payment"
            title="Payment Cancelled or Interrupted"
            message={paymentError}
            preservedItemsCount={cart.length}
            onRetry={() => setPaymentError(null)}
            onSecondaryAction={() => openFulfillmentModal()}
            secondaryLabel="Switch Delivery / Takeaway"
          />
        )}

        <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-charred text-cream rounded-xl border border-basil/60 p-5 flex items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-lg bg-surface-container text-charred flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg text-basil" aria-hidden="true">
                    verified
                  </span>
                </div>
                <div>
                  <p className="font-headline text-title-lg text-cream">Oasis Pizza Box Quality Seal</p>
                  <p className="font-body text-body-sm text-cream/80">
                    Tamper-evident craft box sealed fresh out of the 878°F oven upon payment.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-basil text-on-success font-label text-label-sm uppercase shrink-0">Ready</span>
            </div>

            <div className="p-6 sm:p-8 rounded-xl bg-surface-container border border-espresso/25 shadow-md space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-espresso/15 pb-3">
                <h2 className="font-headline text-headline-md text-charred flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-ember" />
                  {mode === "takeaway" && selectedOutlet
                    ? `Pickup & Contact Details (${selectedOutlet.name})`
                    : mode === "takeaway"
                      ? "Takeaway Details"
                      : "Delivery Details"}
                </h2>
                <div className="inline-flex rounded-full bg-charred p-1">
                  <button
                    type="button"
                    onClick={() => setMode("delivery")}
                    className={`px-3.5 py-1 rounded-full font-label text-label-sm transition-colors ${mode === "delivery" ? "bg-ember text-on-primary" : "text-cream hover:text-cheese"}`}
                  >
                    Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("takeaway")}
                    className={`px-3.5 py-1 rounded-full font-label text-label-sm transition-colors ${mode === "takeaway" ? "bg-ember text-on-primary" : "text-cream hover:text-cheese"}`}
                  >
                    Takeaway
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Street Address &amp; Flat / House No. *</label>
                  <input
                    type="text"
                    name="street"
                    required
                    value={form.street}
                    onChange={onChange}
                    placeholder="e.g. 92/206, VOC Nagar, Attur"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>City *</label>
                    <input type="text" name="city" required value={form.city} onChange={onChange} placeholder="Attur, Salem" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>State *</label>
                    <input type="text" name="state" required value={form.state} onChange={onChange} placeholder="Tamil Nadu" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Postal Code *</label>
                    <input
                      type="text"
                      name="postalCode"
                      required
                      value={form.postalCode}
                      onChange={onChange}
                      placeholder="e.g. 636102"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={`${labelClass} flex items-center gap-1.5`}>
                    <Phone className="w-3.5 h-3.5 text-crimson" />
                    <span>Contact Phone Number *</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={form.phone}
                    onChange={onChange}
                    placeholder="e.g. 8667468455"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={`${labelClass} flex items-center gap-1.5`}>
                    <FileText className="w-3.5 h-3.5 text-burgundy" />
                    <span>Preparation or Delivery Notes (Optional)</span>
                  </label>
                  <textarea
                    name="instructions"
                    rows={2}
                    value={form.instructions}
                    onChange={onChange}
                    placeholder="e.g. Extra oregano, ring doorbell, call on arrival"
                    className="w-full px-4 py-2.5 rounded-lg bg-pearl border border-burgundy/25 text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-xl bg-obsidian border border-burgundy/50 text-xs text-pearl space-y-2 shadow-warm-md">
              <div className="flex items-center gap-2 font-bold text-sm text-champagne">
                <ShieldCheck className="w-4 h-4 text-basil" />
                <span>Razorpay Test Mode Environment</span>
              </div>
              <p className="leading-relaxed text-alabaster/90">
                This checkout runs in <strong className="text-champagne">Razorpay Test Mode</strong>. No real payment instruments are
                charged; you may use Razorpay test credentials inside the popup to verify signature validation and inventory updates.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <div className="p-6 sm:p-7 rounded-xl bg-alabaster border border-burgundy/25 shadow-hearth-card space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-burgundy/15 pb-3">
                <h2 className="font-serif text-xl font-black text-obsidian">Order Summary</h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-basil text-pearl text-[10px] font-black uppercase">
                  {deliveryFee === 0 ? "Free Delivery Unlocked" : "Server Verified"}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-pearl border border-burgundy/20 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-bold text-obsidian">
                  {mode === "delivery" ? <Truck className="w-4 h-4 text-crimson" /> : <Store className="w-4 h-4 text-crimson" />}
                  {mode === "delivery" ? "Doorstep Delivery" : "Kitchen Takeaway"}
                </span>
                <span className="text-[11px] font-semibold text-burgundy">{cart.reduce((n, x) => n + x.quantity, 0)} items</span>
              </div>
              <div className="max-h-64 overflow-y-auto pr-1 space-y-3 divide-y divide-burgundy/15">
                {cart.map((item) => (
                  <div key={item.cartItemId} className="pt-3 first:pt-0 space-y-1 text-xs">
                    <div className="flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${item.type === "custom" ? "bg-obsidian text-champagne" : "bg-burgundy text-pearl"}`}
                          >
                            {item.type === "custom" ? "Custom Pie" : "Signature"}
                          </span>
                          <span className="font-bold text-obsidian">
                            {item.quantity}x {item.name}
                          </span>
                        </div>
                      </div>
                      <span className="font-serif font-black text-sm text-obsidian shrink-0 tabular-nums">
                        ₹{(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                    <p className="text-[11px] text-charcoal/80 leading-snug">
                      {item.base.name} • {item.sauce.name} • {item.cheese.name}
                    </p>
                    {item.veggies.length > 0 && (
                      <p className="text-[11px] text-charcoal/90 font-medium">Toppings: {item.veggies.map((v) => v.name).join(", ")}</p>
                    )}
                  </div>
                ))}
              </div>
              <div className="space-y-2 pt-4 border-t border-burgundy/15 text-xs text-charcoal/85">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-obsidian font-bold tabular-nums">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (5%)</span>
                  <span className="text-obsidian font-bold tabular-nums">₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  {deliveryFee === 0 ? (
                    <span className="text-basil font-extrabold uppercase text-[11px]">FREE</span>
                  ) : (
                    <span className="text-obsidian font-bold tabular-nums">₹{deliveryFee.toFixed(2)}</span>
                  )}
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-burgundy/20 text-sm font-bold text-obsidian">
                  <span className="font-serif text-base font-black">Server-Verified Total</span>
                  <span className="font-serif text-2xl font-black text-crimson tabular-nums">₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>
              <button
                type="submit"
                disabled={isProcessing || !!success}
                className="w-full py-4 px-5 rounded-full bg-crimson hover:bg-burgundy disabled:opacity-50 text-pearl font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-crimson-glow hover:scale-[1.02] active:scale-95 transition-all"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-pearl border-t-transparent rounded-full animate-spin" />
                    <span>Processing Razorpay Payment...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5 text-pearl" />
                    <span>Pay ₹{grandTotal.toFixed(2)} via Razorpay (Test)</span>
                  </>
                )}
              </button>
              <div className="flex items-center justify-center gap-4 text-[11px] text-charcoal/80 pt-2 border-t border-burgundy/15">
                <span className="flex items-center gap-1 font-bold text-basil">
                  <CircleCheck className="w-3.5 h-3.5" />
                  Atomic Inventory
                </span>
                <span className="flex items-center gap-1 font-bold text-basil">
                  <CircleCheck className="w-3.5 h-3.5" />
                  HMAC SHA-256 Verified
                </span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <Checkout />
    </ProtectedRoute>
  );
}
