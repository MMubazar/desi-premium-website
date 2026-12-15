"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Clock, Flame, House, LogOut, MapPin, ShoppingBag, Store, Truck, User, UtensilsCrossed, X } from "lucide-react";
import { scrollToTop, useAuth, useCart, useFulfillment } from "@/lib/oasis/providers";

type LenisLike = { stop?: () => void; start?: () => void };

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount, openCartDrawer } = useCart();
  const { mode, selectedOutlet, deliveryAddress, openFulfillmentModal } = useFulfillment();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen || typeof document === "undefined") return;
    const w = window as unknown as { __lenis?: LenisLike; __oasisLenis?: LenisLike };
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";
    document.body.style.overflow = "hidden";
    w.__lenis?.stop?.();
    w.__oasisLenis?.stop?.();
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.documentElement.style.overscrollBehavior = prevOverscroll;
      document.body.style.overflow = prevBody;
      w.__lenis?.start?.();
      w.__oasisLenis?.start?.();
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    router.push("/");
    scrollToTop();
  };
  const goHome = () => {
    setMobileOpen(false);
    setMenuOpen(false);
    scrollToTop();
  };
  const isActive = (to: string, end = false) =>
    end ? pathname === to : pathname === to || (pathname ?? "").startsWith(to + "/");
  const navClass = (active: boolean) =>
    `font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${active ? "text-champagne underline decoration-crimson decoration-2 underline-offset-8" : "text-pearl hover:text-champagne"}`;

  const pillLabel = mode === "delivery" ? deliveryAddress.city || "Delivery" : selectedOutlet?.neighborhood || "Takeaway";

  const mobileDrawer =
    mobileOpen &&
    typeof document !== "undefined" &&
    createPortal(
      <div
        className="fixed inset-0 h-[100dvh] z-[110] lg:hidden flex justify-end overflow-hidden"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label="Mobile page shortcuts drawer"
      >
        <div onClick={() => setMobileOpen(false)} className="fixed inset-0 bg-obsidian/75 backdrop-blur-md" />
        <nav
          aria-label="Mobile navigation shortcuts"
          className="relative z-10 w-full max-w-sm h-[100dvh] glass-obsidian border-y-0 border-r-0 text-pearl flex flex-col justify-between overflow-hidden"
        >
          <div className="px-4 py-2.5 border-b border-burgundy/40 flex items-center justify-between gap-2 shrink-0">
            <Link href="/" onClick={goHome} className="flex items-center gap-2 group">
              <span className="w-8 h-8 rounded-full bg-crimson border border-champagne/50 overflow-hidden shrink-0 shadow-crimson-glow">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/oasis-logo.svg" alt="Oasis Pizza Logo" className="w-full h-full object-cover" />
              </span>
              <div>
                <span className="font-headline text-base font-extrabold text-pearl group-hover:text-champagne block leading-tight">Oasis Pizza</span>
                <span className="text-[9px] font-label uppercase tracking-[0.18em] text-champagne block leading-tight">Wood-Fired 878°F</span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="w-8 h-8 rounded-full bg-charcoal border border-champagne/35 text-pearl hover:bg-crimson transition-colors flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="px-4 py-3 flex-1 flex flex-col justify-start gap-2 min-h-0">
            <p className="text-[9px] font-label uppercase tracking-[0.2em] text-champagne font-bold">Pages &amp; Shortcuts</p>
            <MobileLink href="/" onClick={goHome} icon={<House className="w-3.5 h-3.5" />} title="Home" sub="Main showcase & offers" />
            <MobileLink href="/menu" onClick={() => setMobileOpen(false)} icon={<UtensilsCrossed className="w-3.5 h-3.5" />} title="Menu" sub="Pure Veg artisan pizzas & deals" />
            <MobileLink
              href="/builder"
              onClick={() => setMobileOpen(false)}
              iconClass="border-crimson/50 text-crimson"
              icon={<Flame className="w-3.5 h-3.5" />}
              title="Custom Pizza Builder"
              sub="4-step 878°F hearth studio"
            />
            <MobileLink
              href="/orders"
              onClick={() => setMobileOpen(false)}
              iconClass="border-basil/45 text-basil"
              icon={<Clock className="w-3.5 h-3.5" />}
              title="My Orders"
              sub="Live oven & rider tracker"
            />
            <MobileLink
              href={isAuthenticated ? "/profile" : "/login"}
              onClick={() => setMobileOpen(false)}
              iconClass="border-champagne/30 text-pearl"
              icon={<User className="w-3.5 h-3.5" />}
              title={isAuthenticated ? "Account & Profile" : "Account / Sign In"}
              sub={isAuthenticated ? user?.email : "Sign in or continue with Google"}
              subClass="text-[10.5px] text-alabaster/70 truncate max-w-[205px] block leading-tight"
            />
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openFulfillmentModal();
              }}
              className="w-full text-left flex items-center justify-between px-3 py-2 rounded-xl bg-charcoal/85 hover:bg-burgundy/40 border border-champagne/35 hover:border-crimson transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-crimson/20 border border-crimson/50 flex items-center justify-center text-crimson shrink-0">
                  {mode === "delivery" ? <Truck className="w-3.5 h-3.5" /> : <Store className="w-3.5 h-3.5" />}
                </span>
                <div className="min-w-0">
                  <span className="font-label text-[13px] font-bold text-pearl block leading-tight">Delivery / Takeaway Mode</span>
                  <span className="text-[10.5px] text-champagne font-semibold block leading-tight truncate">
                    Active: {mode === "delivery" ? "Doorstep Delivery" : "Attur Kitchen Pickup"}
                  </span>
                </div>
              </div>
            </button>
          </div>
          <div className="px-4 py-2.5 border-t border-burgundy/40 flex flex-col gap-1.5 bg-charcoal/50 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openCartDrawer();
              }}
              className="w-full py-2.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-crimson-glow transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Open Cart ({itemCount})</span>
            </button>
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2 rounded-full bg-obsidian border border-burgundy/50 text-champagne hover:text-pearl font-label text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </nav>
      </div>,
      document.body,
    );

  return (
    <header className="sticky top-0 z-50 glass-obsidian border-x-0 border-t-0 text-pearl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-4">
        <Link href="/" onClick={goHome} className="flex items-center gap-2.5 shrink-0 group">
          <span className="w-9 h-9 rounded-full bg-crimson text-pearl flex items-center justify-center overflow-hidden border border-champagne/45 shrink-0 shadow-crimson-glow">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/oasis-logo.svg" alt="Oasis Pizza Logo" className="w-full h-full object-cover" />
          </span>
          <span className="font-headline text-lg sm:text-title-lg text-pearl group-hover:text-champagne tracking-tight transition-colors whitespace-nowrap">
            Oasis Pizza
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 shrink-0" aria-label="Primary">
          <Link href="/" onClick={goHome} className={navClass(isActive("/", true))} aria-current={isActive("/", true) ? "page" : undefined}>
            Home
          </Link>
          <Link href="/menu" className={navClass(isActive("/menu"))} aria-current={isActive("/menu") ? "page" : undefined}>
            Menu
          </Link>
          <Link href="/builder" className={navClass(isActive("/builder"))} aria-current={isActive("/builder") ? "page" : undefined}>
            Custom Builder
          </Link>
          <Link href="/orders" className={navClass(isActive("/orders"))} aria-current={isActive("/orders") ? "page" : undefined}>
            My Orders
          </Link>
        </nav>
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 whitespace-nowrap">
          <button
            type="button"
            onClick={openFulfillmentModal}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-charcoal hover:bg-burgundy/40 border border-champagne/30 text-xs font-label text-pearl hover:text-champagne transition-colors"
            title="Select delivery or takeaway mode"
          >
            <MapPin className="w-3.5 h-3.5 text-crimson shrink-0" />
            <span className="max-w-[95px] truncate">{pillLabel}</span>
          </button>
          <div className="hidden lg:flex items-center">
            {isAuthenticated ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-champagne/35 text-pearl hover:border-crimson bg-charcoal font-label text-label-sm transition-colors"
                  aria-expanded={menuOpen}
                  aria-label="Account menu"
                >
                  <span className="w-6 h-6 rounded-full bg-champagne text-obsidian flex items-center justify-center font-black text-xs shrink-0">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                  </span>
                  <span className="max-w-[85px] truncate">{user?.name?.split(" ")[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-champagne shrink-0" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2.5 w-60 rounded-xl glass-obsidian p-2 z-50 text-pearl ring-1 ring-champagne/25">
                    <div className="px-3 py-2.5 border-b border-burgundy/35 mb-1">
                      <p className="text-[10px] uppercase tracking-wider font-bold text-champagne">Signed in as</p>
                      <p className="text-xs font-bold text-pearl truncate mt-0.5">{user?.email}</p>
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs text-pearl/90 hover:text-champagne hover:bg-obsidian rounded-lg transition-colors font-semibold"
                    >
                      <User className="w-3.5 h-3.5 text-champagne" />
                      My Profile
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs text-pearl/90 hover:text-champagne hover:bg-obsidian rounded-lg transition-colors font-semibold"
                    >
                      <Clock className="w-3.5 h-3.5 text-basil" />
                      Order History &amp; Tracking
                    </Link>
                    <div className="pt-1.5 mt-1.5 border-t border-burgundy/35">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-crimson hover:text-pearl hover:bg-burgundy rounded-lg transition-colors font-bold"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-champagne/35 text-pearl hover:border-crimson bg-charcoal font-label text-label-sm transition-colors"
              >
                <span className="material-symbols-outlined text-body-md text-champagne" aria-hidden="true">
                  person
                </span>
                <span>Sign In</span>
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={openCartDrawer}
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-lg shadow-crimson-glow transition-colors duration-state-change shrink-0"
            aria-label="View Cart"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              shopping_bag
            </span>
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-obsidian text-champagne border border-champagne/30 font-label text-label-sm tabular-nums">
              {itemCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-charcoal border border-champagne/35 text-pearl hover:border-crimson transition-colors shrink-0"
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>
      {mobileDrawer}
    </header>
  );
}

function MobileLink({
  href,
  onClick,
  icon,
  iconClass = "border-champagne/30 text-champagne",
  title,
  sub,
  subClass = "text-[10.5px] text-alabaster/70 block leading-tight truncate",
}: {
  href: string;
  onClick: () => void;
  icon: React.ReactNode;
  iconClass?: string;
  title: string;
  sub?: string;
  subClass?: string;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center justify-between px-3 py-2 rounded-xl bg-charcoal/85 hover:bg-burgundy/40 border border-burgundy/45 hover:border-crimson transition-colors"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className={`w-8 h-8 rounded-lg bg-obsidian border ${iconClass} flex items-center justify-center shrink-0`}>{icon}</span>
        <div className="min-w-0">
          <span className="font-label text-[13px] font-bold text-pearl block leading-tight">{title}</span>
          <span className={subClass}>{sub}</span>
        </div>
      </div>
    </Link>
  );
}
