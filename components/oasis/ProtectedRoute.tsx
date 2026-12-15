"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/oasis/providers";

export default function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { isAuthenticated, isAdmin, isStaff, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const denied = !isLoading && isAuthenticated && adminOnly && !isAdmin && !isStaff;

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      // window.location.search avoids forcing a Suspense boundary for useSearchParams()
      const from = `${pathname ?? "/"}${window.location.search}`;
      router.replace(`/login?from=${encodeURIComponent(from)}`);
    } else if (denied) {
      router.replace("/");
    }
  }, [isLoading, isAuthenticated, denied, pathname, router]);

  if (isLoading)
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-crimson border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-charcoal/80">Verifying credentials...</p>
      </div>
    );
  if (!isAuthenticated || denied) return null;
  return <>{children}</>;
}
