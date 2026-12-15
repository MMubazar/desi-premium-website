"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Minus, Plus, ShieldCheck, Trash2, Truck } from "lucide-react";
import { useCart } from "@/lib/oasis/providers";

export default function CartPage() {
  const { cart, updateQuantity, removeItem, clearCart, subtotal, tax, deliveryFee, grandTotal } = useCart();
  const router = useRouter();
  const threshold = 500;
  const progress = Math.min(100, Math.round((subtotal / threshold) * 100));
  const remaining = Math.max(0, threshold - subtotal);

  if (cart.length === 0) {
    return (
      <div className="bg-surface text-on-surface min-h-[calc(100vh-140px)] py-16 flex items-center justify-center px-4">
        <div className="max-w-lg w-full py-12 px-6 rounded-xl bg-surface-container border border-espresso/20 shadow-hearth-card text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-charred border border-cheese/45 flex items-center justify-center mx-auto text-3xl text-cheese">
            <span className="material-symbols-outlined text-4xl" aria-hidden="true">
              local_pizza
            </span>
          </div>
          <div className="space-y-2">
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-md text-charred">Your Cart is Empty</h1>
            <p className="font-body text-body-sm text-espresso max-w-md mx-auto">
              You haven&apos;t added any wood-fired pizzas yet. Browse our signature catalog or craft your custom pie in the 4-step studio.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/menu"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-ember hover:bg-rust text-on-primary hover:text-cream font-label text-label-lg shadow-ember-glow transition-colors duration-state-change"
            >
              Explore Signature Menu
            </Link>
            <Link
              href="/builder"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-charred hover:bg-espresso text-cream font-label text-label-lg transition-colors duration-state-change"
            >
              Launch 4-Step Builder
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface text-on-surface pb-16 min-h-[calc(100vh-140px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-espresso/20">
          <div>
            <span className="font-label text-label-sm uppercase text-ember block mb-1">Wood-Fired Order Queue</span>
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-charred">Your Pizza Cart</h1>
            <p className="font-body text-body-sm text-espresso mt-1">Review your handcrafted pizzas before proceeding to Razorpay checkout.</p>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs text-rust hover:text-ember font-label uppercase inline-flex items-center gap-1.5 self-start sm:self-auto px-4 py-2 rounded-full bg-surface-container border border-rust/30 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Cart</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="p-5 rounded-xl bg-surface-container border border-espresso/20 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-charred font-bold">
                  <Truck className={`w-4 h-4 ${remaining === 0 ? "text-basil" : "text-ember"}`} />
                  {remaining > 0 ? (
                    <span>
                      Add <strong className="text-rust">₹{remaining}</strong> more to unlock FREE Delivery!
                    </span>
                  ) : (
                    <span className="text-basil font-extrabold">Free Delivery Unlocked on this Order!</span>
                  )}
                </span>
                <span className="font-label font-bold text-espresso tabular-nums">{progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface overflow-hidden border border-espresso/20">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${remaining === 0 ? "bg-basil" : "bg-ember"}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {cart.map((item) => (
              <div
                key={item.cartItemId}
                className="p-5 sm:p-6 rounded-xl bg-surface-container border border-espresso/20 hover:border-ember transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="font-headline text-title-lg text-charred">{item.name}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-label uppercase ${item.type === "custom" ? "bg-charred text-cheese" : "bg-basil text-on-success"}`}
                    >
                      {item.type === "custom" ? "Custom Pie" : "Signature"}
                    </span>
                  </div>
                  <div className="font-body text-body-sm text-espresso space-y-1">
                    <p>
                      <span className="text-charred font-semibold">Crust:</span> {item.base.name} ·{" "}
                      <span className="text-charred font-semibold">Sauce:</span> {item.sauce.name} ·{" "}
                      <span className="text-charred font-semibold">Cheese:</span> {item.cheese.name}
                    </p>
                    {item.veggies.length > 0 && (
                      <p>
                        <span className="text-charred font-semibold">Toppings:</span> {item.veggies.map((v) => v.name).join(", ")}
                      </p>
                    )}
                  </div>
                  <div className="text-xs text-espresso font-bold tabular-nums">₹{item.unitPrice} each</div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-espresso/15">
                  <div className="flex items-center gap-1.5 bg-surface p-1 rounded-full border border-espresso/25">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                      className="w-8 h-8 rounded-full bg-surface-container hover:bg-charred text-charred hover:text-cream flex items-center justify-center transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 font-headline font-bold text-sm text-charred tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      className="w-8 h-8 rounded-full bg-surface-container hover:bg-charred text-charred hover:text-cream flex items-center justify-center transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-right min-w-[85px]">
                    <span className="font-headline text-xl font-black text-charred block tabular-nums">₹{item.unitPrice * item.quantity}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.cartItemId)}
                    className="p-2 rounded-full text-espresso hover:text-rust hover:bg-surface transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="p-6 sm:p-7 rounded-xl bg-surface-container border-2 border-espresso/30 shadow-hearth-card space-y-5">
              <div className="flex items-center justify-between border-b border-espresso/20 pb-3">
                <h2 className="font-headline text-title-lg text-charred">Order Summary</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-basil text-on-success font-label text-label-sm">Server Ready</span>
              </div>
              <div className="space-y-3 text-sm border-b border-espresso/20 pb-4">
                <div className="flex justify-between text-espresso">
                  <span>Subtotal</span>
                  <span className="font-bold text-charred tabular-nums">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-espresso">
                  <span>GST (5%)</span>
                  <span className="font-bold text-charred tabular-nums">₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-espresso">
                  <span>Delivery Fee</span>
                  {deliveryFee === 0 ? (
                    <span className="font-extrabold text-basil uppercase text-xs">FREE</span>
                  ) : (
                    <span className="font-bold text-charred tabular-nums">₹{deliveryFee.toFixed(2)}</span>
                  )}
                </div>
              </div>
              <div className="flex justify-between items-baseline pt-1">
                <span className="font-label text-label-lg text-charred">Grand Total</span>
                <span className="font-headline text-3xl font-black text-ember tabular-nums">₹{grandTotal.toFixed(2)}</span>
              </div>
              <button
                type="button"
                onClick={() => router.push("/checkout")}
                className="w-full py-3.5 px-6 rounded-full bg-ember hover:bg-rust text-on-primary hover:text-cream font-label text-label-lg flex items-center justify-center gap-2 shadow-ember-glow transition-colors duration-state-change"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-basil font-bold pt-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Razorpay Sandbox · Atomic Stock Check</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
