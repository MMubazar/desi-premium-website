"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ChefHat,
  CircleCheck,
  CircleX,
  Clock,
  Flame,
  MapPin,
  Navigation,
  Phone,
  Receipt,
  RefreshCw,
  Sparkles,
  Truck,
} from "lucide-react";
import { api, type Order, type OrderItem } from "@/lib/oasis/api";
import { useToast } from "@/lib/oasis/providers";
import ProtectedRoute from "@/components/oasis/ProtectedRoute";
import LoadingScreen from "@/components/oasis/LoadingScreen";
import StatusBadge from "@/components/oasis/account/StatusBadge";

/**
 * The original backend returned `statusTimeline` and per-item `itemTotalPrice`; the local API names
 * them `statusHistory` / `lineTotal`, so both spellings are accepted.
 */
type TrackedOrder = Omit<Order, "items"> & {
  statusTimeline?: Order["statusHistory"];
  items: (OrderItem & { itemTotalPrice?: number })[];
};

/** Original `WM`: dispatch-panel copy & progress for each order status. */
function trackerCopy(t: string) {
  switch (t) {
    case "PLACED":
      return {
        percent: 15,
        headline: "Rider Gearing Up at Oasis Kitchen",
        subline: "Order Received — preparing dispatch ticket & warming insulated pouch.",
        etaLabel: "Queued for Hearth",
      };
    case "PREPARING":
    case "BAKING":
      return {
        percent: 45,
        headline: "Chef Boxing Fresh Order at Pizzeria",
        subline:
          t === "BAKING"
            ? "In Kitchen — blistering on the stone deck before boxing."
            : "In Kitchen — crafting dough, saucing & boxing fresh order.",
        etaLabel: "In Kitchen",
      };
    case "OUT_FOR_DELIVERY":
      return {
        percent: 80,
        headline: "Rider Actively Cruising Toward Your Pin",
        subline: "Sent to Delivery — sealed Oasis Pizza box hot on the rear rack.",
        etaLabel: "On the Road",
      };
    case "DELIVERED":
      return {
        percent: 100,
        headline: "Arrived at Destination Pin",
        subline: "Delivered warm from our stone hearth to your hands. Enjoy!",
        etaLabel: "Delivered",
      };
    case "PENDING_PAYMENT":
      return {
        percent: 8,
        headline: "Awaiting Payment Verification",
        subline: "Complete payment to queue your kitchen ticket.",
        etaLabel: "Pending Payment",
      };
    default:
      return {
        percent: 15,
        headline: "Tracking Live Dispatch",
        subline: "Connected to kitchen operations.",
        etaLabel: "Active",
      };
  }
}

