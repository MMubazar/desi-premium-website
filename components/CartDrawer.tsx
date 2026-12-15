"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowRight, MapPin, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { FREE_DELIVERY_THRESHOLD, inr } from "@/lib/data";
import { LogoMark } from "./Logo";

export default function CartDrawer() {
  const { cartOpen, setCartOpen, totals, setQty, removeLine, mode, setFulfillmentOpen, fulfillmentSet, address } = useStore();
  const router = useRouter();

  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [cartOpen, setCartOpen]);

  const pct = Math.min(100, (totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100);
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - totals.subtotal);
  const addrLabel = fulfillmentSet
    ? mode === "takeaway"
      ? "Takeaway · Attur Kitchen"
      : address.street
        ? address.street
        : "Set Delivery Address"
    : "Set Delivery Address";

  return (
    <div className={`drawer-wrap ${cartOpen ? "open" : ""}`} aria-hidden={!cartOpen}>
      <div className="backdrop" onClick={() => setCartOpen(false)} />
      <aside className="drawer" role="dialog" aria-label="Your Pizza Order">
        <div className="drawer-head">
          <LogoMark size={34} />
          <div className="drawer-title">
            <h3>
              Your Pizza Order <span className="badge-count">{totals.itemCount}</span>
            </h3>
            <button className="link-red" onClick={() => setFulfillmentOpen(true)}>
              <MapPin size={11} /> {addrLabel} ›
            </button>
          </div>
          <button className="icon-btn" onClick={() => setCartOpen(false)} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-progress">
          <div className="dp-row">
            <span>
              <Truck size={12} />{" "}
              {totals.freeDelivery
                ? "You unlocked FREE Delivery!"
                : totals.subtotal === 0
                  ? `Add ${inr(FREE_DELIVERY_THRESHOLD)} for FREE delivery`
                  : `Add ${inr(remaining)} more for FREE delivery`}
            </span>
            <span>{Math.round(pct)}%</span>
          </div>
          <div className="bar">
            <div className="bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="drawer-body">
          {totals.lines.length === 0 && (
            <div className="empty">
              <ShoppingBag size={36} />
              <p>Your hearth is waiting.</p>
              <small>Add a wood-fired pie to start your order.</small>
              <button className="btn btn-red" onClick={() => { setCartOpen(false); router.push("/menu"); }}>
                Browse Menu <ArrowRight size={14} />
              </button>
            </div>
          )}
          {totals.lines.map((l) => (
            <div className="cart-item" key={l.key}>
              <div className="ci-top">
                <span className={`tag-green tag-${l.tag.toLowerCase()}`}>{l.tag}</span>
                <strong>{l.title}</strong>
                <span className="ci-total">{inr(l.total)}</span>
              </div>
              <p className="ci-detail">{l.detail}</p>
              <p className="ci-top-list">Toppings: {l.toppings}</p>
              <div className="ci-bottom">
                <span>{inr(l.unit)} each</span>
                <div className="stepper">
                  <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Decrease">
                    <Minus size={12} />
                  </button>
                  <span>{l.qty}</span>
                  <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase">
                    <Plus size={12} />
                  </button>
                </div>
                <button className="icon-btn sm" onClick={() => removeLine(l.key)} aria-label="Remove">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {totals.lines.length > 0 && (
          <div className="drawer-foot">
            <div className="sum-row"><span>Item Subtotal</span><span>{inr(totals.subtotal)}</span></div>
            {totals.discount > 0 && (
              <div className="sum-row green"><span>OASIS20 Discount</span><span>−{inr(totals.discount)}</span></div>
            )}
            <div className="sum-row"><span>Taxes & GST (5%)</span><span>{inr(totals.gst)}</span></div>
            <div className="sum-row">
              <span>Delivery Fee</span>
              <span className={totals.delivery === 0 ? "green" : ""}>{totals.delivery === 0 ? "FREE" : inr(totals.delivery)}</span>
            </div>
            <div className="sum-total"><span>To Pay</span><span>{inr(totals.total)}</span></div>
            <button
              className="btn btn-red btn-block btn-split"
              onClick={() => { setCartOpen(false); router.push("/checkout"); }}
            >
              <span>Proceed to Checkout</span>
              <span>{inr(totals.total)} →</span>
            </button>
            <div className="drawer-links">
              <button onClick={() => setCartOpen(false)}>Continue Shopping</button>
              <button onClick={() => { setCartOpen(false); router.push("/builder"); }}>+ Build Custom Pizza</button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
