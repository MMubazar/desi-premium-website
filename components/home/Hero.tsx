"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bike, ChevronLeft, ChevronRight, Eye, Flame, Leaf, Plus, RefreshCw, Search, Store, Video } from "lucide-react";
import { useStore } from "@/lib/store";
import { HERO_IDS, IMG, byId, img, inr } from "@/lib/data";

const SUBTAGS: Record<string, string[]> = {
  "margherita-superiore": ["Chef Special", "Italian Classic"],
  "truffle-cremini-melt": ["Gourmet White", "Vegetarian"],
  "rustic-farmhouse-garden": ["Farm Fresh", "Garden"],
  "smoky-chipotle-bbq-fiesta": ["Smoky BBQ", "Spicy"],
  "fiery-peri-peri-paneer": ["Hot & Spicy", "Bestseller"],
  "verde-pesto-genovese": ["Herb Garden", "Artisan"],
};

const STAGES = [
  { label: "1. Stretch", img: IMG.stretch, cap: "Hand-pressing 48h dough on the marble bench" },
  { label: "2. Fire", img: IMG.ovenFire, cap: "Oak embers holding the deck at 878°F" },
  { label: "3. 90s Fire", img: IMG.wood, cap: "Blistered cornicione out of the hearth in 90 seconds" },
];

