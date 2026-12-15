"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowRight, Bike, Box, ChefHat, CircleCheck, Flame, Package, Receipt, RotateCcw, ShieldCheck, Store } from "lucide-react";
import { Order, useStore } from "@/lib/store";
import { inr } from "@/lib/data";

const STAGES = (mode: Order["mode"]) => [
  { at: 0, label: "Order Received", icon: Receipt, note: "Payment verified · ticket printed at the pass" },
  { at: 25, label: "Hand-Stretching", icon: ChefHat, note: "48h dough pressed by fingertip on marble" },
  { at: 70, label: "In the 878°F Oven", icon: Flame, note: "90 seconds on the oak-fired brick deck" },
  { at: 120, label: "Boxed & Sealed", icon: Box, note: "Quality seal applied to your craft box" },
  mode === "delivery"
    ? { at: 170, label: "Out for Delivery", icon: Bike, note: "Rider on the way · insulated hot bag" }
    : { at: 170, label: "Ready for Pickup", icon: Store, note: "Collect at Attur Kitchen counter" },
  { at: 300, label: mode === "delivery" ? "Delivered" : "Picked Up", icon: CircleCheck, note: "Enjoy your wood-fired feast!" },
];

function OrdersInner() {
  const { orders, ready, addProduct, setCartOpen } = useStore();
  const params = useSearchParams();
  const placed = params.get("placed");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (ready && orders.length === 0) {
    return (
      <div className="wrap checkout-empty">
        <Package size={44} />
        <h1 className="serif-h">No orders yet</h1>
        <p>Your live order tracker will appear here once you fire your first pie.</p>
        <div className="row-gap">
          <Link href="/menu" className="btn btn-red">Order Now <ArrowRight size={14} /></Link>
          <Link href="/builder" className="btn btn-outline-dark">Build Custom Pizza</Link>
        </div>
      </div>
    );
  }

  const reorder = (o: Order) => {
    // Only catalog items can be reordered directly; custom pies need rebuilding.
    let n = 0;
    o.lines.forEach((l) => {
      const id = l.key.startsWith("p:") ? l.key.split(":")[1] : null;
      if (id) { addProduct(id, l.qty, l.key.split(":")[2] || undefined, true); n += l.qty; }
    });
    if (n) setCartOpen(true);
  };

  return (
    <div className="wrap">
      <div className="co-head">
        <div>
          <h1 className="serif-h">My Orders</h1>
          <p>Live tracker for every pie fired at the Attur hearth.</p>
        </div>
        <Link href="/menu" className="btn btn-red sm">New Order <ArrowRight size={12} /></Link>
      </div>
      {placed && (
        <div className="placed-banner">
          <CircleCheck size={20} />
          <div>
            <strong>Order {placed} confirmed!</strong>
            <small>Payment signature verified with HMAC-SHA-256. Your pies are being stretched now.</small>
          </div>
        </div>
      )}
      <div className="orders">
        {orders.map((o) => {
          const stages = STAGES(o.mode);
          const elapsed = (now - o.createdAt) / 1000;
          const cur = stages.reduce((acc, s, i) => (elapsed >= s.at ? i : acc), 0);
          const pct = (cur / (stages.length - 1)) * 100;
          const done = cur === stages.length - 1;
          const eta = Math.max(0, Math.ceil((stages[stages.length - 1].at - elapsed) / 60));
          return (
            <article key={o.id} className={`order-card ${o.id === placed ? "highlight" : ""}`}>
              <div className="oc-head">
                <div>
                  <span className="mono-label red">{o.mode === "delivery" ? "Doorstep Delivery" : "Takeaway Pickup"}</span>
                  <h3>{o.id}</h3>
                  <small>{new Date(o.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · {o.method} · {o.paymentId}</small>
                </div>
                <div className="oc-amt">
                  <strong>{inr(o.totals.total)}</strong>
                  <span className={done ? "chip-green" : "chip-red"}>{done ? stages[stages.length - 1].label : `ETA ~${eta} min`}</span>
                </div>
              </div>
              <div className="tracker">
                <div className="tracker-bar"><div style={{ width: `${pct}%` }} /></div>
                <div className="tracker-steps">
                  {stages.map((s, i) => {
                    const Icon = s.icon;
                    return (
                      <div key={s.label} className={`ts ${i < cur ? "done" : ""} ${i === cur ? "cur" : ""}`}>
                        <span className="ts-dot"><Icon size={14} /></span>
                        <strong>{s.label}</strong>
                        {i === cur && <small>{s.note}</small>}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="oc-body">
                <ul>
                  {o.lines.map((l) => (
                    <li key={l.key}>
                      <span className="tag-burgundy">{l.tag}</span> {l.qty}× {l.title}
                      <em>{inr(l.total)}</em>
                    </li>
                  ))}
                </ul>
                <div className="oc-side">
                  {o.mode === "delivery" && o.address.street && (
                    <p><Bike size={12} /> {o.address.street}, {o.address.city} {o.address.postal}</p>
                  )}
                  <p><ShieldCheck size={12} /> Signature {o.signature}…</p>
                  <div className="sum-row"><span>Subtotal</span><span>{inr(o.totals.subtotal)}</span></div>
                  {o.totals.discount > 0 && <div className="sum-row green"><span>Discount</span><span>−{inr(o.totals.discount)}</span></div>}
                  <div className="sum-row"><span>GST</span><span>{inr(o.totals.gst)}</span></div>
                  <div className="sum-row"><span>Delivery</span><span>{o.totals.delivery ? inr(o.totals.delivery) : "FREE"}</span></div>
                  <button className="btn btn-outline-dark sm" onClick={() => reorder(o)}><RotateCcw size={12} /> Reorder</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <div className="page-light">
      <Suspense fallback={<div className="wrap" style={{ minHeight: 400 }} />}>
        <OrdersInner />
      </Suspense>
    </div>
  );
}
