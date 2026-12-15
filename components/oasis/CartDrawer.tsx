"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronRight, Minus, Plus, ShieldCheck, Store, Trash2, Truck, X } from "lucide-react";
import { scrollToTop, useCart, useFulfillment } from "@/lib/oasis/providers";

const FREE_DELIVERY_THRESHOLD = 500;

export default function CartDrawer() {
  const {
    cart,
    isCartDrawerOpen,
    closeCartDrawer,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    tax,
    deliveryFee,
    grandTotal,
    itemCount,
  } = useCart();
  const { mode, selectedOutlet, deliveryAddress, openFulfillmentModal } = useFulfillment();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const N = FREE_DELIVERY_THRESHOLD;
  const pct = Math.min(100, Math.round((subtotal / N) * 100));
  const remaining = Math.max(0, N - subtotal);
  const goCheckout = () => {
    closeCartDrawer();
    router.push("/checkout");
  };

  const content = (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <div className="fixed inset-0 z-[120] overflow-hidden select-none" data-lenis-prevent>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCartDrawer}
            className="absolute inset-0 bg-obsidian/75 backdrop-blur-md transition-opacity"
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Your pizza cart drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="w-screen max-w-md bg-pearl text-obsidian shadow-hearth-card flex flex-col border-l border-burgundy/40 max-h-[100dvh]"
            >
              <div className="p-4 sm:p-5 bg-obsidian border-b border-burgundy/45 flex items-center justify-between gap-2 text-pearl">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      closeCartDrawer();
                      router.push("/");
                      scrollToTop();
                    }}
                    aria-label="Oasis Pizza Home"
                    className="w-10 h-10 rounded-full bg-crimson border border-champagne/50 p-0.5 shadow-crimson-glow overflow-hidden shrink-0 hover:scale-105 transition-transform"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/oasis-logo.svg" alt="Oasis Pizza" className="w-full h-full object-cover rounded-full" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="font-headline text-lg font-bold text-pearl truncate">Your Pizza Order</h2>
                      <span className="px-2 py-0.5 rounded-full text-[11px] bg-crimson text-pearl font-black shrink-0 tabular-nums">{itemCount}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        closeCartDrawer();
                        openFulfillmentModal();
                      }}
                      className="text-[11px] text-champagne hover:text-pearl font-bold flex items-center gap-1 transition-colors mt-0.5 truncate max-w-full"
                    >
                      {mode === "delivery" ? (
                        <Truck className="w-3 h-3 text-crimson shrink-0" />
                      ) : (
                        <Store className="w-3 h-3 text-crimson shrink-0" />
                      )}
                      <span className="truncate">
                        {mode === "delivery"
                          ? deliveryAddress.street
                            ? `Delivering to ${deliveryAddress.street}`
                            : "Set Delivery Address"
                          : selectedOutlet
                            ? `Pickup at ${selectedOutlet.name}`
                            : "Takeaway Order"}
                      </span>
                      <ChevronRight className="w-3 h-3 shrink-0" />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeCartDrawer}
                  className="p-2 rounded-full text-alabaster hover:text-champagne hover:bg-charcoal transition-colors shrink-0"
                  aria-label="Close cart drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-4 py-3 bg-alabaster border-b border-burgundy/20">
                <div className="flex items-center justify-between text-xs font-bold text-obsidian mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Truck className={`w-3.5 h-3.5 ${subtotal >= N ? "text-basil" : "text-crimson"}`} />
                    {subtotal >= N ? (
                      <span className="text-basil font-extrabold">You unlocked FREE Delivery!</span>
                    ) : (
                      <span className="text-charcoal/85">
                        Add <strong className="text-burgundy">₹{remaining}</strong> more for FREE Delivery
                      </span>
                    )}
                  </span>
                  <span className="tabular-nums font-mono text-[11px] text-charcoal/80">{pct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-pearl overflow-hidden border border-burgundy/20">
                  <motion.div
                    className={`h-full ${subtotal >= N ? "bg-basil" : "bg-crimson"}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface">
                {cart.length === 0 ? (
                  <div className="py-16 text-center space-y-4">
                    <div className="w-20 h-20 rounded-full bg-surface-container border border-espresso/25 flex items-center justify-center mx-auto text-3xl text-ember">
                      <span className="material-symbols-outlined text-4xl" aria-hidden="true">
                        local_pizza
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-headline font-bold text-xl text-charred">Your order box is empty</p>
                      <p className="text-xs text-espresso max-w-xs mx-auto leading-relaxed">
                        Explore our wood-fired signature pizzas or craft your own custom combination!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        closeCartDrawer();
                        router.push("/menu");
                      }}
                      className="px-6 py-3 rounded-full bg-ember hover:bg-rust text-on-primary hover:text-cream text-xs font-label shadow-ember-glow transition-colors duration-state-change"
                    >
                      Explore Signature Menu
                    </button>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="p-3.5 sm:p-4 rounded-xl bg-surface-container border border-espresso/20 hover:border-ember transition-colors space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            {item.type === "custom" ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-label uppercase bg-charred text-cheese">Custom Pie</span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-label uppercase bg-basil text-on-success">Signature</span>
                            )}
                            <h4 className="font-headline font-bold text-sm text-charred leading-tight truncate">{item.name}</h4>
                          </div>
                          <p className="text-[11px] text-espresso line-clamp-1 font-medium">
                            {item.base.name} • {item.sauce.name} • {item.cheese.name}
                            {item.veggies.length > 0 && ` • +${item.veggies.length} toppings`}
                          </p>
                        </div>
                        <span className="font-headline font-bold text-base text-charred shrink-0 tabular-nums">
                          ₹{item.unitPrice * item.quantity}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-espresso/15">
                        <span className="text-[11px] font-semibold text-espresso">₹{item.unitPrice} each</span>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center border border-espresso/25 rounded-full bg-surface overflow-hidden">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                              className="p-1.5 text-espresso hover:text-ember transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-extrabold text-charred tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                              className="p-1.5 text-espresso hover:text-ember transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.cartItemId)}
                            className="p-1.5 rounded-full text-espresso hover:text-rust hover:bg-surface transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-4 sm:p-5 bg-surface-container border-t border-espresso/25 space-y-3.5">
                  <div className="space-y-1.5 text-xs text-espresso">
                    <div className="flex justify-between">
                      <span>Item Subtotal</span>
                      <span className="font-bold text-charred tabular-nums">₹{subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Taxes &amp; GST (5%)</span>
                      <span className="font-bold text-charred tabular-nums">₹{tax}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Fee</span>
                      {deliveryFee === 0 ? (
                        <span className="font-extrabold text-basil">FREE</span>
                      ) : (
                        <span className="font-bold text-charred tabular-nums">₹{deliveryFee}</span>
                      )}
                    </div>
                    <div className="pt-2.5 border-t border-espresso/20 flex justify-between items-baseline">
                      <span className="font-headline text-base font-bold text-charred">To Pay</span>
                      <span className="font-headline text-xl font-black text-ember tabular-nums">₹{grandTotal}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={goCheckout}
                    className="w-full py-3.5 px-5 rounded-full bg-ember hover:bg-rust text-on-primary hover:text-cream font-label text-label-lg flex items-center justify-between shadow-ember-glow transition-colors duration-state-change"
                  >
                    <span>Proceed to Checkout</span>
                    <span className="flex items-center gap-1.5 font-headline text-base tabular-nums">
                      ₹{grandTotal}
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>
                  <div className="flex items-center justify-between text-[11px] text-espresso">
                    <button type="button" onClick={clearCart} className="font-bold hover:text-rust transition-colors">
                      Clear Cart
                    </button>
                    <span className="flex items-center gap-1 text-basil font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Secure Razorpay Checkout
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );

  return mounted ? createPortal(content, document.body) : null;
}
