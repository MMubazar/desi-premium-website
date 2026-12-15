"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Flame, MoveHorizontal } from "lucide-react";
import { IMG, img } from "@/lib/data";

export default function FireSteam() {
  const [pos, setPos] = useState(50);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const update = (clientX: number) => {
    const r = boxRef.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <section className="section dark fire">
      <div className="outline-marquee" aria-hidden>
        <div>878°F Fire & Steam · Wood-Fired Stone Hearth · 878°F Fire & Steam · Wood-Fired Stone Hearth ·</div>
      </div>
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow red"><Flame size={11} /> 08 · Fire & Steam Interactive Wipe</p>
            <h2 className="display light">Hearth at 878°F vs. Fresh Out of Oven</h2>
          </div>
          <Link href="/builder" className="btn btn-red"><Flame size={13} /> Build Custom Pizza</Link>
        </div>
        <div className="fire-grid">
          <div
            className="compare"
            ref={boxRef}
            onPointerDown={(e) => { dragging.current = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); update(e.clientX); }}
            onPointerMove={(e) => dragging.current && update(e.clientX)}
            onPointerUp={() => (dragging.current = false)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
              if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
            }}
            tabIndex={0}
            role="slider"
            aria-valuenow={Math.round(pos)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Compare before and after baking"
          >
            <img src={img(IMG.margherita, 1400)} alt="Fresh out of the oven" className="cmp-after" draggable={false} />
            <div className="cmp-before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <img src={img(IMG.chef, 1400)} alt="Dough entering the hearth" draggable={false} />
            </div>
            <div className="cmp-line" style={{ left: `${pos}%` }}>
              <span className="cmp-handle"><MoveHorizontal size={14} /></span>
            </div>
            <div className="cmp-cap left">
              <span className="mono-label red">01 Fire · Hearth at 878°F</span>
              <strong>Hand-tossed dough entering oak flame chamber</strong>
            </div>
            <div className="cmp-cap right">
              <span className="mono-label gold">02 Steam · Fresh out of oven</span>
              <strong>Crisp blistered crust sliced hot onto your box</strong>
            </div>
          </div>
          <aside className="fire-card">
            <span className="chip-red">878°F Studio</span>
            <h3>Craft Your Own Pie in 4 Steps</h3>
            <p>Pick from 5 slow-fermented bases, 5 simmered sauces, 4 cheeses, and 8 fresh vegetables—then slide it onto our virtual 878°F brick deck.</p>
            <div className="fire-stats">
              <div><strong className="gold">878°F</strong><small>Stone Deck</small></div>
              <div><strong className="red">90s</strong><small>Hearth Bake</small></div>
            </div>
            <Link href="/builder" className="btn btn-gold btn-block"><Flame size={13} /> Start Building</Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