export default function Hero() {
  const { addProduct, setDetailId, mode, setMode, setFulfillmentOpen, fulfillmentSet } = useStore();
  const pies = HERO_IDS.map((id) => byId(id)!);
  const [idx, setIdx] = useState(0);
  const [view, setView] = useState<"table" | "oven">("table");
  const [stage, setStage] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [drag, setDrag] = useState(0); // live drag rotation in deg
  const [paused, setPaused] = useState(false);
  const dragRef = useRef<{ startAngle: number; cx: number; cy: number } | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  const n = pies.length;
  const step = 360 / n;
  const go = useCallback((d: number) => setIdx((i) => (i + d + n) % n), [n]);

  useEffect(() => {
    if (paused || view !== "table") return;
    const t = setInterval(() => go(1), 6500);
    return () => clearInterval(t);
  }, [paused, view, go, idx]);

  useEffect(() => {
    if (view !== "oven") return;
    const t = setInterval(() => setStage((s) => (s + 1) % STAGES.length), 3500);
    return () => clearInterval(t);
  }, [view]);

  const angleOf = (e: React.PointerEvent, cx: number, cy: number) => (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;

  const onDown = (e: React.PointerEvent) => {
    const r = tableRef.current!.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    dragRef.current = { startAngle: angleOf(e, cx, cy), cx, cy };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setPaused(true);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    let delta = angleOf(e, d.cx, d.cy) - d.startAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    setDrag(delta);
  };
  const onUp = () => {
    if (!dragRef.current) return;
    const steps = Math.round(-drag / step);
    if (steps) go(steps);
    setDrag(0);
    dragRef.current = null;
    setPaused(false);
  };

  const refresh = () => {
    setSyncing(true);
    setTimeout(() => {
      setIdx((i) => {
        let r = Math.floor(Math.random() * n);
        if (r === i) r = (r + 1) % n;
        return r;
      });
      setSyncing(false);
    }, 900);
  };

  const p = pies[idx];
  const rotation = -idx * step + drag;

  return (
    <section className="hero" id="top">
      <div className="hero-glow" />
      <div className="wrap">
        <div className="hero-top">
          <div className="hero-pills">
            <span className="pill pill-outline"><span className="dot-green" /> Open now · Until 23:30</span>
            <span className="pill pill-red-outline">100% Pure Veg · 878°F Wood Hearth</span>
          </div>
          <div className="hero-controls">
            <div className="seg seg-dark">
              <button
                className={fulfillmentSet && mode === "delivery" ? "on" : ""}
                onClick={() => { setMode("delivery"); setFulfillmentOpen(true); }}
              >
                <Bike size={12} /> Delivery
              </button>
              <button
                className={!fulfillmentSet || mode === "takeaway" ? "on" : ""}
                onClick={() => { setMode("takeaway"); setFulfillmentOpen(true); }}
              >
                <Store size={12} /> Takeaway
              </button>
            </div>
            <div className="seg seg-dark">
              <button className={view === "table" ? "on on-gold" : ""} onClick={() => setView("table")}>
                <Eye size={12} /> Show Table
              </button>
              <button className={view === "oven" ? "on on-gold" : ""} onClick={() => setView("oven")}>
                <Video size={12} /> Live Oven Feed
              </button>
            </div>
          </div>
        </div>

        <div className="hero-grid">
          <div className="hero-copy" key={p.id}>
            <p className="eyebrow red"><Flame size={11} /> 01 · Signature Wood-Fired Table</p>
            <div className="tags">
              <span className="tag tag-veg"><Leaf size={10} /> Pure Veg</span>
              {SUBTAGS[p.id]?.map((t) => <span key={t} className="tag tag-dark">{t}</span>)}
            </div>
            <h1 className="hero-title">{p.name}</h1>
            <div className="hero-price">
              <strong>{inr(p.price)}</strong>
              <span>{p.crust}</span>
            </div>
            <p className="hero-desc">{p.desc}</p>
            <div className="hero-ctas">
              <button className="btn btn-red" onClick={() => setDetailId(p.id)}>
                <Search size={14} /> View the Pizza
              </button>
              <button className="btn btn-gold" onClick={() => addProduct(p.id)}>
                <Plus size={14} /> Add {inr(p.price)}
              </button>
              <Link className="btn btn-ghost" href="/builder">
                <Flame size={14} /> 878°F Builder
              </Link>
            </div>
            <div className="hero-links">
              <button onClick={() => setDetailId(p.id)}>Full Ingredients & Crust Options ›</button>
              <a href="#set-table">Jump to Set Your Own Table ↓</a>
            </div>
            <div className="sync-pill">
              <span className={`dot-gold ${syncing ? "pulse" : ""}`} />
              <span>{syncing ? "Syncing Kitchen…" : "Live Kitchen Syncing · Signature Preview"}</span>
              <button onClick={refresh} disabled={syncing}>
                <RefreshCw size={10} className={syncing ? "spin" : ""} /> Refresh
              </button>
            </div>
          </div>

          <div className="hero-visual" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            {view === "table" ? (
              <>
                <div
                  className="table"
                  ref={tableRef}
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                >
                  <div className="table-ring" style={{ transform: `rotate(${rotation}deg)`, transition: drag ? "none" : undefined }}>
                    {pies.map((pie, i) => (
                      <button
                        key={pie.id}
                        className={`seat ${i === idx ? "active" : ""}`}
                        style={{ transform: `rotate(${i * step}deg) translateY(calc(var(--ring) * -1))` }}
                        onClick={() => setIdx(i)}
                        aria-label={pie.name}
                      >
                        <span className="seat-inner" style={{ transform: `rotate(${-(i * step) - rotation}deg)` }}>
                          <img src={img(pie.img, 200)} alt="" draggable={false} />
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="table-center" key={p.id}>
                    <img src={img(p.img, 500)} alt={p.name} draggable={false} />
                    <span className="center-price">{inr(p.price)}</span>
                  </div>
                </div>
                <div className="table-nav">
                  <button className="round-btn" onClick={() => go(-1)} aria-label="Previous"><ChevronLeft size={14} /></button>
                  <span className="pill pill-outline mono">Drag Table · {idx + 1} / {n}</span>
                  <button className="round-btn" onClick={() => go(1)} aria-label="Next"><ChevronRight size={14} /></button>
                </div>
              </>
            ) : (
              <div className="oven-feed">
                <div className="oven-img">
                  {STAGES.map((s, i) => (
                    <img key={s.label} src={img(s.img, 1000)} alt={s.cap} className={i === stage ? "on" : ""} />
                  ))}
                  <span className="live-badge"><span className="dot-red pulse" /> LIVE · Attur Hearth Cam</span>
                  <div className="oven-stats">
                    <span>• Dough Hydration 68%</span>
                    <span>• Brick Deck 878°F</span>
                    <span>• Bake Time 90s</span>
                  </div>
                  <p className="oven-cap">{STAGES[stage].cap}</p>
                </div>
                <div className="oven-tabs">
                  {STAGES.map((s, i) => (
                    <button key={s.label} className={i === stage ? "on" : ""} onClick={() => setStage(i)}>{s.label}</button>
                  ))}
                  <Link href="/builder" className="oven-link">Open 878°F Builder ›</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
