"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, ChevronDown, Clock, Mail, MapPin, Phone, ShieldCheck, X } from "lucide-react";
import { scrollToTop, useToast } from "@/lib/oasis/providers";
import { InstagramIcon, TwitterIcon, YoutubeIcon } from "./BrandIcons";

type PolicyKey = "delivery" | "refund" | "terms" | "privacy";
const POLICIES: Record<PolicyKey, { title: string; body: string }> = {
  delivery: {
    title: "Delivery Coverage & 28-Min Promise",
    body: "We deliver oven-hot pizzas from our flagship Attur kitchen across VOC Nagar, Attur, Salem - 636102, and surrounding neighborhoods. Orders with subtotal ₹500 or above enjoy automatic FREE delivery.",
  },
  refund: {
    title: "Refund & Cancellation Policy",
    body: "Orders can be cancelled prior to the 878°F oven bake stage for a full instant refund to your original payment source. Failed or cancelled Razorpay checkouts never deduct ingredient inventory.",
  },
  terms: {
    title: "Terms of Service",
    body: "All menu prices exclude standard 5% GST clearly itemized before payment. Server-side validation verifies stock availability and exact ₹ pricing prior to issuing Razorpay orders.",
  },
  privacy: {
    title: "Privacy Policy",
    body: "Your email, phone, and saved delivery coordinates are encrypted and used strictly for order confirmation, email alerts, and live rider dispatch tracking.",
  },
};

const exploreLink = "font-body text-xs sm:text-body-sm text-pearl/85 hover:text-champagne transition-colors";
const policyBtn = "text-left font-body text-xs sm:text-body-sm text-pearl/85 hover:text-champagne transition-colors";
const socialCls =
  "w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-charcoal border border-burgundy/45 hover:border-crimson text-pearl hover:text-champagne flex items-center justify-center transition-colors";
const payChip = "px-2.5 py-1 rounded bg-charcoal border border-burgundy/45 text-[11px] font-label text-pearl";

