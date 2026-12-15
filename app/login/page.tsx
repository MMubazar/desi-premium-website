"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CircleAlert, Lock, Mail } from "lucide-react";
import { api } from "@/lib/oasis/api";
import { useAuth, useToast, type User } from "@/lib/oasis/providers";
import AuthLayout, { GoogleSignInButton, friendlyAuthError } from "@/components/oasis/account/AuthLayout";

/** Only allow same-site relative paths as a post-login destination. */
const safeFrom = (from: string | null) => (from && from.startsWith("/") && !from.startsWith("//") ? from : "/");

/** Original `qM`: /login. */
function LoginPage() {
  const t = useRouter();
  const searchParams = useSearchParams();
  const { login: r } = useAuth();
  const { showToast: i } = useToast();
  const [a, l] = useState("");
  const [c, u] = useState("");
  const [h, p] = useState(false);
  const [m, x] = useState<string | null>(null);
  // Original read `location.state.from.pathname`; ProtectedRoute passes it as `?from=`.
  const b = safeFrom(searchParams.get("from"));
  const y = async (N: React.FormEvent<HTMLFormElement>) => {
    N.preventDefault();
    if (!a.trim() || !c) {
      x("Please provide both email and password");
      return;
    }
    p(true);
    x(null);
    try {
      const _ = await api.post<{ token?: string; user?: User }>("/auth/login", { email: a, password: c });
      if (_.success && _.token && _.user) {
        r(_.token, _.user);
        i(`Welcome back, ${_.user.name}!`, "success");
        if (_.user.role === "admin" || _.user.role === "staff") t.push("/admin/dashboard");
        else t.replace(b);
      } else x(_.message || "Login failed");
    } catch (_) {
      x(friendlyAuthError(_));
    } finally {
      p(false);
    }
  };
  return (
    <AuthLayout
      eyebrow="Member Access"
      headline="Welcome Back to"
      headlineAccent="the Hearth."
      subtitle="Sign in to reorder wood-fired favorites, customize fresh creations, and track live oven & scooter status."
      backLink={{ to: "/menu", label: "Return to Storefront" }}
    >
      <div className="inline-flex p-1 rounded-full bg-obsidian self-start">
        <span className="px-4 py-1.5 rounded-full bg-crimson text-pearl font-label text-label-sm">Customer Sign In</span>
        <Link
          href="/register"
          className="px-4 py-1.5 rounded-full text-pearl hover:text-champagne font-label text-label-sm transition-colors"
        >
          Create Account
        </Link>
      </div>
      <div className="space-y-0.5">
        <h2 className="font-headline text-2xl sm:text-[26px] font-black text-obsidian leading-tight">Sign In to Account</h2>
        <p className="font-body text-body-sm text-charcoal/80">Enter your registered email and password to continue.</p>
      </div>
      {m && (
        <div className="p-2.5 rounded-xl bg-pearl border border-burgundy text-burgundy text-xs flex items-center gap-2">
          <CircleAlert className="w-4 h-4 shrink-0" />
          <p className="font-bold">{m}</p>
        </div>
      )}
      <GoogleSignInButton
        onStatusMessage={x}
        onSuccess={(N) => {
          if (N?.role === "admin" || N?.role === "staff") t.push("/admin/dashboard");
          else t.replace(b);
        }}
      />
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-burgundy/15" />
        <span className="text-[10px] font-label uppercase tracking-[0.2em] text-charcoal/60 font-bold">or with email</span>
        <div className="h-px flex-1 bg-burgundy/15" />
      </div>
      <form onSubmit={y} className="space-y-2.5">
        <div className="space-y-1">
          <label className="block font-label text-label-sm uppercase text-obsidian">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-charcoal/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={a}
              onChange={(N) => l(N.target.value)}
              placeholder="name@example.com"
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson transition-colors"
            />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="font-label text-label-sm uppercase text-obsidian">Password</label>
            <Link href="/forgot-password" className="text-xs text-burgundy hover:text-crimson hover:underline font-bold">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-charcoal/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              value={c}
              onChange={(N) => u(N.target.value)}
              placeholder="••••••••••••"
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-burgundy/25 bg-pearl text-obsidian text-sm font-medium placeholder:text-charcoal/50 focus:outline-none focus:border-crimson transition-colors"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={h}
          className="w-full py-2.5 rounded-full bg-crimson hover:bg-burgundy text-pearl font-label text-label-lg shadow-crimson-glow transition-colors duration-state-change flex items-center justify-center gap-2"
        >
          {h ? (
            <div className="w-4 h-4 border-2 border-pearl border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <span>Sign In to Account</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
      <div className="pt-2.5 border-t border-burgundy/15 text-center text-xs text-charcoal/80">
        <p>
          Don&apos;t have an Oasis Pizza account?{" "}
          <Link href="/register" className="text-burgundy hover:text-crimson font-extrabold hover:underline">
            Join here
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginPage />
    </Suspense>
  );
}
