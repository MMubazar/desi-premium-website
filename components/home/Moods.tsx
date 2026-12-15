"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, Hand, Sparkles } from "lucide-react";
import { MOODS, img } from "@/lib/data";

export default function Moods() {
  const [active, setActive] = useState(3);
  const m = MOODS[active];
  const trackRef = useRef<HTMLDivElement>(null);

  const tilt = (e: React.MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
  };
  const untilt = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "";
  };

  return (
    <section className="section cream">
      <div className="wrap">
        <div className="mood-box">
          <div className="sec-head">
            <div>
              <p className="eyebrow gold"><Sparkles size={11} /> 09 · At Oasis This Week</p>
              <h2 className="display light">Every Night Has a Mood</h2>
            </div>
            <span className="pill pill-dark-outline"><Hand size={11} /> Hover or tap a card to explore & filter</span>
          </div>
          <div className="mood-track" ref={trackRef}>
            {MOODS.map((x, i) => (
              <article
                key={x.id}
                className={`mood-card ${i === active ? "on" : ""}`}
                onMouseEnter={() => setActive(i)}
                onMouseMove={tilt}
                onMouseLeave={untilt}
                onClick={() => setActive(i)}
              >
                <div className="mood-img">
                  <img src={img(x.img, 500)} alt={x.title} />
                  <span className="mood-day">{x.day}</span>
                  <span className="mood-arrow"><ArrowUpRight size={12} /></span>
                </div>
                <h3>{x.title}</h3>
                <p>{x.desc}</p>
              </article>
            ))}
          </div>
          <div className="mood-spot" key={m.id}>
            <div>
              <span className="mono-label gold">{m.spotlight}</span>
              <h4>{m.rec}</h4>
              <small>{m.sub}</small>
            </div>
            <Link href={`/menu?filter=${m.filter}&mood=${m.id}`} className="btn btn-red sm">
              Filter Menu for {m.title} <ArrowUpRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