export default function Footer() {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [claimed, setClaimed] = useState(false);
  const [policy, setPolicy] = useState<PolicyKey | null>(null);
  const [hoursOpen, setHoursOpen] = useState(false);

  const onClaim = (e: React.FormEvent) => {
    e.preventDefault();
    setClaimed(true);
    setEmail("");
    showToast("20% Off Offer Activated (Code: OASIS20) — FREE Delivery at ₹500+!", "success");
  };

  return (
    <footer id="contact" className="bg-obsidian text-pearl border-t border-burgundy/45 mt-auto">
      <div className="bg-charcoal border-b border-burgundy/40 px-4 sm:px-6 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-center lg:text-left">
            <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-crimson text-pearl font-label text-[10px] sm:text-label-sm uppercase">
              First Order Special
            </span>
            <p className="font-body text-xs sm:text-body-md text-pearl font-medium">
              Unlock <strong className="text-champagne">20% Off First Order</strong> + Hearth Drops
            </p>
          </div>
          <form onSubmit={onClaim} className="flex flex-row items-center gap-2 w-full lg:w-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email for code OASIS20"
              aria-label="Email for 20% off first order offer"
              className="flex-1 min-w-0 sm:min-w-[230px] px-3.5 py-2 rounded-full bg-obsidian border border-champagne/35 text-xs sm:text-body-sm text-pearl placeholder:text-alabaster/60 focus:outline-none focus:border-crimson"
            />
            <button
              type="submit"
              className="px-4 sm:px-5 py-2 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-xs sm:text-label-sm shadow-crimson-glow transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              {claimed ? "Claimed ✓" : "Claim 20% Off"}
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12 space-y-5 sm:space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 sm:gap-8 lg:gap-10">
          <div className="lg:order-1 flex flex-row sm:flex-col items-center sm:items-start justify-between gap-3 sm:space-y-4">
            <Link href="/" onClick={scrollToTop} className="inline-flex items-center gap-2.5 group min-w-0">
              <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-crimson border border-champagne/50 overflow-hidden shrink-0 flex items-center justify-center shadow-crimson-glow">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/oasis-logo.svg" alt="Oasis Pizza Logo" className="w-full h-full object-cover" />
              </span>
              <div className="min-w-0">
                <p className="font-headline text-base sm:text-title-lg text-pearl group-hover:text-champagne transition-colors leading-tight">Oasis Pizza</p>
                <span className="inline-block px-2 py-0.5 rounded bg-charcoal border border-burgundy/60 font-label text-[9px] sm:text-[10px] text-champagne tracking-wider uppercase mt-0.5">
                  WOOD-FIRED • 878°F
                </span>
              </div>
            </Link>
            <p className="hidden sm:block font-body text-body-sm text-pearl/80 leading-relaxed">
              48-hour cold-fermented Neapolitan sourdough blistered over seasoned oak fire in 90 seconds, paired exclusively with crisp vegetarian produce.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  showToast("Follow @oasispizzakitchen on Instagram for oven drops!", "info");
                }}
                aria-label="Oasis Pizza Instagram"
                className={socialCls}
              >
                <InstagramIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  showToast("Follow @oasispizza on X/Twitter!", "info");
                }}
                aria-label="Oasis Pizza X Twitter"
                className={socialCls}
              >
                <TwitterIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  showToast("Watch Oasis Pizza 878°F Hearth baking reels on YouTube!", "info");
                }}
                aria-label="Oasis Pizza YouTube"
                className={socialCls}
              >
                <YoutubeIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:contents">
            <div className="lg:order-2 flex flex-col gap-1.5 sm:gap-2.5">
              <p className="font-label text-[11px] sm:text-label-sm text-champagne uppercase pb-1 border-b border-burgundy/40">Explore</p>
              <Link href="/" onClick={scrollToTop} className={exploreLink}>
                Home
              </Link>
              <Link href="/menu" className={exploreLink}>
                Signature Menu
              </Link>
              <Link href="/builder" className={exploreLink}>
                4-Step Custom Builder
              </Link>
              <Link href="/menu?tab=deals" className={exploreLink}>
                Deals &amp; Combos
              </Link>
              <Link href="/orders" className={exploreLink}>
                Live Order Tracker
              </Link>
            </div>
            <div className="lg:order-4 flex flex-col justify-between gap-3 sm:gap-4">
              <div className="flex flex-col gap-1.5 sm:gap-2.5">
                <p className="font-label text-[11px] sm:text-label-sm text-champagne uppercase pb-1 border-b border-burgundy/40">Policies</p>
                <button type="button" onClick={() => setPolicy("delivery")} className={policyBtn}>
                  Delivery Coverage
                </button>
                <button type="button" onClick={() => setPolicy("refund")} className={policyBtn}>
                  Refund &amp; Cancel
                </button>
                <button type="button" onClick={() => setPolicy("terms")} className={policyBtn}>
                  Terms of Service
                </button>
                <button type="button" onClick={() => setPolicy("privacy")} className={policyBtn}>
                  Privacy Policy
                </button>
              </div>
              <Link
                href="/builder"
                className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-sm shadow-crimson-glow transition-colors duration-state-change"
              >
                <span>Open 878°F Builder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:order-3 rounded-xl bg-charcoal/80 border border-burgundy/45 p-3 sm:p-0 sm:bg-transparent sm:border-0 flex flex-col gap-2 sm:gap-3">
            <div className="flex items-center justify-between gap-2 pb-1 sm:border-b border-burgundy/40">
              <p className="font-label text-[11px] sm:text-label-sm text-champagne uppercase">Attur Flagship Kitchen</p>
              <button
                type="button"
                onClick={() => setHoursOpen((o) => !o)}
                aria-expanded={hoursOpen}
                className="sm:hidden inline-flex items-center gap-1 text-[10px] font-bold text-alabaster/80 hover:text-champagne"
              >
                <span>{hoursOpen ? "Less" : "Hours"}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${hoursOpen ? "rotate-180" : ""}`} />
              </button>
            </div>
            <div className="flex items-start gap-2 text-xs sm:text-body-sm text-pearl/85">
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-crimson shrink-0 mt-0.5" />
              <span>92/206, VOC Nagar, Attur, Salem - 636102</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <a
                href="tel:+918667468455"
                className="inline-flex items-center gap-2 font-body text-xs sm:text-body-sm text-pearl/90 hover:text-champagne transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-basil shrink-0" />
                <span>+91 8667468455</span>
              </a>
              <Link
                href="/builder"
                className="sm:hidden inline-flex items-center gap-1 px-3 py-1 rounded-full bg-crimson text-pearl font-label text-[10px] font-bold shrink-0"
              >
                <span>878°F Builder</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className={`${hoursOpen ? "flex" : "hidden"} sm:flex flex-col gap-2 pt-1 sm:pt-0`}>
              <div className="flex items-start gap-2 text-xs sm:text-body-sm text-pearl/85">
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-champagne shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-pearl">Mon–Sun: 11:00 AM – 11:30 PM</p>
                  <p className="text-[11px] sm:text-xs text-alabaster/75">Fresh dough stretch starts 9:00 AM</p>
                </div>
              </div>
              <a
                href="mailto:orders@oasispizza.com"
                className="inline-flex items-center gap-2 font-body text-xs sm:text-body-sm text-champagne hover:text-pearl transition-colors"
              >
                <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>orders@oasispizza.com</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-4 sm:pt-6 border-t border-burgundy/35 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <p className="font-body text-xs text-alabaster/80">© 2026 Oasis Pizza. Handcrafted Wood-Fired Kitchen.</p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-basil text-pearl font-label text-[11px] uppercase">
              <span className="w-2 h-2 rounded-full bg-pearl" aria-hidden="true" />
              <span>100% Pure Veg Kitchen</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-charcoal border border-champagne/30 text-[11px] font-label text-champagne">
              <ShieldCheck className="w-3.5 h-3.5 text-basil" />
              <span>Razorpay Verified</span>
            </span>
            <span className={payChip}>UPI</span>
            <span className={payChip}>Cards</span>
            <span className={payChip}>NetBanking</span>
          </div>
        </div>
      </div>

      {policy &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            data-lenis-prevent
            className="fixed inset-0 z-[120] bg-obsidian/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setPolicy(null)}
          >
            <div
              className="max-w-md w-full rounded-xl bg-pearl text-obsidian border-2 border-burgundy/35 p-6 shadow-hearth-card space-y-4 max-h-[90dvh] overflow-y-auto my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-burgundy/20 pb-3">
                <h3 className="font-headline text-title-lg text-obsidian">{POLICIES[policy].title}</h3>
                <button
                  type="button"
                  onClick={() => setPolicy(null)}
                  aria-label="Close policy details"
                  className="p-1.5 rounded-full bg-alabaster text-obsidian hover:bg-crimson hover:text-pearl transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="font-body text-body-sm text-obsidian/85 leading-relaxed">{POLICIES[policy].body}</p>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setPolicy(null)}
                  className="px-5 py-2 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-sm transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </footer>
  );
}
