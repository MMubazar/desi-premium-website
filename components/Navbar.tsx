"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Menu as MenuIcon, Package, ShoppingBag, User, X } from "lucide-react";
import Logo from "./Logo";
import { useStore } from "@/lib/store";
import { KITCHEN } from "@/lib/data";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/builder", label: "Custom Builder" },
  { href: "/orders", label: "My Orders" },
];

export default function Navbar() {
  const path = usePathname();
  const { totals, mode, fulfillmentSet, setCartOpen, setFulfillmentOpen, userName, setUserName, orders } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [bump, setBump] = useState(false);
  const prevCount = useRef(totals.itemCount);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (totals.itemCount > prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 500);
      prevCount.current = totals.itemCount;
      return () => clearTimeout(t);
    }
    prevCount.current = totals.itemCount;
  }, [totals.itemCount]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => setMobile(false), [path]);

  const modeLabel = !fulfillmentSet ? KITCHEN.short : mode === "delivery" ? "Delivery" : "Takeaway";

  return (
    <header className={`nav ${scrolled ? "nav-scrolled" : ""}`}>
      <div className="nav-inner">
        <Link href="/" className="nav-logo" aria-label="Oasis Pizza home">
          <Logo />
        </Link>
        <nav className={`nav-links ${mobile ? "open" : ""}`}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`nav-link ${path === l.href ? "active" : ""}`}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="nav-right">
          <button className="pill pill-dark nav-mode" onClick={() => setFulfillmentOpen(true)}>
            <span className="dot-red" />
            {modeLabel}
          </button>
          <div className="nav-user" ref={userRef}>
            <button className="pill pill-dark" onClick={() => setUserOpen((v) => !v)}>
              <span className="avatar">{userName.charAt(0).toUpperCase()}</span>
              <span className="nav-user-name">{userName.split(" ")[0]}</span>
              <ChevronDown size={12} />
            </button>
            {userOpen && (
              <div className="dropdown">
                <div className="dropdown-head">
                  <span className="avatar lg">{userName.charAt(0).toUpperCase()}</span>
                  <div>
                    <input
                      className="dropdown-name"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value || "Guest")}
                      aria-label="Your name"
                    />
                    <small>{orders.length} orders · Hearth Member</small>
                  </div>
                </div>
                <Link href="/orders" className="dropdown-item" onClick={() => setUserOpen(false)}>
                  <Package size={14} /> My Orders
                </Link>
                <button className="dropdown-item" onClick={() => { setFulfillmentOpen(true); setUserOpen(false); }}>
                  <User size={14} /> Delivery Preferences
                </button>
                <button className="dropdown-item" onClick={() => { setUserName("Guest Foodie"); setUserOpen(false); }}>
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            )}
          </div>
          <button className={`btn-cart ${bump ? "bump" : ""}`} onClick={() => setCartOpen(true)}>
            <ShoppingBag size={14} /> Cart <span className="cart-count">{totals.itemCount}</span>
          </button>
          <button className="nav-burger" onClick={() => setMobile((v) => !v)} aria-label="Menu">
            {mobile ? <X size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
