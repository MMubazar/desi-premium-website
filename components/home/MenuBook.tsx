"use client";

import { useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Flame, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { MENU_CHAPTERS, byId, img, inr } from "@/lib/data";
import { LogoMark } from "../Logo";

export default function MenuBook() {
  const { addProduct } = useStore();
  const [page, setPage] = useState(-1); // -1 = cover
  const [flip, setFlip] = useState<"" | "next" | "prev">("");

  const goto = (p: number) => {
    if (p === page) return;
    setFlip(p > page ? "next" : "prev");
    setTimeout(() => {
      setPage(p);
      setFlip("");
    }, 380);
  };

  const ch = page >= 0 ? MENU_CHAPTERS[page] : null;

  return (
    <section className="section dark book-sec" id="menu-book">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow red"><BookOpen size={11} /> 07 · Interactive Leather-Bound Edition</p>
            <h2 className="display light">The Menu — Open the Book</h2>
          </div>
          <div className="book-tabs">
            <button className={page === -1 ? "on on-gold" : ""} onClick={() => goto(-1)}>Cover</button>
            {MENU_CHAPTERS.map((c, i) => (
              <button key={c.id} className={page === i ? "on" : ""} onClick={() => goto(i)}>{c.tab}</button>
            ))}
          </div>
        </div>

        <div className={`book ${ch ? "open" : "closed"} ${flip ? `flip-${flip}` : ""}`}>
          {!ch ? (
            <div className="book-cover">
              <div className="cover-inner">
                <LogoMark size={64} />
                <p className="mono-label gold">Est. Attur · Wood-Fired Since Day One</p>
                <h3>The Hearth Menu</h3>
                <p className="cover-sub">Five chapters of 878°F craft, pure veg & 48-hour sourdough</p>
                <button className="flame-btn" onClick={() => goto(0)} aria-label="Open the book">
                  <Flame size={22} />
                </button>
                <small>Tap the flame to open</small>
              </div>
            </div>
          ) : (
            <>
              <div className="page page-left">
                <div className="page-top">
                  <span>{ch.chapter}</span>
                  <span>Pure Veg Kitchen</span>
                </div>
                <img src={img(ch.img, 700)} alt="" />
                <h3>{ch.heading}</h3>
                <p>{ch.text}</p>
                <div className="page-bottom">
                  <span className="red">Spread {page + 1} of {MENU_CHAPTERS.length}</span>
                  <span>878°F Baked Fresh</span>
                </div>
              </div>
              <div className="page page-right">
                <div className="page-top">
                  <span className="red">{ch.tab}</span>
                  <span>Tap + for instant bag add</span>
                </div>
                <ul className="book-items">
                  {ch.items.map((id) => {
                    const p = byId(id)!;
                    return (
                      <li key={id}>
                        <span className="dot-green" />
                        <div>
                          <strong>{p.name}</strong>
                          <small>{p.crust}</small>
                        </div>
                        <span className="leader" />
                        <em>{inr(p.price)}</em>
                        <button className="add-black" onClick={() => addProduct(id)} aria-label={`Add ${p.name}`}>
                          <Plus size={12} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="page-nav">
                  <button className="btn btn-ghost-light sm" onClick={() => goto(page - 1)}>
                    <ChevronLeft size={12} /> {page === 0 ? "Close Cover" : "Previous Spread"}
                  </button>
                  {page < MENU_CHAPTERS.length - 1 ? (
                    <button className="btn btn-burgundy sm" onClick={() => goto(page + 1)}>
                      Turn Page <ChevronRight size={12} />
                    </button>
                  ) : (
                    <button className="btn btn-burgundy sm" onClick={() => goto(-1)}>
                      Close Book <ChevronRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
