"use client";

import { useEffect, useState } from "react";
import { Flame, Leaf, Minus, Plus, Star, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { BASES, byId, img, inr } from "@/lib/data";

export default function ProductModal() {
  const { detailId, setDetailId, addProduct, setCartOpen } = useStore();
  const p = detailId ? byId(detailId) : null;
  const [crust, setCrust] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setCrust(undefined);
    setQty(1);
  }, [detailId]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setDetailId(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [setDetailId]);

  if (!p) return null;
  const isPizza = p.kind === "pizza";
  const unit = p.price + (crust ? BASES.find((b) => b.id === crust)?.price ?? 0 : 0);

  return (
    <div className="modal-wrap" role="dialog" aria-label={p.name}>
      <div className="backdrop" onClick={() => setDetailId(null)} />
      <div className="modal modal-product">
        <button className="icon-btn floating" onClick={() => setDetailId(null)} aria-label="Close">
          <X size={16} />
        </button>
        <div className="pm-img">
          <img src={img(p.img, 900)} alt={p.name} />
          <span className="pm-rating">
            <Star size={12} fill="currentColor" /> 4.9 · 1.2k orders
          </span>
        </div>
        <div className="pm-body">
          <div className="tags">
            {p.tags.map((t, i) => (
              <span key={t} className={i === 0 ? "tag tag-veg" : "tag"}>
                {i === 0 && <Leaf size={10} />} {t}
              </span>
            ))}
          </div>
          <h2>{p.name}</h2>
          <p className="pm-crust">{p.crust}</p>
          <p className="pm-desc">{p.desc}</p>
          <h4 className="pm-h">Full Ingredients</h4>
          <div className="pm-ings">
            {p.toppings.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          {isPizza && (
            <>
              <h4 className="pm-h">Crust Options</h4>
              <div className="pm-crusts">
                <button className={!crust ? "on" : ""} onClick={() => setCrust(undefined)}>
                  <strong>Chef&apos;s Default</strong>
                  <small>{p.crust.split(" · ")[0]}</small>
                  <em>Included</em>
                </button>
                {BASES.filter((b) => !p.crust.startsWith(b.name)).map((b) => (
                  <button key={b.id} className={crust === b.id ? "on" : ""} onClick={() => setCrust(b.id)}>
                    <strong>{b.name}</strong>
                    <small>{b.desc.slice(0, 48)}…</small>
                    <em>{b.price ? `+₹${b.price}` : "Included"}</em>
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="pm-foot">
            <div className="stepper dark">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><Minus size={13} /></button>
              <span>{qty}</span>
              <button onClick={() => setQty(qty + 1)} aria-label="Increase"><Plus size={13} /></button>
            </div>
            <button
              className="btn btn-red grow"
              onClick={() => {
                addProduct(p.id, qty, crust);
                setDetailId(null);
                setCartOpen(true);
              }}
            >
              <Flame size={14} /> Add to Order · {inr(unit * qty)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