/** Original `HM`: /orders/:id live tracking page. */
function OrderTracking() {
  const { id: t } = useParams<{ id: string }>();
  const { showToast: e } = useToast();
  const [r, i] = useState<TrackedOrder | null>(null);
  const [a, l] = useState(true);
  const [c, u] = useState<string | null>(null);
  const [h, p] = useState(false);
  const m = async (C = false) => {
    if (t) {
      if (C) p(true);
      else l(true);
      try {
        const A = await api.get(`/orders/${t}`);
        if (A.success && A.data) i(A.data as TrackedOrder);
        else u("Order could not be found");
      } catch (A) {
        u((A as Error).message || "Failed to load order status");
      } finally {
        l(false);
        p(false);
      }
    }
  };
  useEffect(() => {
    m();
    const C = setInterval(() => {
      m(true);
    }, 5000);
    return () => clearInterval(C);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);
  if (a)
    return (
      <div className="bg-pearl min-h-[calc(100vh-140px)] flex flex-col items-center justify-center pb-24 -mb-20">
        <LoadingScreen
          isLoading
          fullScreen={false}
          message="Connecting to live hearth kitchen..."
          subMessage="Tracking preparation & delivery status"
        />
      </div>
    );
  if (c || !r)
    return (
      <div className="bg-pearl min-h-[calc(100vh-140px)] py-20 px-4 pb-24 -mb-20">
        <div className="max-w-xl mx-auto p-8 rounded-3xl bg-alabaster border border-burgundy/40 text-center space-y-4 shadow-hearth-card">
          <CircleX className="w-12 h-12 text-burgundy mx-auto" />
          <h2 className="font-serif text-3xl font-black text-obsidian">Order Not Found</h2>
          <p className="text-sm text-charcoal/80">{c || "Please verify the order reference number."}</p>
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-crimson hover:bg-burgundy text-pearl text-sm font-extrabold shadow-crimson-glow transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>View All Orders</span>
          </Link>
        </div>
      </div>
    );
  const x = r.status === "BAKING" ? "Stone-deck oven baking until molten & crisp" : "Chefs stretching dough, saucing & boxing fresh order",
    b = [
      {
        key: "RECEIVED",
        label: "Order Received",
        desc: "Payment verified & rider queued",
        icon: Clock,
      },
      {
        key: "IN_KITCHEN",
        label: "In Kitchen",
        desc: x,
        icon: r.status === "BAKING" ? Flame : ChefHat,
      },
      {
        key: "SENT_TO_DELIVERY",
        label: "Sent to Delivery",
        desc: "Cruising warm in sealed Oasis box",
        icon: Truck,
      },
    ],
    j = ((C) => {
      switch (C) {
        case "PENDING_PAYMENT":
          return -1;
        case "PLACED":
          return 0;
        case "PREPARING":
        case "BAKING":
          return 1;
        case "OUT_FOR_DELIVERY":
          return 2;
        case "DELIVERED":
          return 3;
        default:
          return 0;
      }
    })(r.status),
    w = r.status === "CANCELLED",
    N = r.status === "DELIVERED",
    _ = r.status === "OUT_FOR_DELIVERY",
    T = trackerCopy(r.status);
  const statusTimeline = r.statusTimeline ?? r.statusHistory;
  return (
    <div className="bg-pearl text-obsidian pb-24 -mb-20 min-h-[calc(100vh-140px)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-sm font-bold text-charcoal hover:text-crimson transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Order History</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-pearl bg-basil px-3.5 py-1.5 rounded-full shadow-sm">
              <span className="w-2 h-2 rounded-full bg-pearl animate-ping" />
              <span>Live Sync (5s)</span>
            </div>
            <button
              type="button"
              onClick={() => m(false)}
              className="p-2.5 rounded-full border border-burgundy/30 bg-alabaster hover:bg-obsidian text-obsidian hover:text-champagne transition-colors shadow-sm"
              title="Refresh order status now"
              aria-label="Refresh order status"
            >
              <RefreshCw className={`w-4 h-4 ${h ? "animate-spin text-crimson" : ""}`} />
            </button>
          </div>
        </div>
        {!w && (
          <section className="rounded-2xl bg-obsidian border border-burgundy/60 ring-1 ring-champagne/25 shadow-hearth-card overflow-hidden text-pearl">
            <div className="px-5 sm:px-7 pt-5 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-burgundy/40">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-champagne">
                  <Navigation className="w-3.5 h-3.5 text-crimson" />
                  <span>Or We Ride • Live Dispatch</span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-pearl leading-tight">{T.headline}</h2>
                <p className="text-xs text-alabaster/85">{T.subline}</p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
                {N ? (
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-basil text-pearl text-xs font-extrabold shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Delivered!</span>
                  </motion.div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-charcoal border border-champagne/40 text-xs font-bold text-champagne">
                    <span className="w-2 h-2 rounded-full bg-crimson animate-pulse" />
                    <span>{T.etaLabel}</span>
                    <span className="text-pearl/75 tabular-nums">({T.percent}%)</span>
                  </div>
                )}
              </div>
            </div>
            <div className="relative h-56 sm:h-64 bg-gradient-to-b from-[#0B0A0C] via-[#161318] to-[#2B0A16] overflow-hidden select-none">
              <div className="absolute top-5 right-10 sm:right-16 w-8 h-8 rounded-full bg-[#D8B26E]/20 border border-[#D8B26E]/45 shadow-[0_0_22px_rgba(216,178,110,0.32)] pointer-events-none" />
              <span className="absolute top-6 left-[18%] w-1 h-1 rounded-full bg-[#F7F3EE]/50" />
              <span className="absolute top-10 left-[44%] w-1.5 h-1.5 rounded-full bg-[#D8B26E]/60" />
              <span className="absolute top-4 left-[68%] w-1 h-1 rounded-full bg-[#F7F3EE]/40" />
              <svg
                viewBox="0 0 960 150"
                preserveAspectRatio="none"
                className="absolute bottom-14 inset-x-0 w-full h-36 pointer-events-none"
                aria-hidden="true"
              >
                <path
                  d="M0 150 L0 95 L42 95 L42 62 L92 62 L92 105 L128 105 L128 45 L186 45 L186 88 L235 88 L235 55 L292 55 L292 98 L355 98 L355 40 L418 40 L418 82 L475 82 L475 68 L538 68 L538 35 L605 35 L605 90 L668 90 L668 58 L732 58 L732 95 L796 95 L796 48 L858 48 L858 88 L915 88 L915 65 L960 65 L960 150 Z"
                  fill="#6B1226"
                  opacity="0.35"
                />
                <path
                  d="M0 150 L0 112 L58 112 L58 84 L118 84 L118 118 L176 118 L176 74 L240 74 L240 115 L312 115 L312 88 L382 88 L382 118 L448 118 L448 76 L512 76 L512 115 L588 115 L588 86 L652 86 L652 118 L720 118 L720 78 L788 78 L788 112 L862 112 L862 84 L960 84 L960 150 Z"
                  fill="#161318"
                />
                <g fill="#D8B26E" opacity="0.40">
                  <rect x="70" y="96" width="8" height="10" rx="1" />
                  <rect x="86" y="96" width="8" height="10" rx="1" />
                  <rect x="192" y="88" width="9" height="11" rx="1" />
                  <rect x="210" y="88" width="9" height="11" rx="1" />
                  <rect x="330" y="100" width="8" height="10" rx="1" />
                  <rect x="466" y="90" width="9" height="11" rx="1" />
                  <rect x="484" y="90" width="9" height="11" rx="1" />
                  <rect x="606" y="98" width="8" height="10" rx="1" />
                  <rect x="742" y="92" width="9" height="11" rx="1" />
                  <rect x="880" y="96" width="8" height="10" rx="1" />
                </g>
              </svg>
              <div className="absolute bottom-0 inset-x-0 h-16 bg-[#0B0A0C] border-t-2 border-[#6B1226]/55">
                <div className="relative h-full mx-12 sm:mx-16">
                  <div
                    className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 opacity-70"
                    style={{
                      backgroundImage: "repeating-linear-gradient(to right, #D8B26E 0, #D8B26E 18px, transparent 18px, transparent 34px)",
                    }}
                  />
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: `${T.percent}%` }}
                    transition={{
                      type: "spring",
                      stiffness: 65,
                      damping: 16,
                    }}
                    className="absolute top-1/2 -translate-y-1/2 left-0 h-1.5 rounded-full bg-gradient-to-r from-[#C81D3B] via-[#D8B26E] to-[#2E7D46] shadow-[0_0_14px_rgba(200,29,59,0.8)]"
                  />
                  {[
                    { pct: 15, label: "Oasis Kitchen" },
                    { pct: 45, label: "Boxing" },
                    { pct: 80, label: "On Way" },
                    { pct: 100, label: "You" },
                  ].map((C) => {
                    const A = T.percent >= C.pct;
                    return (
                      <div
                        style={{ left: `${C.pct}%` }}
                        className="absolute bottom-2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
                        key={C.pct}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full border transition-colors ${A ? (C.pct === 100 && N ? "bg-[#2E7D46] border-[#F7F3EE]" : "bg-[#C81D3B] border-[#F7F3EE]") : "bg-[#161318] border-[#EDE6DD]/50"}`}
                        />
                        <span className="text-[9px] font-bold text-[#EDE6DD]/85 mt-0.5 whitespace-nowrap hidden sm:block">{C.label}</span>
                      </div>
                    );
                  })}
                  <div
                    style={{ left: "100%" }}
                    className="absolute -top-[74px] sm:-top-20 -translate-x-1/2 flex flex-col items-center z-20 pointer-events-none"
                  >
                    <div
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border flex items-center gap-1 shadow-md whitespace-nowrap ${N ? "bg-[#2E7D46] text-[#F7F3EE] border-[#F7F3EE]" : "bg-[#0B0A0C] text-[#D8B26E] border-[#D8B26E]/60"}`}
                    >
                      <MapPin className="w-3 h-3" />
                      <span>{N ? "Arrived!" : "Pin"}</span>
                    </div>
                  </div>
                  <motion.div
                    initial={{ left: "15%" }}
                    animate={{ left: `${T.percent}%` }}
                    transition={{
                      type: "spring",
                      stiffness: 65,
                      damping: 16,
                    }}
                    className="absolute -top-12 -translate-x-1/2 z-20 pointer-events-none"
                  >
                    <motion.div
                      animate={_ ? { y: [0, -2.5, 0] } : { y: 0 }}
                      transition={
                        _
                          ? {
                              duration: 0.45,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }
                          : undefined
                      }
                      className="relative flex items-center"
                    >
                      <AnimatePresence>
                        {(_ || r.status === "PLACED" || r.status === "PREPARING" || r.status === "BAKING") && (
                          <motion.span
                            animate={{
                              x: [-4, -22],
                              opacity: [0.65, 0],
                              scale: [0.6, 1.4],
                            }}
                            transition={{
                              duration: 0.7,
                              repeat: Infinity,
                              ease: "easeOut",
                            }}
                            className="absolute left-0 bottom-3 w-3 h-3 rounded-full bg-[#EDE6DD]/45 blur-[1px]"
                          />
                        )}
                      </AnimatePresence>
                      <span className="absolute right-0 top-3 w-4 h-4 rounded-full bg-[#C81D3B]/45 blur-sm animate-ping pointer-events-none" />
                      <svg
                        viewBox="0 0 120 74"
                        className="w-24 h-16 sm:w-28 sm:h-[72px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)] overflow-visible"
                        aria-label="Oasis Pizza delivery scooter rider"
                      >
                        <defs>
                          <linearGradient id="headlightCone" x1="0%" y1="50%" x2="100%" y2="50%">
                            <stop offset="0%" stopColor="#D8B26E" stopOpacity="0.68" />
                            <stop offset="100%" stopColor="#D8B26E" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <polygon points="88,42 132,30 132,56" fill="url(#headlightCone)" />
                        <g>
                          <rect x="14" y="24" width="26" height="18" rx="3" fill="#EDE6DD" stroke="#0B0A0C" strokeWidth="1.5" />
                          <rect x="14" y="24" width="26" height="5" rx="2" fill="#C81D3B" />
                          <circle cx="27" cy="35" r="4" fill="#2E7D46" />
                        </g>
                        <path d="M 48 26 L 62 24 L 68 38 L 48 42 Z" fill="#161318" stroke="#D8B26E" strokeWidth="1.2" />
                        <path d="M 60 28 L 76 32" stroke="#D8B26E" strokeWidth="3.5" strokeLinecap="round" />
                        <circle cx="56" cy="17" r="8" fill="#C81D3B" stroke="#0B0A0C" strokeWidth="1.5" />
                        <path d="M 57 14 Q 64 15 64 19 L 57 20 Z" fill="#F7F3EE" />
                        <path
                          d="M 22 48 L 46 48 L 58 54 L 78 52 L 85 32 L 74 30 L 70 46 L 44 46 L 40 42 L 22 42 Z"
                          fill="#C81D3B"
                          stroke="#0B0A0C"
                          strokeWidth="1.5"
                        />
                        <path d="M 42 39 L 60 39 Q 64 42 58 44 L 42 44 Z" fill="#0B0A0C" />
                        <circle cx="84" cy="40" r="3" fill="#D8B26E" />
                        <motion.g
                          animate={_ ? { rotate: 360 } : { rotate: 0 }}
                          transition={
                            _
                              ? {
                                  duration: 0.65,
                                  repeat: Infinity,
                                  ease: "linear",
                                }
                              : undefined
                          }
                          style={{ transformOrigin: "30px 56px" }}
                        >
                          <circle cx="30" cy="56" r="10" fill="#0B0A0C" stroke="#EDE6DD" strokeWidth="2" />
                          <circle cx="30" cy="56" r="4" fill="#D8B26E" />
                          <line x1="23" y1="56" x2="37" y2="56" stroke="#D8B26E" strokeWidth="1" />
                          <line x1="30" y1="49" x2="30" y2="63" stroke="#D8B26E" strokeWidth="1" />
                        </motion.g>
                        <motion.g
                          animate={_ ? { rotate: 360 } : { rotate: 0 }}
                          transition={
                            _
                              ? {
                                  duration: 0.65,
                                  repeat: Infinity,
                                  ease: "linear",
                                }
                              : undefined
                          }
                          style={{ transformOrigin: "82px 56px" }}
                        >
                          <circle cx="82" cy="56" r="10" fill="#0B0A0C" stroke="#EDE6DD" strokeWidth="2" />
                          <circle cx="82" cy="56" r="4" fill="#D8B26E" />
                          <line x1="75" y1="56" x2="89" y2="56" stroke="#D8B26E" strokeWidth="1" />
                          <line x1="82" y1="49" x2="82" y2="63" stroke="#D8B26E" strokeWidth="1" />
                        </motion.g>
                      </svg>
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </div>
            <div className="mx-5 sm:mx-7 mb-6 mt-5 bg-charcoal rounded-xl border border-champagne/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-charred border-2 border-ember text-cheese flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    two_wheeler
                  </span>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-headline text-title-lg text-cream">Vikram Rao</h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-basil text-on-success font-label text-label-sm">Verified Partner</span>
                  </div>
                  <p className="font-body text-body-sm text-cream/85 tabular-nums">
                    4.9 ★ (1,120+ rides) · Scooter TN-77-K-4821 · Thermal Box Sealed
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => e("Connecting masked relay call to Vikram Rao (+91 8667468455)...", "info")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ember hover:bg-rust text-on-primary hover:text-cream font-label text-label-sm transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    call
                  </span>
                  <span>Call Rider</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard && r?.deliveryAddress)
                      navigator.clipboard
                        .writeText(`${r.deliveryAddress.street}, ${r.deliveryAddress.city} ${r.deliveryAddress.postalCode}`)
                        .catch(() => {});
                    e("Delivery drop-pin copied and shared with dispatch!", "success");
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-charred hover:bg-espresso text-cream border border-cheese/35 font-label text-label-sm transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    share_location
                  </span>
                  <span>Share Pin</span>
                </button>
              </div>
            </div>
          </section>
        )}
        <div className="p-6 sm:p-8 rounded-xl bg-alabaster border border-burgundy/25 shadow-hearth-card space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-burgundy/15">
            <div>
              <span className="text-[11px] font-extrabold text-burgundy uppercase tracking-widest block mb-1">Order Reference</span>
              <h1 className="font-serif text-3xl sm:text-4xl font-black text-obsidian">#{r.orderNumber}</h1>
              <p className="text-xs text-charcoal/80 mt-1 font-medium">
                {"Placed on "}
                {new Date(r.createdAt).toLocaleDateString()}
                {" at"} {new Date(r.createdAt).toLocaleTimeString()}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={r.status} />
            </div>
          </div>
          {w ? (
            <div className="p-6 rounded-3xl bg-obsidian border border-crimson/50 text-pearl flex items-center gap-4">
              <CircleX className="w-8 h-8 text-crimson shrink-0" />
              <div>
                <h3 className="font-serif font-bold text-base text-champagne">This order has been cancelled</h3>
                <p className="text-xs text-alabaster mt-0.5">
                  If you need assistance regarding this order, please reach out to orders@oasispizza.com.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="pt-2 pb-2 relative">
                <div className="hidden md:block absolute top-11 left-[16%] right-[16%] h-1.5 bg-pearl rounded-full border border-champagne/50 z-0 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-basil via-basil to-crimson rounded-full transition-all duration-700"
                    style={{
                      width: `${j <= 0 ? 0 : Math.min(100, (j / (b.length - 1)) * 100)}%`,
                    }}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 relative z-10">
                  {b.map((C, A) => {
                    const D = C.icon;
                    const P = j > A;
                    const R = j === A;
                    return (
                      <div
                        className={`flex md:flex-col items-center md:text-center gap-4 md:gap-3 p-4 rounded-lg transition-all duration-300 ${R ? "bg-obsidian text-pearl border-2 border-crimson shadow-crimson-glow" : P ? "bg-pearl text-obsidian border-2 border-basil/70 shadow-warm-sm" : "bg-pearl/60 text-charcoal/75 border border-burgundy/20 opacity-80"}`}
                        key={C.key}
                      >
                        <div className="relative shrink-0">
                          {R && <span className="absolute -inset-1.5 rounded-lg bg-crimson/45 animate-ping" />}
                          <div
                            className={`relative w-12 h-12 rounded-lg flex items-center justify-center transition-all ${R ? "bg-crimson text-pearl shadow-crimson-glow" : P ? "bg-basil text-pearl" : "bg-alabaster text-charcoal border border-burgundy/25"}`}
                          >
                            {P ? <CircleCheck className="w-6 h-6" /> : <D className={`w-6 h-6 ${R ? "animate-pulse" : ""}`} />}
                          </div>
                        </div>
                        <div className="text-left md:text-center">
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider block ${R ? "text-champagne" : P ? "text-basil" : "text-charcoal/70"}`}
                          >
                            {P ? "Completed" : R ? "Active Stage" : "Upcoming"}
                          </span>
                          <h4 className={`font-serif text-sm sm:text-base font-black mt-0.5 ${R ? "text-pearl" : "text-obsidian"}`}>
                            {C.label}
                          </h4>
                          <p className={`text-[11px] mt-0.5 leading-snug ${R ? "text-alabaster" : "text-charcoal/80"}`}>{C.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {N && (
                <div className="p-4 rounded-2xl bg-basil/15 border-2 border-basil flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-basil text-pearl flex items-center justify-center shrink-0">
                      <CircleCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-serif text-base font-black text-obsidian block">Delivered & Enjoy!</span>
                      <span className="text-xs text-charcoal/85 font-medium">
                        Your sealed Oasis Pizza box arrived at your destination pin.
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-basil text-pearl text-[11px] font-extrabold uppercase tracking-wider">
                    Completed
                  </span>
                </div>
              )}
            </div>
          )}
          {statusTimeline && statusTimeline.length > 0 && (
            <div className="pt-5 border-t border-burgundy/15">
              <h3 className="font-extrabold text-xs uppercase tracking-widest text-charcoal/80 mb-3">Kitchen & Delivery Updates</h3>
              <div className="space-y-2.5 bg-pearl/90 rounded-2xl p-4 border border-champagne/40">
                {statusTimeline.map((C, A) => (
                  <div className="flex items-start gap-3 text-xs" key={A}>
                    <span className="w-2 h-2 rounded-full bg-crimson mt-1.5 shrink-0" />
                    <div>
                      <span className="text-obsidian font-bold">{C.status}</span>
                      {C.note && (
                        <span className="text-charcoal/85">
                          {" — "}
                          {C.note}
                        </span>
                      )}
                      <span className="text-[10px] text-charcoal/70 block font-semibold mt-0.5">
                        {new Date(C.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="p-6 sm:p-7 rounded-3xl bg-alabaster border border-burgundy/25 shadow-warm-md space-y-4">
            <h3 className="font-serif text-lg font-black text-obsidian flex items-center gap-2">
              <MapPin className="w-5 h-5 text-crimson" />
              <span>Delivery Destination</span>
            </h3>
            <div className="text-sm text-charcoal/85 space-y-2 bg-pearl p-5 rounded-2xl border border-champagne/45">
              <p className="font-bold text-obsidian">{r.deliveryAddress.street}</p>
              <p>
                {r.deliveryAddress.city}
                {", "}
                {r.deliveryAddress.state}
                {" —"} {r.deliveryAddress.postalCode}
              </p>
              <p className="flex items-center gap-2 pt-2 border-t border-champagne/35 text-xs text-burgundy font-extrabold">
                <Phone className="w-3.5 h-3.5 text-crimson" />
                <span>
                  {"Contact: "}
                  {r.deliveryAddress.phone}
                </span>
              </p>
              {r.deliveryAddress.instructions && (
                <p className="text-xs text-charcoal/80 italic pt-1">Note: “{r.deliveryAddress.instructions}”</p>
              )}
            </div>
          </div>
          <div className="p-6 sm:p-7 rounded-3xl bg-alabaster border border-burgundy/25 shadow-warm-md space-y-4">
            <h3 className="font-serif text-lg font-black text-obsidian flex items-center gap-2">
              <Receipt className="w-5 h-5 text-crimson" />
              <span>Itemized Order Snapshot</span>
            </h3>
            <div className="space-y-3 divide-y divide-burgundy/15 text-xs bg-pearl p-4 rounded-2xl border border-champagne/45">
              {r.items.map((C, A) => {
                return (
                  <div className="pt-2.5 first:pt-0 flex justify-between gap-4" key={A}>
                    <div>
                      <span className="font-bold text-obsidian block">
                        {C.quantity}
                        {"x "}
                        {C.name}
                      </span>
                      <span className="text-charcoal/80">
                        {"Crust: "}
                        {C.base?.name}
                        {" | Sauce: "}
                        {C.sauce?.name}
                        {" | Cheese:"} {C.cheese?.name}
                      </span>
                      {(C.veggies?.length ?? 0) > 0 && (
                        <span className="text-charcoal/80 block">
                          {"Toppings: "}
                          {C.veggies.map((V) => V.name).join(", ")}
                        </span>
                      )}
                    </div>
                    <span className="font-bold text-obsidian whitespace-nowrap tabular-nums">₹{C.itemTotalPrice ?? C.lineTotal}</span>
                  </div>
                );
              })}
            </div>
            <div className="pt-2 text-xs space-y-1.5 text-charcoal/85">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-obsidian font-bold tabular-nums">₹{r.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (5%)</span>
                <span className="text-obsidian font-bold tabular-nums">₹{r.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span className="text-obsidian font-bold tabular-nums">₹{r.deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-burgundy/15 font-bold text-sm text-obsidian">
                <span>Total Paid (Razorpay)</span>
                <span className="font-serif text-2xl text-burgundy font-black tabular-nums">₹{r.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <ProtectedRoute>
      <OrderTracking />
    </ProtectedRoute>
  );
}
