"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight, Bike, CircleCheck, CreditCard, FlaskConical, Landmark, Lock, MapPin, Phone, ShieldCheck,
  ShoppingBag, StickyNote, Store, Ticket, Truck, X,
} from "lucide-react";
import { useStore, Order } from "@/lib/store";
import { KITCHEN, PROMO_CODE, inr } from "@/lib/data";
import { Totals } from "@/lib/pricing";

type Pending = {
  orderId: string;
  amountPaise: number;
  signature: string;
  totals: Totals;
  razorpay: { keyId: string; orderId: string } | null;
};

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const s = useStore();
  const router = useRouter();
  const [promoInput, setPromoInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  useEffect(() => {
    if (s.promo) setPromoInput(s.promo);
  }, [s.promo]);

  const t = s.totals;
  const delivery = s.mode === "delivery";

  const finalize = async (p: Pending, payload: Record<string, string>, method: string) => {
    const r = await fetch("/api/checkout/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: p.orderId, amountPaise: p.amountPaise, signature: p.signature, ...payload }),
    });
    const v = await r.json();
    if (!v.ok) throw new Error(v.error || "Payment verification failed");
    const { lines, ...rest } = p.totals;
    const order: Order = {
      id: p.orderId,
      createdAt: Date.now(),
      lines,
      totals: rest,
      mode: s.mode,
      address: s.address,
      paymentId: v.paymentId,
      method,
      signature: p.signature.slice(0, 16),
    };
    s.addOrder(order);
    s.clearCart();
    if (s.promo) s.setPromo(null);
    s.toast(`Payment verified · Order ${p.orderId} sent to the 878°F hearth`);
    router.push(`/orders?placed=${p.orderId}`);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart: s.cart, mode: s.mode, promo: s.promo, address: s.address }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not create order");
      const p = data as Pending;
      if (p.razorpay) {
        await loadRazorpay();
        const rz = new window.Razorpay!({
          key: p.razorpay.keyId,
          order_id: p.razorpay.orderId,
          amount: p.amountPaise,
          currency: "INR",
          name: "Oasis Pizza",
          description: `Order ${p.orderId}`,
          prefill: { contact: s.address.phone, name: s.userName },
          theme: { color: "#d61f45" },
          handler: (resp: Record<string, string>) => finalize(p, resp, "Razorpay").catch((x) => setErr(x.message)),
        });
        rz.open();
      } else {
        setPending(p);
      }
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (s.ready && t.lines.length === 0) {
    return (
      <div className="page-light">
        <div className="wrap checkout-empty">
          <ShoppingBag size={44} />
          <h1 className="serif-h">Your box is empty</h1>
          <p>Add a wood-fired pie or set your own table before checking out.</p>
          <div className="row-gap">
            <Link href="/menu" className="btn btn-red">Browse Menu <ArrowRight size={14} /></Link>
            <Link href="/builder" className="btn btn-outline-dark">Build Custom Pizza</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-light">
      <div className="wrap">
        <div className="co-head">
          <div>
            <h1 className="serif-h">Checkout & Fulfillment</h1>
            <p>Confirm your destination details and complete your test payment safely via Razorpay.</p>
          </div>
          <button className="pill pill-black" onClick={() => s.setFulfillmentOpen(true)}>
            {delivery ? <Truck size={12} /> : <Store size={12} />} Mode: {delivery ? "Doorstep Delivery" : "Takeaway Pickup"}{" "}
            <span className="red u">Change</span>
          </button>
        </div>

        <form className="co-grid" onSubmit={submit}>
          <div className="co-left">
            <div className="seal">
              <span className="seal-icon"><ShieldCheck size={18} /></span>
              <div>
                <strong>Oasis Pizza Box Quality Seal</strong>
                <small>Tamper-evident craft box sealed fresh out of the 878°F oven upon payment.</small>
              </div>
              <span className="chip-green">Ready</span>
            </div>

            <div className="card co-card">
              <div className="co-card-head">
                <h2><MapPin size={16} className="red" /> {delivery ? "Delivery Details" : "Pickup Details"}</h2>
                <div className="seg seg-black">
                  <button type="button" className={delivery ? "on" : ""} onClick={() => s.setMode("delivery")}><Bike size={11} /> Delivery</button>
                  <button type="button" className={!delivery ? "on" : ""} onClick={() => s.setMode("takeaway")}><Store size={11} /> Takeaway</button>
                </div>
              </div>

              {delivery ? (
                <>
                  <label className="lbl">Street Address & Flat / House No. *</label>
                  <input className="inp" required placeholder="e.g. 92/206, VOC Nagar, Attur" value={s.address.street} onChange={(e) => s.setAddress({ street: e.target.value })} />
                  <div className="grid3">
                    <div>
                      <label className="lbl">City *</label>
                      <input className="inp" required placeholder="Attur, Salem" value={s.address.city} onChange={(e) => s.setAddress({ city: e.target.value })} />
                    </div>
                    <div>
                      <label className="lbl">State *</label>
                      <input className="inp" required placeholder="Tamil Nadu" value={s.address.state} onChange={(e) => s.setAddress({ state: e.target.value })} />
                    </div>
                    <div>
                      <label className="lbl">Postal Code *</label>
                      <input className="inp" required placeholder="e.g. 636102" inputMode="numeric" pattern="\d{6}" title="6-digit PIN code" maxLength={6} value={s.address.postal} onChange={(e) => s.setAddress({ postal: e.target.value.replace(/\D/g, "") })} />
                    </div>
                  </div>
                </>
              ) : (
                <div className="kitchen-card on">
                  <div>
                    <strong>{KITCHEN.name} <span className="chip-gold">{KITCHEN.short}</span></strong>
                    <small>{KITCHEN.address}</small>
                    <small>Ready for pickup in ~18 minutes after payment</small>
                  </div>
                  <span className="radio on" />
                </div>
              )}
              <label className="lbl"><Phone size={11} className="red" /> Contact Phone Number *</label>
              <input className="inp" required placeholder="e.g. 8867488455" inputMode="tel" pattern="\+?\d[\d\s]{9,13}" title="10-digit phone number" value={s.address.phone} onChange={(e) => s.setAddress({ phone: e.target.value })} />
              <label className="lbl"><StickyNote size={11} className="red" /> Preparation or Delivery Notes (Optional)</label>
              <textarea className="inp" rows={3} placeholder="e.g. Extra oregano, ring doorbell, call on arrival" value={s.address.notes} onChange={(e) => s.setAddress({ notes: e.target.value })} />
            </div>

            <div className="test-env">
              <strong><FlaskConical size={14} /> Razorpay Test Mode Environment</strong>
              <p>
                This checkout runs in <b>Razorpay Test Mode</b>. No real payment instruments are charged; you may use Razorpay test
                credentials inside the popup to verify signature validation and inventory updates.
              </p>
            </div>
          </div>

          <aside className="card co-summary">
            <div className="cs-head">
              <h2 className="serif-h sm">Order Summary</h2>
              {t.freeDelivery && delivery && <span className="chip-green">Free Delivery Unlocked</span>}
            </div>
            <div className="cs-mode">
              <span>{delivery ? <Truck size={12} /> : <Store size={12} />} {delivery ? "Doorstep Delivery" : "Takeaway Pickup"}</span>
              <span>{t.itemCount} items</span>
            </div>
            <div className="cs-items">
              {t.lines.map((l) => (
                <div key={l.key} className="cs-item">
                  <div className="cs-row">
                    <span className="tag-burgundy">{l.tag}</span>
                    <strong>{l.qty}× {l.title}</strong>
                    <span>{inr(l.total)}</span>
                  </div>
                  <small>{l.detail}</small>
                  <small className="muted">Toppings: {l.toppings}</small>
                </div>
              ))}
            </div>
            <div className="promo-row">
              <Ticket size={13} />
              <input placeholder="Promo code" value={promoInput} onChange={(e) => setPromoInput(e.target.value.toUpperCase())} />
              {s.promo ? (
                <button type="button" onClick={() => { s.setPromo(null); setPromoInput(""); }}><X size={12} /> Remove</button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (promoInput === PROMO_CODE) { s.setPromo(PROMO_CODE); s.toast("OASIS20 applied — 20% off!"); }
                    else s.toast("Invalid promo code. Try OASIS20");
                  }}
                >Apply</button>
              )}
            </div>
            <div className="sum-row"><span>Subtotal</span><span>{inr(t.subtotal)}</span></div>
            {t.discount > 0 && <div className="sum-row green"><span>OASIS20 (−20%)</span><span>−{inr(t.discount)}</span></div>}
            <div className="sum-row"><span>GST (5%)</span><span>{inr(t.gst)}</span></div>
            <div className="sum-row"><span>Delivery Fee</span><span className={t.delivery === 0 ? "green" : ""}>{t.delivery === 0 ? "FREE" : inr(t.delivery)}</span></div>
            <div className="cs-total">
              <span>Server-Verified Total</span>
              <strong>{inr(t.total)}</strong>
            </div>
            {err && <p className="form-err">{err}</p>}
            <button className="btn btn-red btn-block lg" type="submit" disabled={busy || !s.ready}>
              <CreditCard size={15} /> {busy ? "Verifying total on server…" : `Pay ${inr(t.total)} via Razorpay (Test)`}
            </button>
            <div className="cs-badges">
              <span><CircleCheck size={11} /> Atomic Inventory</span>
              <span><Lock size={11} /> HMAC-SHA-256 Verified</span>
            </div>
          </aside>
        </form>
      </div>

      {pending && (
        <TestGateway
          pending={pending}
          phone={s.address.phone}
          onClose={() => setPending(null)}
          onPaid={async (paymentId, method) => {
            await finalize(pending, { testPaymentId: paymentId }, method);
            setPending(null);
          }}
        />
      )}
    </div>
  );
}

