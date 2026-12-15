"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type W = Window & { __oasisLenis?: Lenis; __lenis?: Lenis };

/** Lenis smooth scrolling driven by the GSAP ticker — same settings as the original. */
export default function SmoothScroll({ isOverlayOpen }: { isOverlayOpen: boolean }) {
  const pathname = usePathname();
  const ref = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
      prevent: (node) =>
        !!node.closest('[role="dialog"], [aria-modal="true"], [data-lenis-prevent], .lenis-prevent, .overflow-y-auto'),
    });
    ref.current = lenis;
    (window as W).__oasisLenis = lenis;
    (window as W).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      delete (window as W).__oasisLenis;
      delete (window as W).__lenis;
      lenis.destroy();
      ref.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    if (isOverlayOpen) ref.current.stop();
    else ref.current.start();
  }, [isOverlayOpen]);

  useEffect(() => {
    if (ref.current) ref.current.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
