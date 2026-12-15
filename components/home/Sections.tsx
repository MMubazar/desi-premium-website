"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Flame, Plus, ShoppingBag, Sparkles, Star } from "lucide-react";
import { useStore } from "@/lib/store";
import { COMBOS, IMG, OFFERS, PILLARS, SIDE_IDS, byId, img, inr } from "@/lib/data";

/* ---------- 03 · Combos ---------- */
export function Combos() {
  const { addCombo, setCartOpen } = useStore();
  return (
    <section className="combos" id="combos">
      <div className="combos-bg" style={{ backgroundImage: `url(${img(IMG.chef, 1800)})` }} />
      <div className="wrap combos-inner">
        <div className="sec-head">
          <div>
            <p className="eyebrow gold"><Flame size={11} /> 03 · The Wood-Fired Kitchen</p>
            <h2 className="display light">Clean Flavours, Fierce Fire, Honest Ingredients</h2>
          </div>
          <Link href="/menu" className="btn btn-red">Explore Menu <ArrowRight size={14} /></Link>
        </div>
        <div className="combo-grid">
          {COMBOS.map((c) => (
            <article key={c.id} className="combo-card">
              <div className="combo-img">
                <img src={img(c.img, 600)} alt={c.name} />
                <span className="combo-badge">{c.badge}</span>
                <span className="save-badge">Save ₹{c.was - c.price}</span>
              </div>
              <div className="combo-body">
                <div className="combo-meta">
                  <span className="stars"><Star size={11} fill="currentColor" /> {c.rating.toFixed(1)}</span>
                  <span className="green mono-label">100% Pure Veg</span>
                </div>
                <h3>{c.name}</h3>
                <p>{c.items}</p>
                <div className="combo-foot">
                  <div>
                    <s>{inr(c.was)}</s>
                    <strong>{inr(c.price)}</strong>
                  </div>
                  <button className="btn btn-red sm" onClick={() => { addCombo(c.id); setCartOpen(true); }}>
                    <Plus size={12} /> Add Combo
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 04 · Art of Oasis (expanding columns) ---------- */
export function ArtOfOasis() {
  const [active, setActive] = useState(0);
  return (
    <section className="section dark art">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow red"><Sparkles size={11} /> 04 · Eight Pillars of Craft</p>
            <h2 className="display light">The Art of Oasis</h2>
          </div>
          <p className="sec-sub light">Hover any column on desktop—or tap a craft stage on mobile—to inspect how every pie earns its tiger-spotted blister.</p>
        </div>
        <div className="pillars">
          {PILLARS.map((p, i) => (
            <button
              key={p.n}
              className={`pillar ${active === i ? "on" : ""}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <img src={img(p.img, 900)} alt="" />
              <span className="pillar-n">{p.n}</span>
              <span className="pillar-v">{p.title}</span>
              <span className="pillar-info">
                <strong>{p.title}</strong>
                <small>{p.desc}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
      <Marquee />
    </section>
  );
}

export function Marquee() {
  const words = ["Truffle Garlic Knots", "Wood-Fired Focaccia", "Sicilian Lemonade", "Tiramisu Cup", "Chilli Honey Dip"];
  const row = [...words, ...words, ...words, ...words];
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        {row.map((w, i) => (
          <span key={i}>{w} <em>·</em></span>
        ))}
      </div>
    </div>
  );
}

/* ---------- 05 · Sides slider ---------- */
export function Sides() {
  const { addProduct } = useStore();
  const sides = SIDE_IDS.map((id) => byId(id)!);
  const trackRef = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  const scrollTo = (i: number) => {
    const t = trackRef.current;
    if (!t) return;
    const card = t.children[0] as HTMLElement;
    const w = card.offsetWidth + 18;
    t.scrollTo({ left: i * w, behavior: "smooth" });
  };
  const go = (d: number) => {
    const next = Math.min(sides.length - 1, Math.max(0, idx + d));
    setIdx(next);
    scrollTo(next);
  };
  const onScroll = () => {
    const t = trackRef.current;
    if (!t) return;
    const card = t.children[0] as HTMLElement;
    const w = card.offsetWidth + 18;
    const max = t.scrollWidth - t.clientWidth;
    setProgress(max > 0 ? t.scrollLeft / max : 0);
    const i = Math.round(t.scrollLeft / w);
    if (max - t.scrollLeft < 4) setIdx(sides.length - 1);
    else setIdx(i);
  };

  // drag to scroll
  const drag = useRef<{ x: number; left: number } | null>(null);

  return (
    <section className="section cream">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow red">05 · Chef&apos;s Pairings & Sides Reel</p>
            <h2 className="display dark">Sides Built to Dip & Pour</h2>
          </div>
          <div className="slider-nav">
            <span className="mono">{String(idx + 1).padStart(2, "0")} / {String(sides.length).padStart(2, "0")}</span>
            <button className="round-btn light" onClick={() => go(-1)} disabled={idx === 0} aria-label="Previous"><ChevronLeft size={14} /></button>
            <button className="round-btn dark" onClick={() => go(1)} disabled={idx === sides.length - 1} aria-label="Next"><ChevronRight size={14} /></button>
          </div>
        </div>
        <div
          className="side-track"
          ref={trackRef}
          onScroll={onScroll}
          onPointerDown={(e) => { if (e.pointerType === "mouse") drag.current = { x: e.clientX, left: trackRef.current!.scrollLeft }; }}
          onPointerMove={(e) => { if (drag.current) trackRef.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x); }}
          onPointerUp={() => (drag.current = null)}
          onPointerLeave={() => (drag.current = null)}
        >
          {sides.map((s, i) => (
            <article key={s.id} className="side-card">
              <div className="side-img">
                <img src={img(s.img, 500)} alt={s.name} draggable={false} />
                <span className="side-n">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3>{s.name}</h3>
              <p>{s.desc}</p>
              <div className="side-foot">
                <strong>{inr(s.price)}</strong>
                <button className="btn btn-red xs" onClick={() => addProduct(s.id)}><Plus size={11} /> Add</button>
              </div>
            </article>
          ))}
        </div>
        <div className="side-progress">
          <div style={{ width: `${20 + progress * 80}%` }} />
        </div>
      </div>
    </section>
  );
}

/* ---------- 06 · Weekend offers carousel ---------- */
export function Offers() {
  const { addCombo, setCartOpen } = useStore();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = OFFERS.length;
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 6000);
    return () => clearInterval(t);
  }, [paused, n, i]);
  const o = OFFERS[i];
  return (
    <section className="section cream pt0">
      <div className="wrap">
        <div className="offer" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="offer-rays" />
          <div className="offer-copy" key={o.id}>
            <p className="eyebrow gold">
              <Flame size={11} /> {o.label} <span className="chip-dashed">{o.chip}</span>
            </p>
            <h2 className="display light">{o.title}</h2>
            <p className="offer-items">{o.items}</p>
            <p className="offer-note">{o.note}</p>
            <div className="offer-price">
              <strong>{inr(o.price)}</strong>
              <s>{inr(o.was)}</s>
              <span className="chip-green">Save ₹{o.was - o.price}</span>
            </div>
            <div className="offer-ctas">
              <button className="btn btn-black" onClick={() => { addCombo(o.id); setCartOpen(true); }}>
                <ShoppingBag size={13} /> Order Now
              </button>
              <button className="round-btn ghost" onClick={() => setI((i - 1 + n) % n)} aria-label="Previous offer"><ChevronLeft size={14} /></button>
              <button className="round-btn ghost" onClick={() => setI((i + 1) % n)} aria-label="Next offer"><ChevronRight size={14} /></button>
            </div>
          </div>
          <div className="offer-visual">
            <div className="offer-plate" key={o.id}>
              <img src={img(o.img, 700)} alt={o.title} />
            </div>
            <span className="offer-tag">Weekend Offer #{i + 1}</span>
            <div className="dots">
              {OFFERS.map((x, k) => (
                <button key={x.id} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`Offer ${k + 1}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
