"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Clock, Flame, ShieldCheck } from "lucide-react";
import { scrollToTop, useAuth, useToast, type User } from "@/lib/oasis/providers";

type AuthLayoutProps = {
  eyebrow: string;
  headline: string;
  headlineAccent?: string;
  subtitle: string;
  backLink?: { to: string; label: string };
  children: React.ReactNode;
};

/** Original `Vc`: split auth card (obsidian brand panel + alabaster form panel). */
export default function AuthLayout({ eyebrow, headline, headlineAccent, subtitle, backLink, children }: AuthLayoutProps) {
  return (
    <div className="bg-pearl text-obsidian min-h-[calc(100dvh-104px)] flex items-center justify-center px-4 py-4 sm:py-6 lg:py-4">
      <div className="max-w-5xl w-full rounded-xl overflow-hidden border border-burgundy/30 shadow-hearth-card grid grid-cols-1 lg:grid-cols-12 bg-alabaster">
        <div className="lg:col-span-5 bg-obsidian text-pearl p-5 sm:p-7 lg:p-6 relative overflow-hidden flex flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-r border-burgundy/40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-burgundy/45 blur-[70px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-16 w-64 h-64 rounded-full bg-crimson/20 blur-[70px]"
          />
          <div className="space-y-4 relative z-10">
            <Link href="/" onClick={scrollToTop} className="inline-flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-full bg-crimson border border-champagne/50 overflow-hidden shrink-0 shadow-crimson-glow">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/oasis-logo.svg" alt="Oasis Pizza Logo" className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="font-headline text-base sm:text-lg font-extrabold text-pearl group-hover:text-champagne transition-colors block leading-tight">
                  {"Oasis "}
                  <span className="italic text-champagne font-semibold">Pizza</span>
                </span>
                <span className="text-[10px] font-label uppercase tracking-[0.18em] text-alabaster/75">Wood-Fired Artisan</span>
              </div>
            </Link>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-charcoal border border-champagne/40 text-champagne font-label text-label-sm uppercase">
                <Flame className="w-3.5 h-3.5 text-crimson" />
                <span>{eyebrow}</span>
              </span>
              <h1 className="font-headline text-2xl sm:text-3xl font-black text-pearl leading-tight">
                {headline} {headlineAccent && <span className="italic text-champagne inline">{headlineAccent}</span>}
              </h1>
              <p className="font-body text-xs sm:text-body-sm text-alabaster/85 leading-relaxed">{subtitle}</p>
            </div>
          </div>
          <div className="space-y-2 pt-3 border-t border-burgundy/40 relative z-10 text-xs">
            <div className="flex items-center gap-2 text-pearl/90">
              <Flame className="w-4 h-4 text-crimson shrink-0" />
              <span>Save 4-step custom pizza creations & quick reorder</span>
            </div>
            <div className="flex items-center gap-2 text-pearl/90">
              <Clock className="w-4 h-4 text-champagne shrink-0" />
              <span>Track live stone-oven bake & rider delivery</span>
            </div>
            <div className="flex items-center gap-2 text-pearl/90">
              <ShieldCheck className="w-4 h-4 text-basil shrink-0" />
              <span>Razorpay verified checkout & one-tap addresses</span>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7 bg-alabaster p-5 sm:p-7 lg:px-8 lg:py-6 flex flex-col justify-center space-y-3 sm:space-y-3.5">
          {backLink && (
            <div>
              <Link
                href={backLink.to}
                className="inline-flex items-center gap-1.5 font-label text-label-sm text-burgundy hover:text-crimson transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{backLink.label}</span>
              </Link>
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

/** Original `gg`: "Continue with Google" button. */
export function GoogleSignInButton({
  onSuccess,
  onStatusMessage,
  label = "Continue with Google",
}: {
  onSuccess?: (user?: User) => void;
  onStatusMessage?: (message: string | null) => void;
  label?: string;
}) {
  const { signInWithGoogle } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const handleClick = async () => {
    setLoading(true);
    onStatusMessage?.(null);
    try {
      const h = await signInWithGoogle();
      if (h.success) {
        showToast(h.message || "Signed in with Google!", "success");
        onSuccess?.(h.user);
      } else {
        const p = h.message || "Google Sign-In could not be completed. Please continue with email & password.";
        onStatusMessage?.(p);
        showToast(p, h.configured ? "warning" : "info");
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="w-full py-2.5 px-4 rounded-full bg-pearl hover:bg-white border border-burgundy/30 hover:border-crimson text-obsidian font-label text-xs sm:text-sm font-bold shadow-sm transition-all inline-flex items-center justify-center gap-2.5 disabled:opacity-60 active:scale-[0.99]"
    >
      {loading ? (
        <div className="w-4 h-4 border-2 border-obsidian border-t-transparent rounded-full animate-spin" />
      ) : (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.14 7.21 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.03 14.02A7.18 7.18 0 0 1 4.65 12c0-.7.12-1.38.38-2.02V6.84H1.03A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.03 5.16l4-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.86 1.03 6.84l4 3.14c.98-2.94 3.73-5.23 6.97-5.23Z"
          />
        </svg>
      )}
      <span>{loading ? "Connecting to Google..." : label}</span>
    </button>
  );
}

/** Shared network-error copy used by the original login/register/forgot pages. */
export const friendlyAuthError = (err: unknown) => {
  const T = (err as { message?: string } | null)?.message || "";
  return !T || T.toLowerCase().includes("request failed") || T.toLowerCase().includes("failed to fetch")
    ? "Unable to reach Oasis Pizza server right now. Please check your connection or try again in a moment."
    : T;
};