function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const sc = document.createElement("script");
    sc.src = "https://checkout.razorpay.com/v1/checkout.js";
    sc.onload = () => resolve();
    sc.onerror = () => reject(new Error("Could not load Razorpay"));
    document.body.appendChild(sc);
  });
}

/* Built-in Razorpay-style test gateway used when no Razorpay keys are configured. */
function TestGateway({
  pending, phone, onClose, onPaid,
}: {
  pending: Pending;
  phone: string;
  onClose: () => void;
  onPaid: (paymentId: string, method: string) => Promise<void>;
}) {
  const [method, setMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [state, setState] = useState<"idle" | "processing" | "success" | "failed">("idle");
  const [upi, setUpi] = useState("success@razorpay");
  const [card, setCard] = useState("4111 1111 1111 1111");
  const [bank, setBank] = useState("HDFC");
  const [msg, setMsg] = useState("");

  const pay = async (fail = false) => {
    setState("processing");
    await new Promise((r) => setTimeout(r, 1600));
    if (fail || (method === "upi" && upi.startsWith("failure"))) {
      setState("failed");
      setMsg("Payment declined by bank (test). No amount was charged.");
      return;
    }
    setState("success");
    await new Promise((r) => setTimeout(r, 900));
    try {
      const id = "pay_test_" + Math.random().toString(36).slice(2, 12);
      await onPaid(id, method === "upi" ? "UPI" : method === "card" ? "Card" : `NetBanking · ${bank}`);
    } catch (e) {
      setState("failed");
      setMsg((e as Error).message);
    }
  };

  return (
    <div className="modal-wrap" role="dialog" aria-label="Razorpay Test Checkout">
      <div className="backdrop" onClick={() => state !== "processing" && onClose()} />
      <div className="rzp">
        <div className="rzp-head">
          <div>
            <span className="rzp-test">TEST MODE</span>
            <strong>Oasis Pizza</strong>
            <small>{pending.orderId}</small>
          </div>
          <div className="rzp-amt">{inr(pending.amountPaise / 100)}</div>
          <button className="icon-btn light" onClick={onClose} disabled={state === "processing"} aria-label="Close"><X size={15} /></button>
        </div>
        {state === "idle" || state === "failed" ? (
          <div className="rzp-body">
            <small className="muted">Paying as {phone || "guest"}</small>
            <div className="rzp-methods">
              <button className={method === "upi" ? "on" : ""} onClick={() => setMethod("upi")}>UPI</button>
              <button className={method === "card" ? "on" : ""} onClick={() => setMethod("card")}><CreditCard size={12} /> Card</button>
              <button className={method === "netbanking" ? "on" : ""} onClick={() => setMethod("netbanking")}><Landmark size={12} /> NetBanking</button>
            </div>
            {method === "upi" && (
              <>
                <label className="lbl">UPI ID</label>
                <input className="inp" value={upi} onChange={(e) => setUpi(e.target.value)} />
                <small className="muted">Use success@razorpay or failure@razorpay</small>
              </>
            )}
            {method === "card" && (
              <>
                <label className="lbl">Card Number</label>
                <input className="inp" value={card} onChange={(e) => setCard(e.target.value)} />
                <div className="grid2">
                  <input className="inp" defaultValue="12/30" aria-label="Expiry" />
                  <input className="inp" defaultValue="123" aria-label="CVV" />
                </div>
              </>
            )}
            {method === "netbanking" && (
              <div className="rzp-banks">
                {["HDFC", "ICICI", "SBI", "Axis"].map((b) => (
                  <button key={b} className={bank === b ? "on" : ""} onClick={() => setBank(b)}>{b}</button>
                ))}
              </div>
            )}
            {state === "failed" && <p className="form-err">{msg}</p>}
            <button className="btn btn-blue btn-block" onClick={() => pay(false)}>Pay {inr(pending.amountPaise / 100)}</button>
            <button className="link-muted" onClick={() => pay(true)}>Simulate failed payment</button>
          </div>
        ) : (
          <div className="rzp-status">
            {state === "processing" ? (
              <>
                <span className="spinner" />
                <p>Processing payment securely…</p>
              </>
            ) : (
              <>
                <CircleCheck size={48} className="green" />
                <p>Payment successful! Verifying signature…</p>
              </>
            )}
          </div>
        )}
        <div className="rzp-foot"><ShieldCheck size={11} /> Secured by Razorpay · Test credentials only</div>
      </div>
    </div>
  );
}
