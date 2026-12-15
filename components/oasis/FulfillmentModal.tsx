"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, Store, X } from "lucide-react";
import { useFulfillment, type DeliveryAddress, type FulfillmentMode } from "@/lib/oasis/providers";

const inputCls =
  "w-full px-4 py-2.5 rounded-lg bg-surface border border-espresso/25 text-xs text-charred placeholder:text-espresso/60 focus:outline-none focus:border-ember";
const labelCls = "block text-xs font-label text-espresso uppercase mb-1";

export default function FulfillmentModal() {
  const {
    mode,
    setMode,
    selectedOutlet,
    setSelectedOutlet,
    configuredOutlets,
    deliveryAddress,
    updateDeliveryAddress,
    isFulfillmentModalOpen,
    closeFulfillmentModal,
  } = useFulfillment();
  const [tab, setTab] = useState<FulfillmentMode>(mode);
  const [draft, setDraft] = useState<DeliveryAddress>(deliveryAddress);

  // The original keeps local state seeded once from the (synchronously persisted) context.
  // Our provider hydrates from localStorage after mount, so seed on the first open instead.
  const seeded = useRef(false);
  useEffect(() => {
    if (isFulfillmentModalOpen && !seeded.current) {
      seeded.current = true;
      setTab(mode);
      setDraft(deliveryAddress);
    }
  }, [isFulfillmentModalOpen, mode, deliveryAddress]);

  if (!isFulfillmentModalOpen) return null;

  const confirm = (e: React.SyntheticEvent) => {
    e.preventDefault();
    setMode(tab);
    if (tab === "delivery") updateDeliveryAddress(draft);
    closeFulfillmentModal();
  };

  const tabCls = (active: boolean) =>
    `py-2.5 px-4 rounded-lg text-xs sm:text-sm font-label flex items-center justify-center gap-2 transition-colors duration-state-change ${active ? "bg-ember text-on-primary shadow-ember-glow" : "text-espresso hover:text-charred"}`;

  const content = (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Order fulfillment mode and delivery details"
        className="fixed inset-0 z-[120] flex items-center justify-center p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeFulfillmentModal}
          className="fixed inset-0 bg-obsidian/75 backdrop-blur-md"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          data-lenis-prevent
          className="relative w-full max-w-xl bg-alabaster rounded-2xl border-2 border-burgundy/40 shadow-hearth-card overflow-hidden z-10 flex flex-col max-h-[90dvh] my-auto"
        >
          <div className="p-5 sm:p-6 bg-obsidian text-pearl border-b border-burgundy/45 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-crimson border border-champagne/50 p-0.5 shadow-crimson-glow overflow-hidden shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/oasis-logo.svg" alt="Oasis Pizza" className="w-full h-full object-cover rounded-full" />
              </div>
              <div className="min-w-0">
                <h3 className="font-headline text-xl font-bold text-pearl">Order Fulfillment</h3>
                <p className="text-xs text-alabaster/80 truncate sm:whitespace-normal">
                  Select how you would like to receive your wood-fired pizza
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeFulfillmentModal}
              aria-label="Close fulfillment modal"
              className="p-2 rounded-full bg-charcoal text-pearl hover:text-champagne hover:bg-crimson border border-burgundy/40 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 pb-2">
            <div className="grid grid-cols-2 p-1.5 rounded-xl bg-surface border border-espresso/20">
              <button type="button" onClick={() => setTab("delivery")} className={tabCls(tab === "delivery")}>
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  two_wheeler
                </span>
                <span>Delivery</span>
              </button>
              <button type="button" onClick={() => setTab("takeaway")} className={tabCls(tab === "takeaway")}>
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  storefront
                </span>
                <span>Takeaway / Pickup</span>
              </button>
            </div>
          </div>

          <div className="p-6 overflow-y-auto space-y-5">
            {tab === "delivery" ? (
              <form id="fulfillment-form" onSubmit={confirm} className="space-y-4">
                <div className="p-3.5 rounded-xl bg-cheese/20 border border-cheese/50 flex items-center gap-3">
                  <Clock className="w-5 h-5 text-charred shrink-0" />
                  <p className="text-xs text-charred font-medium">
                    Directly prepared and dispatched to your address. Free delivery on orders over ₹500!
                  </p>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={labelCls}>Street Address &amp; Apt / Flat</label>
                    <input
                      type="text"
                      required
                      value={draft.street}
                      onChange={(e) => setDraft({ ...draft, street: e.target.value })}
                      placeholder="e.g. 92/206, VOC Nagar, Attur"
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>City</label>
                      <input
                        type="text"
                        required
                        value={draft.city}
                        onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                        placeholder="Attur, Salem"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Postal Code (PIN)</label>
                      <input
                        type="text"
                        required
                        value={draft.postalCode}
                        onChange={(e) => setDraft({ ...draft, postalCode: e.target.value })}
                        placeholder="636102"
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Contact Phone</label>
                    <input
                      type="tel"
                      required
                      value={draft.phone}
                      onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                      placeholder="8667468455"
                      className={inputCls}
                    />
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                {configuredOutlets.length === 0 ? (
                  <div className="p-6 rounded-xl bg-surface border border-espresso/20 text-center space-y-3">
                    <Store className="w-10 h-10 text-espresso mx-auto opacity-75" />
                    <h4 className="font-headline font-bold text-base text-charred">Pickup Location Information Unavailable</h4>
                    <p className="text-xs text-espresso leading-relaxed max-w-sm mx-auto">
                      Physical pickup outlets are currently not configured for online order collection. Please select{" "}
                      <strong>Delivery</strong> to have your order brought directly to your address.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab("delivery")}
                      className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ember hover:bg-rust text-on-primary hover:text-cream font-label text-xs shadow-ember-glow transition-colors duration-state-change"
                    >
                      <span>Switch to Delivery</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="text-xs font-label text-espresso uppercase tracking-wider">Select Kitchen for Pickup:</p>
                    {configuredOutlets.map((o) => {
                      const selected = selectedOutlet?.id === o.id;
                      return (
                        <div
                          key={o.id}
                          onClick={() => setSelectedOutlet(o)}
                          className={`p-4 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-3 ${selected ? "bg-surface border-ember shadow-sm" : "bg-surface/75 border-espresso/20 hover:border-ember/50"}`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-headline font-bold text-sm text-charred">{o.name}</span>
                              {o.neighborhood && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] bg-cheese text-on-warning font-bold">{o.neighborhood}</span>
                              )}
                            </div>
                            <p className="text-xs text-espresso">
                              {o.address}, {o.city}
                            </p>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 ${selected ? "border-ember bg-ember" : "border-espresso/30"}`}
                          >
                            {selected && <div className="w-2 h-2 rounded-full bg-cream" />}
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="p-4 sm:p-6 bg-pearl border-t border-burgundy/20 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={closeFulfillmentModal}
              className="px-4 py-2.5 rounded-full border border-burgundy/30 text-xs font-label text-obsidian hover:bg-alabaster transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirm}
              className="px-6 py-2.5 rounded-full bg-crimson hover:bg-burgundy text-pearl text-xs font-label flex items-center gap-2 shadow-crimson-glow transition-colors duration-state-change"
            >
              <span>Confirm {tab === "delivery" ? "Delivery Address" : "Fulfillment"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return typeof document !== "undefined" ? createPortal(content, document.body) : null;
}
