"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, UtensilsCrossed } from "lucide-react";
import { useStore } from "@/lib/store";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, PRODUCTS, byId, img, inr } from "@/lib/data";

const FILTERS = [
  { id: "all", label: "All Pizzas" },
  { id: "signature", label: "Signature" },
  { id: "spicy", label: "Spicy Fire" },
  { id: "cheese", label: "Cheese Melt" },
  { id: "sides", label: "Sides & Drinks" },
];
const SEATS = 6;

export default function SetTable() {
  const { addProduct, setCartOpen, toast } = useStore();
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [table, setTable] = useState<{ id: string; qty: number }[]>([]);
  const [pop, setPop] = useState<string | null>(null);

  const list = useMemo(() => {
    if (filter === "all") return PRODUCTS.filter((p) => p.kind === "pizza").concat(PRODUCTS.filter((p) => p.kind !== "pizza"));
    if (filter === "sides") return PRODUCTS.filter((p) => p.kind !== "pizza");
    return PRODUCTS.filter((p) => p.categories.includes(filter as never));
  }, [filter]);

  const add = (id: string) => {
    setTable((t) => {
      const i = t.findIndex((x) => x.id === id);
      if (i >= 0) return t.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x));
      if (t.length >= SEATS) {
        toast("All 6 seats are set — clear a plate to add another dish");
        return t;
      }
      return [...t, { id, qty: 1 }];
    });
    setPop(id);
    setTimeout(() => setPop(null), 450);
  };
  const dec = (id: string) => setTable((t) => t.flatMap((x) => (x.id === id ? (x.qty > 1 ? [{ ...x, qty: x.qty - 1 }] : []) : [x])));

  const subtotal = table.reduce((s, x) => s + (byId(x.id)?.price ?? 0) * x.qty, 0);
  const pizzas = table.reduce((s, x) => s + (byId(x.id)?.kind === "pizza" ? x.qty : 0), 0);
  const unlocked = subtotal >= FREE_DELIVERY_THRESHOLD;

  const sendToCart = (checkout: boolean) => {
    if (!table.length) {
      toast("Set at least one plate on your table first");
      return;
    }
    table.forEach((x) => addProduct(x.id, x.qty, undefined, true));
    toast(`Table of ${table.reduce((s, x) => s + x.qty, 0)} dishes added to your order`);
    setTable([]);
    if (checkout) router.push("/checkout");
    else setCartOpen(true);
  };

  return (
    <section className="section cream" id="set-table">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow red"><UtensilsCrossed size={11} /> 02 · Interactive Pre-Order Composer</p>
            <h2 className="display dark">Set Your Own Table</h2>
          </div>
          <p className="sec-sub">Tap any craft pizza or wood-fired side to drop it onto a live plane setting, then send the entire table to checkout in one click.</p>
        </div>

        <div className="st-grid">
          <div className="st-plate-card">
            <div className="st-plate-head">
              <span className="mono-label">{table.length} / {SEATS} Seats Set</span>
              {table.length > 0 && (
                <button className="link-red" onClick={() => setTable([])}><Trash2 size={11} /> Clear</button>
              )}
            </div>
            <div className="st-plate">
              {Array.from({ length: SEATS }).map((_, i) => {
                const item = table[i];
                const p = item ? byId(item.id) : null;
                const a = (i * 360) / SEATS - 90;
                const style = {
                  left: `calc(50% + ${Math.cos((a * Math.PI) / 180)} * var(--seat-r))`,
                  top: `calc(50% + ${Math.sin((a * Math.PI) / 180)} * var(--seat-r))`,
                };
                return (
                  <div key={i} className={`st-seat ${p ? "filled" : ""} ${p && pop === p.id ? "pop" : ""}`} style={style}>
                    {p ? (
                      <>
                        <img src={img(p.img, 160)} alt={p.name} title={p.name} />
                        <span className="st-badge">+{item.qty}</span>
                        <button className="st-minus" onClick={() => dec(p.id)} aria-label={`Remove ${p.name}`}><Minus size={10} /></button>
                      </>
                    ) : (
                      <span className="st-empty">{String(i + 1).padStart(2, "0")}</span>
                    )}
                  </div>
                );
              })}
              <div className="st-center">
                <UtensilsCrossed size={14} />
                <strong>Your Oasis Table</strong>
                <small>{pizzas} {pizzas === 1 ? "Pizza" : "Pizzas"}</small>
              </div>
            </div>
          </div>

          <div className="st-list-wrap">
            <div className="chips">
              {FILTERS.map((f) => (
                <button key={f.id} className={`chip ${filter === f.id ? "on" : ""}`} onClick={() => setFilter(f.id)}>{f.label}</button>
              ))}
            </div>
            <div className="st-list">
              {list.map((p) => {
                const on = table.some((x) => x.id === p.id);
                return (
                  <div key={p.id} className={`st-item ${on ? "on" : ""}`}>
                    <img src={img(p.img, 120)} alt="" />
                    <div>
                      <strong>{p.name}</strong>
                      <small>{p.crust}</small>
                      <em>{inr(p.price)}</em>
                    </div>
                    <button className="add-circle" onClick={() => add(p.id)} aria-label={`Add ${p.name}`}><Plus size={14} /></button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ticket">
            <div className="ticket-head">
              <div>
                <span className="mono-label gold">Live Pre-Order Ticket</span>
                <h3 className="display">Your Table</h3>
              </div>
              <span className="ticket-count">{table.reduce((s, x) => s + x.qty, 0)}</span>
            </div>
            <div className="ticket-body">
              {table.length === 0 ? (
                <div className="ticket-empty">
                  <UtensilsCrossed size={22} />
                  <p>No plates set yet. Tap + on any menu item to start building your feast.</p>
                </div>
              ) : (
                table.map((x) => {
                  const p = byId(x.id)!;
                  return (
                    <div key={x.id} className="ticket-row">
                      <div>
                        <strong>{x.qty}× {p.name}</strong>
                        <small>{p.kind === "pizza" ? "Pizza" : p.kind === "drink" ? "Cooler" : "Side"} · {p.crust.split(" · ")[0]}</small>
                      </div>
                      <span>{inr(p.price * x.qty)}</span>
                      <button onClick={() => dec(x.id)} aria-label="Remove one"><Minus size={11} /></button>
                    </div>
                  );
                })
              )}
            </div>
            <div className="ticket-foot">
              <div className="ticket-line">
                <span>Delivery Threshold ({inr(FREE_DELIVERY_THRESHOLD)})</span>
                <span className={unlocked ? "green" : "gold"}>{unlocked ? "FREE Unlocked" : `${inr(DELIVERY_FEE)} fee`}</span>
              </div>
              <div className="ticket-total">
                <span>Table Subtotal</span>
                <strong>{inr(subtotal)}</strong>
              </div>
              <button className="btn btn-red btn-block" onClick={() => sendToCart(false)}>
                <ShoppingBag size={14} /> Add Table to Cart
              </button>
              <button className="btn btn-outline-dark btn-block" onClick={() => sendToCart(true)}>
                Proceed to Checkout <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
