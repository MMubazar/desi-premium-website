"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleAlert, CircleCheck, Clock, LogOut, Mail, MapPin, Shield, ShoppingBag, Sparkles } from "lucide-react";
import { api, type Order } from "@/lib/oasis/api";
import { useAuth, useFulfillment, useToast } from "@/lib/oasis/providers";
import ProtectedRoute from "@/components/oasis/ProtectedRoute";
import StatusBadge from "@/components/oasis/account/StatusBadge";

/** Original `GM`: /profile. */
function Profile() {
  const { user: t, isAdmin: e, isStaff: r, logout: i } = useAuth();
  const { showToast: a } = useToast();
  const { mode: l, deliveryAddress: c, updateDeliveryAddress: u } = useFulfillment();
  const h = useRouter();
  const [p, m] = useState(false);
  const [x, b] = useState<Order[]>([]);
  const [y, j] = useState(true);
  const [w, N] = useState({
    street: c.street || "",
    city: c.city || "",
    state: c.state || "",
    postalCode: c.postalCode || "",
    phone: c.phone || "",
  });
  const [_, T] = useState(false);
  // The original read `user.isVerified`; the local API exposes `isEmailVerified`.
  const isVerified = !!((t as { isVerified?: boolean } | null)?.isVerified ?? t?.isEmailVerified);
  useEffect(() => {
    if (!t) {
      h.push("/login");
      return;
    }
    (async () => {
      try {
        j(true);
        const R = await api.get("/orders/my");
        if (R.success && Array.isArray(R.data)) b((R.data as Order[]).slice(0, 4));
      } catch {
      } finally {
        j(false);
      }
    })();
  }, [t, h]);
  const C = async () => {
    if (t?.email) {
      m(true);
      try {
        const P = await api.post("/auth/resend-verification", {
          email: t.email,
        });
        a(P.message || "Verification link sent to your email!", "success");
      } catch (P) {
        a((P as Error).message || "Failed to dispatch verification email", "error");
      } finally {
        m(false);
      }
    }
  };
  const A = (P: React.FormEvent<HTMLFormElement>) => {
    P.preventDefault();
    u(w);
    T(true);
    a("Delivery address preferences saved!", "success");
    setTimeout(() => T(false), 3000);
  };
  // Original: `logout(); navigate("/")`. Next navigations are async, so logging out first would let
  // ProtectedRoute bounce us to /login before "/" renders — sign out once this page has unmounted instead.
  const pendingLogout = useRef(false);
  useEffect(
    () => () => {
      if (pendingLogout.current) i();
    },
    [i],
  );
  const D = () => {
    pendingLogout.current = true;
    h.push("/");
  };
  return t ? (
    <div className="bg-surface text-on-surface min-h-[calc(100vh-140px)] pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
        <div className="p-6 sm:p-8 rounded-xl bg-charred text-cream border border-cheese/35 shadow-hearth-card flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-ember text-on-primary border-2 border-cheese/60 flex items-center justify-center font-headline text-3xl font-black shrink-0">
            {t.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <h1 className="font-headline text-headline-md text-cream">{t.name}</h1>
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="px-3 py-1 rounded-full font-label text-label-sm bg-cheese text-on-warning uppercase">{t.role}</span>
                {isVerified ? (
                  <span className="px-3 py-1 rounded-full font-label text-label-sm bg-basil text-on-success inline-flex items-center gap-1">
                    <CircleCheck className="w-3.5 h-3.5" />
                    <span>Email Verified</span>
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full font-label text-label-sm bg-rust text-on-error inline-flex items-center gap-1">
                    <CircleAlert className="w-3.5 h-3.5" />
                    <span>Unverified</span>
                  </span>
                )}
              </div>
            </div>
            <p className="text-body-sm text-sand flex items-center justify-center sm:justify-start gap-2">
              <Mail className="w-4 h-4 text-cheese" />
              <span>{t.email}</span>
            </p>
            {!isVerified && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={C}
                  disabled={p}
                  className="text-xs font-bold text-cheese hover:text-ember hover:underline inline-flex items-center gap-1.5"
                >
                  {p ? "Sending..." : "Resend verification link"}
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={D}
            className="px-5 py-2.5 rounded-full border border-cheese/35 bg-espresso hover:bg-rust text-cream font-label text-label-sm flex items-center gap-2 transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <article className="lg:col-span-5 bg-surface-container rounded-xl border border-espresso/20 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-charred">Saved Fulfillment</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-charred text-cheese font-label text-label-sm uppercase">{l}</span>
            </div>
            <div className="bg-pearl rounded-lg border border-burgundy/20 p-4 space-y-1">
              <span className="font-label text-label-sm text-burgundy uppercase block">Saved Address</span>
              <p className="font-body text-body-sm font-bold text-obsidian">
                {c.street ? `${c.street}, ${c.city}` : "No street saved yet — add below"}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 pt-1">
              <Link
                href="/orders"
                className="p-4 rounded-lg bg-pearl border border-burgundy/20 hover:border-crimson transition-colors flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-crimson shrink-0" />
                  <div>
                    <p className="font-label text-label-lg text-obsidian">Full Order History</p>
                    <p className="font-body text-xs text-charcoal/80">Inspect receipts & tracking</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-charcoal/70 group-hover:text-crimson shrink-0" />
              </Link>
              {e || r ? (
                <Link
                  href="/admin/dashboard"
                  className="p-4 rounded-lg bg-pearl border border-burgundy/20 hover:border-crimson transition-colors flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-crimson shrink-0" />
                    <div>
                      <p className="font-label text-label-lg text-obsidian">{e ? "Admin Command Portal" : "Staff Kitchen Portal"}</p>
                      <p className="font-body text-xs text-charcoal/80">Orders, inventory & alerts</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-charcoal/70 group-hover:text-crimson shrink-0" />
                </Link>
              ) : (
                <Link
                  href="/builder"
                  className="p-4 rounded-lg bg-pearl border border-burgundy/20 hover:border-crimson transition-colors flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-crimson shrink-0" />
                    <div>
                      <p className="font-label text-label-lg text-obsidian">Custom Pizza Studio</p>
                      <p className="font-body text-xs text-charcoal/80">Build 4-step artisan pies</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-charcoal/70 group-hover:text-crimson shrink-0" />
                </Link>
              )}
            </div>
          </article>
          <article className="lg:col-span-7 bg-alabaster rounded-xl border border-burgundy/25 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-title-lg text-obsidian">Recent Order History</h2>
              <Link href="/orders" className="font-label text-label-sm text-crimson hover:text-burgundy">
                View All →
              </Link>
            </div>
            {y ? (
              <p className="font-body text-body-sm text-charcoal/80 py-4">Loading recent orders...</p>
            ) : x.length === 0 ? (
              <div className="bg-pearl rounded-lg border border-burgundy/20 p-6 text-center space-y-3">
                <ShoppingBag className="w-8 h-8 text-crimson mx-auto" />
                <p className="font-body text-body-sm text-charcoal/80">
                  You haven&apos;t placed an order yet. Fire up a wood-fired pie from our menu!
                </p>
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-sm transition-colors shadow-crimson-glow"
                >
                  <span>Browse Signature Menu</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {x.map((P) => (
                  <div
                    className="bg-pearl rounded-lg border border-burgundy/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    key={P._id}
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-label text-label-lg text-obsidian tabular-nums">#{P.orderNumber}</span>
                        <StatusBadge status={P.status} />
                      </div>
                      <p className="font-body text-body-sm text-charcoal/80 mt-1">
                        {P.items.map((R) => `${R.quantity}× ${R.name}`).join(" · ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-label text-label-lg text-obsidian tabular-nums">₹{P.totalAmount.toFixed(0)}</span>
                      <Link
                        href={`/orders/${P.orderNumber}`}
                        className="px-4 py-2 rounded-full bg-obsidian hover:bg-burgundy text-champagne font-label text-label-sm transition-colors"
                      >
                        Track Order
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        </section>
        <section className="p-6 sm:p-8 rounded-xl bg-alabaster border border-burgundy/25 shadow-md space-y-6">
          <div className="pb-4 border-b border-burgundy/15 space-y-1">
            <h2 className="font-headline text-title-lg text-obsidian flex items-center gap-2">
              <MapPin className="w-5 h-5 text-crimson" />
              <span>Default Delivery Address</span>
            </h2>
            <p className="font-body text-body-sm text-charcoal/80">
              Keep your preferred street address ready for instant Razorpay checkout.
            </p>
          </div>
          <form onSubmit={A} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block font-label text-label-sm uppercase text-obsidian">Street Address</label>
                <input
                  type="text"
                  value={w.street}
                  onChange={(P) => N({ ...w, street: P.target.value })}
                  placeholder="92/206, VOC Nagar, Attur"
                  className="w-full px-4 py-2.5 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-body-md focus:outline-none focus:border-crimson"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-label text-label-sm uppercase text-obsidian">City</label>
                <input
                  type="text"
                  value={w.city}
                  onChange={(P) => N({ ...w, city: P.target.value })}
                  placeholder="Attur, Salem"
                  className="w-full px-4 py-2.5 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-body-md focus:outline-none focus:border-crimson"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-label text-label-sm uppercase text-obsidian">State</label>
                <input
                  type="text"
                  value={w.state}
                  onChange={(P) => N({ ...w, state: P.target.value })}
                  placeholder="Tamil Nadu"
                  className="w-full px-4 py-2.5 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-body-md focus:outline-none focus:border-crimson"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-label text-label-sm uppercase text-obsidian">Postal Code</label>
                <input
                  type="text"
                  value={w.postalCode}
                  onChange={(P) => N({ ...w, postalCode: P.target.value })}
                  placeholder="636102"
                  className="w-full px-4 py-2.5 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-body-md tabular-nums focus:outline-none focus:border-crimson"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-label text-label-sm uppercase text-obsidian">Phone Number</label>
                <input
                  type="tel"
                  value={w.phone}
                  onChange={(P) => N({ ...w, phone: P.target.value })}
                  placeholder="8667468455"
                  className="w-full px-4 py-2.5 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-body-md tabular-nums focus:outline-none focus:border-crimson"
                  required
                />
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-7 py-3 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-sm shadow-crimson-glow transition-colors duration-state-change"
              >
                {_ ? "Saved Successfully!" : "Save Address Preferences"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  ) : null;
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  );
}
