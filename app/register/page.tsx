"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleAlert, CircleCheck, Lock, Mail, User } from "lucide-react";
import { api } from "@/lib/oasis/api";
import { useAuth, useToast, type User as AuthUser } from "@/lib/oasis/providers";
import AuthLayout, { GoogleSignInButton, friendlyAuthError } from "@/components/oasis/account/AuthLayout";

/** Original `YM`: /register. */
export default function RegisterPage() {
  const t = useRouter();
  const { login: e } = useAuth();
  const { showToast: r } = useToast();
  const [i, a] = useState("");
  const [l, c] = useState("");
  const [u, h] = useState("");
  const [p, m] = useState("");
  const [x, b] = useState(false);
  const [y, j] = useState<string | null>(null);
  const [w, N] = useState(false);
  const [_, T] = useState<string | null>(null);
  const C = async (A: React.FormEvent<HTMLFormElement>) => {
    A.preventDefault();
    if (!i.trim() || !l.trim() || !u) {
      j("All fields are required.");
      return;
    }
    if (u.length < 6) {
      j("Password must be at least 6 characters.");
      return;
    }
    if (u !== p) {
      j("Passwords do not match.");
      return;
    }
    b(true);
    j(null);
    try {
      const D = await api.post<{ token?: string; user?: AuthUser; verificationToken?: string }>("/auth/register", {
        name: i,
        email: l,
        password: u,
      });
      if (D.success) {
        N(true);
        if (D.verificationToken) T(D.verificationToken);
        if (D.token && D.user) e(D.token, D.user);
        r("Registration successful! Please verify your email.", "success");
      } else j(D.message || "Registration failed");
    } catch (D) {
      j(friendlyAuthError(D));
    } finally {
      b(false);
    }
  };
  return (
    <AuthLayout
      eyebrow="New Member"
      headline="Join Oasis"
      headlineAccent="Pizza."
      subtitle="Create your account to customize wood-fired artisan pies, manage delivery addresses, and monitor live orders."
      backLink={{ to: "/menu", label: "Return to Storefront" }}
    >
      {w ? (
        <div className="p-6 rounded-xl bg-surface border border-basil/45 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-basil text-on-success flex items-center justify-center mx-auto shadow-md">
            <CircleCheck className="w-8 h-8" />
          </div>
          <h2 className="font-headline text-2xl font-black text-charred">Verification Link Sent!</h2>
          <p className="font-body text-body-sm text-espresso leading-relaxed">
            We dispatched a verification email to <strong className="text-charred">{l}</strong>. Click the link inside to confirm your
            account.
          </p>
          {_ && (
            <div className="pt-1">
              <Link
                href={`/verify-email?token=${_}`}
                className="w-full py-3 rounded-full bg-charred text-cheese hover:bg-espresso font-label text-label-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Verify My Account Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
          <div className="pt-3 border-t border-espresso/20">
            <Link
              href="/menu"
              className="w-full py-3.5 rounded-full bg-ember hover:bg-rust text-on-primary hover:text-cream font-label text-label-lg shadow-ember-glow inline-flex items-center justify-center gap-2 transition-colors duration-state-change"
            >
              <span>Start Ordering Pizzas</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="inline-flex p-1 rounded-full bg-obsidian self-start">
            <Link
              href="/login"
              className="px-4 py-1.5 rounded-full text-pearl hover:text-champagne font-label text-label-sm transition-colors"
            >
              Customer Sign In
            </Link>
            <span className="px-4 py-1.5 rounded-full bg-crimson text-pearl font-label text-label-sm">Create Account</span>
          </div>
          <div className="space-y-0.5">
            <h2 className="font-headline text-2xl sm:text-[26px] font-black text-obsidian leading-tight">Create Account</h2>
            <p className="font-body text-body-sm text-charcoal/80">Fill out the details below to get started.</p>
          </div>
          {y && (
            <div className="p-2.5 rounded-xl bg-pearl border border-burgundy text-burgundy text-xs flex items-center gap-2">
              <CircleAlert className="w-4 h-4 shrink-0" />
              <p className="font-bold">{y}</p>
            </div>
          )}
          <GoogleSignInButton onStatusMessage={j} onSuccess={() => t.replace("/")} />
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-burgundy/15" />
            <span className="text-[10px] font-label uppercase tracking-[0.2em] text-charcoal/60 font-bold">or with email</span>
            <div className="h-px flex-1 bg-burgundy/15" />
          </div>
          <form onSubmit={C} className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block font-label text-label-sm uppercase text-obsidian">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-charcoal/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={i}
                    onChange={(A) => a(A.target.value)}
                    placeholder="Priya Nair"
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson transition-colors"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block font-label text-label-sm uppercase text-obsidian">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-charcoal/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={l}
                    onChange={(A) => c(A.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson transition-colors"
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block font-label text-label-sm uppercase text-obsidian">Password (6+ chars)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-charcoal/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={u}
                    onChange={(A) => h(A.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson transition-colors"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block font-label text-label-sm uppercase text-obsidian">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-charcoal/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={p}
                    onChange={(A) => m(A.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson transition-colors"
                  />
                </div>
              </div>
            </div>
            <button
              type="submit"
              disabled={x}
              className="w-full py-2.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-lg shadow-crimson-glow transition-colors duration-state-change flex items-center justify-center gap-2 mt-1"
            >
              {x ? (
                <div className="w-4 h-4 border-2 border-pearl border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
          <div className="pt-2.5 border-t border-burgundy/15 text-center">
            <p className="text-xs text-charcoal/80">
              Already have an account?{" "}
              <Link href="/login" className="text-burgundy hover:text-crimson font-extrabold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </>
      )}
    </AuthLayout>
  );
}
