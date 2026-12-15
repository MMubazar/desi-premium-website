"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, AtSign, Clock, Globe, Landmark, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { LogoMark } from "./Logo";
import { useStore } from "@/lib/store";
import { KITCHEN, PROMO_CODE } from "@/lib/data";

export default function Footer() {
  const { setPromo, toast } = useStore();
  const [email, setEmail] = useState("");
  const [claimed, setClaimed] = useState(false);

  const claim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast("Please enter a valid email to claim your code");
      return;
    }
    setPromo(PROMO_CODE);
    setClaimed(true);
    toast(`Code ${PROMO_CODE} applied — 20% off your first order!`);
  };

  return (
    <footer className="footer">
      <div className="promo-bar">
        <div className="wrap promo-inner">
          <div className="promo-left">
            <span className="chip-red">First Order Special</span>
            <span>Unlock 20% Off First Order · Hearth Drops</span>
          </div>
          <form className="promo-form" onSubmit={claim}>
            <input
              type="email"
              placeholder={claimed ? `Code ${PROMO_CODE} applied ✓` : `Email for code ${PROMO_CODE}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={claimed}
            />
            <button className="btn btn-red sm" type="submit" disabled={claimed}>
              {claimed ? "Claimed ✓" : "Claim 20% Off"}
            </button>
          </form>
        </div>
      </div>
      <div className="wrap footer-grid">
        <div className="f-brand">
          <div className="f-logo">
            <LogoMark size={40} />
            <div>
              <strong>Oasis Pizza</strong>
              <span>Wood-Fired · 878°F</span>
            </div>
          </div>
          <p>
            48-hour cold-fermented Neapolitan sourdough blistered over seasoned oak fire in 90 seconds, paired exclusively with
            crisp vegetarian produce.
          </p>
          <div className="socials">
            <a href="#" aria-label="Instagram"><AtSign size={14} /></a>
            <a href="#" aria-label="Chat"><MessageCircle size={14} /></a>
            <a href="#" aria-label="Website"><Globe size={14} /></a>
          </div>
        </div>
        <div>
          <h5>Explore</h5>
          <Link href="/">Home</Link>
          <Link href="/menu">Signature Menu</Link>
          <Link href="/builder">4-Step Custom Builder</Link>
          <Link href="/#combos">Deals & Combos</Link>
          <Link href="/orders">Live Order Tracker</Link>
        </div>
        <div>
          <h5>Attur Flagship Kitchen</h5>
          <p className="f-line"><MapPin size={13} /> {KITCHEN.address}</p>
          <p className="f-line"><Phone size={13} /> {KITCHEN.phone}</p>
          <p className="f-line strong"><Clock size={13} /> {KITCHEN.hours}<br /><small>Fresh dough stretch starts 10:00 AM</small></p>
          <p className="f-line red"><Mail size={13} /> {KITCHEN.email}</p>
        </div>
        <div>
          <h5>Policies</h5>
          <a href="#">Delivery Coverage</a>
          <a href="#">Refund & Cancel</a>
          <a href="#">Terms of Service</a>
          <a href="#">Privacy Policy</a>
          <Link href="/builder" className="btn btn-red f-cta">
            Open 878°F Builder <ArrowRight size={14} />
          </Link>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <div>
          © 2026 Oasis Pizza. Handcrafted Wood-Fired Kitchen. <span className="chip-veg">● 100% Pure Veg Kitchen</span>
        </div>
        <div className="pay-chips">
          <span><ShieldCheck size={11} /> Razorpay Verified</span>
          <span>UPI</span>
          <span>Cards</span>
          <span><Landmark size={11} /> NetBanking</span>
        </div>
      </div>
    </footer>
  );
}
