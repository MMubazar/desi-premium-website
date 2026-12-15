"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Flame, Leaf, Plus, Search, Sparkles, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { MOODS, PRODUCTS, img, inr } from "@/lib/data";

const CATS = [
  { id: "all", label: "All" },
  { id: "signature", label: "Signature Classics" },
  { id: "artisan", label: "Artisan Veg" },
  { id: "spicy", label: "Fiery & Spicy" },
  { id: "cheese", label: "Cheese Melt" },
  { id: "sides", label: "Sides & Dips" },
  { id: "desserts", label: "Desserts & Drinks" },
];

function MenuInner() {
  const { addProduct, setDetailId } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const filter = params.get("filter") ?? "all";
  const moodId = params.get("mood");
  const mood = MOODS.find((m) => m.id === moodId);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("popular");

  const setFilter = (f: string) => router.replace(f === "all" ? "/menu" : `/menu?filter=${f}`, { scroll: false });

  const items = useMemo(() => {
    let list = PRODUCTS.filter((p) => filter === "all" || p.categories.includes(filter as never));
    if (q.trim()) {
      const s = q.toLowerCase();
      list = list.filter((p) => (p.name + p.desc + p.toppings.join(" ")).toLowerCase().includes(s));
    }
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [filter, q, sort]);

  return (
    <>
      <section className="menu-hero">
        <div className="wrap">
          <p className="eyebrow gold"><Flame size={11} /> Signature Menu · 100% Pure Veg</p>
          <h1 className="display light">The Full Hearth Menu</h1>
          <p className="sec-sub light">Every pie is hand-stretched from 48-hour sourdough and fired for 90 seconds on an 878°F oak deck.</p>
          {mood && (
            <div className="mood-filter">
              <Sparkles size={13} /> Showing picks for <strong>{mood.title}</strong> — {mood.rec}
              <button onClick={() => setFilter("all")} aria-label="Clear mood"><X size={12} /></button>
            </div>
          )}
        </div>
      </section>
      <section className="page-light menu-main">
        <div className="wrap">
          <div className="menu-tools">
            <div className="chips">
              {CATS.map((c) => (
                <button key={c.id} className={`chip ${filter === c.id ? "on" : ""}`} onClick={() => setFilter(c.id)}>{c.label}</button>
              ))}
            </div>
            <div className="menu-search">
              <Search size={14} />
              <input placeholder="Search pies, toppings…" value={q} onChange={(e) => setQ(e.target.value)} />
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
                <option value="popular">Popular</option>
                <option value="low">Price: Low → High</option>
                <option value="high">Price: High → Low</option>
              </select>
            </div>
          </div>
          {items.length === 0 && <p className="muted center pad">No dishes match “{q}”.</p>}
          <div className="menu-grid">
            {items.map((p) => (
              <article key={p.id} className="menu-card">
                <button className="mc-img" onClick={() => setDetailId(p.id)}>
                  <img src={img(p.img, 600)} alt={p.name} />
                  <span className="tag tag-veg"><Leaf size={10} /> Pure Veg</span>
                </button>
                <div className="mc-body">
                  <h3>{p.name}</h3>
                  <small className="red">{p.crust}</small>
                  <p>{p.desc}</p>
                  <div className="mc-foot">
                    <strong>{inr(p.price)}</strong>
                    <div className="row-gap sm">
                      <button className="btn btn-ghost-light xs" onClick={() => setDetailId(p.id)}>Details</button>
                      <button className="btn btn-red xs" onClick={() => addProduct(p.id)}><Plus size={11} /> Add</button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="menu-cta">
            <div>
              <h3 className="serif-h sm">Can&apos;t decide? Build your own.</h3>
              <p>5 bases · 5 sauces · 4 cheeses · 8 fresh veggies</p>
            </div>
            <Link href="/builder" className="btn btn-red"><Flame size={14} /> Open 878°F Builder</Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0d0a0b" }} />}>
      <MenuInner />
    </Suspense>
  );
}
